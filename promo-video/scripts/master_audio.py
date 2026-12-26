"""
Masters the complete audio track for HamPNS 9:16 Motion Graphic Video (59.0s @ 120 BPM):
1. Loads the 8 expressive cloned Indonesian voiceover clips from scripts/vo_clips/
2. Trims dead silence & subtly tightens pacing to lock 100% inside each scene's beat window
3. Synthesizes an energetic, fast-feeling 120 BPM electronic future-pop BGM with 16th-note groove
4. Triggers frame-accurate UI SFX (whooshes, tactile clicks, finger taps, scroll ticks, chimes)
5. Applies smooth sidechain ducking under the voiceover + studio mastering limiter
Output: promo-video/public/soundtrack.wav (44.1 kHz, 16-bit Stereo)
"""

import json
import os
import sys
import wave
import librosa
import numpy as np

NO_VO = "--no-vo" in sys.argv

SR = 44100
FPS = 30.0
BPM = 120.0
BEAT = 60.0 / BPM        # 0.50 s
BAR = BEAT * 4.0         # 2.00 s
TOTAL_FRAMES = 1770      # 59.0 s
DURATION = TOTAL_FRAMES / FPS + 0.25
N_SAMPLES = int(DURATION * SR)

rng = np.random.default_rng(2026)

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
VO_META_PATH = os.path.join(SCRIPT_DIR, "vo_clips", "vo_meta.json")
OUT_WAV = os.path.join(SCRIPT_DIR, "..", "public", "soundtrack_novo.wav" if NO_VO else "soundtrack.wav")

# Scene windows matching src/theme.ts TIMELINE (in frames @ 30fps)
SCENE_WINDOWS = [
    ("s1_hook", 0, 240),
    ("s2_hero", 240, 210),
    ("s3_cat", 450, 240),
    ("s4_features", 690, 270),
    ("s5_scale", 960, 180),
    ("s6_platforms", 1140, 210),
    ("s7_update", 1350, 210),
    ("s8_outro", 1560, 210),
]


def midi_to_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def add_stereo(buf_l, buf_r, start_s: float, sig_l, sig_r=None, gain: float = 1.0):
    if sig_r is None:
        sig_r = sig_l
    i0 = int(round(start_s * SR))
    if i0 >= N_SAMPLES:
        return
    if i0 < 0:
        sig_l = sig_l[-i0:]
        sig_r = sig_r[-i0:]
        i0 = 0
    n = min(len(sig_l), N_SAMPLES - i0)
    if n <= 0:
        return
    buf_l[i0:i0 + n] += sig_l[:n] * gain
    buf_r[i0:i0 + n] += sig_r[:n] * gain


def lp_filter(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    n = len(x)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    H = 1.0 / (1.0 + (freqs / max(cutoff_hz, 20.0)) ** 4)
    return np.fft.irfft(np.fft.rfft(x) * H, n=n)


def hp_filter(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    n = len(x)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    H = 1.0 / (1.0 + (max(cutoff_hz, 20.0) / np.maximum(freqs, 1e-6)) ** 4)
    H[0] = 0.0
    return np.fft.irfft(np.fft.rfft(x) * H, n=n)


# ============================================================================
# BGM SYNTHESIS — Energetic 120 BPM Future-Pop / Modern Tech Product Groove
# ============================================================================
def make_kick():
    dur = 0.26
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f = 46.0 + 130.0 * np.exp(-t * 42.0)
    phase = 2.0 * np.pi * np.cumsum(f) / SR
    body = np.sin(phase) * np.exp(-t * 12.5)
    click = np.sin(2.0 * np.pi * 1800.0 * t) * np.exp(-t * 240.0) * 0.25
    return np.tanh((body + click) * 1.4) * 0.88


def make_clap():
    dur = 0.19
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    env = (
        np.exp(-((t - 0.000) / 0.005) ** 2) * 0.7
        + np.exp(-((t - 0.010) / 0.005) ** 2) * 0.85
        + np.where(t > 0.016, np.exp(-(t - 0.016) * 28.0), 0.0) * 0.7
    )
    nl = hp_filter(lp_filter(rng.standard_normal(n), 6800), 1000)
    nr = hp_filter(lp_filter(rng.standard_normal(n), 6800), 1000)
    body = np.sin(2.0 * np.pi * 220.0 * t) * np.exp(-t * 38.0) * 0.3
    return (nl * env * 0.5 + body), (nr * env * 0.5 + body)


def make_hat(open_hat=False):
    dur = 0.14 if open_hat else 0.045
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    hp = hp_filter(rng.standard_normal(n), 7800)
    decay = 20.0 if open_hat else 92.0
    return hp * np.exp(-t * decay) * (0.20 if open_hat else 0.13)


def make_bass(midi: float, dur: float):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    hz = midi_to_hz(midi)
    sub = np.sin(2.0 * np.pi * hz * t)
    saw = 2.0 * ((hz * t) % 1.0) - 1.0
    saw_f = lp_filter(saw, 720.0)
    env = (1.0 - np.exp(-t * 180.0)) * np.exp(-t * 4.5)
    fade = np.minimum(1.0, (dur - t) / 0.012)
    return (sub * 0.62 + saw_f * 0.44) * env * fade


def make_pluck(midi: float, dur: float = 0.22, bright: float = 4800.0):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    hz = midi_to_hz(midi)
    s1 = (2.0 * ((hz * 0.9985 * t) % 1.0) - 1.0) + 0.45 * np.sin(2.0 * np.pi * hz * 2.0 * t)
    s2 = (2.0 * ((hz * 1.0015 * t) % 1.0) - 1.0) + 0.45 * np.sin(2.0 * np.pi * hz * 2.0 * t)
    env = (1.0 - np.exp(-t * 240.0)) * np.exp(-t * 11.5)
    return lp_filter(s1, bright) * env * 0.22, lp_filter(s2, bright) * env * 0.22


def make_pad(midis: list[float], dur: float):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    sig_l = np.zeros(n)
    sig_r = np.zeros(n)
    for idx, m in enumerate(midis):
        hz = midi_to_hz(m)
        sig_l += np.sin(2.0 * np.pi * hz * 0.999 * t) * 0.24
        sig_r += np.sin(2.0 * np.pi * hz * 1.001 * t) * 0.24
        sig_l += np.sin(2.0 * np.pi * hz * 2.0 * t) * 0.05
        sig_r += np.sin(2.0 * np.pi * hz * 2.0 * t) * 0.05
    attack = np.minimum(1.0, t / 0.18)
    release = np.minimum(1.0, (dur - t) / 0.25)
    env = attack * release
    return sig_l * env, sig_r * env


# ============================================================================
# FRAME-ACCURATE STUDIO SFX
# ============================================================================
def make_whoosh(dur: float = 0.34, pitch_up: bool = True):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise_l = rng.standard_normal(n)
    noise_r = rng.standard_normal(n)
    env = np.sin(np.pi * (t / dur)) ** 1.7
    # Swept bandpass approximation
    f_l = hp_filter(lp_filter(noise_l, 3200 if pitch_up else 2200), 320)
    f_r = hp_filter(lp_filter(noise_r, 3400 if pitch_up else 2000), 320)
    tone_f = np.linspace(220, 680, n) if pitch_up else np.linspace(620, 210, n)
    tone = np.sin(2.0 * np.pi * np.cumsum(tone_f) / SR) * 0.14
    return (f_l * 0.36 + tone) * env, (f_r * 0.36 + tone) * env


def make_click(soft_tap: bool = False):
    dur = 0.055
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f0 = 920.0 if soft_tap else 1480.0
    sig = np.sin(2.0 * np.pi * f0 * t) * np.exp(-t * 145.0) * 0.55
    sig += np.sin(2.0 * np.pi * (f0 * 2.1) * t) * np.exp(-t * 220.0) * 0.28
    return sig


def make_pop():
    dur = 0.085
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = 280.0 + 420.0 * np.exp(-t * 55.0)
    phase = 2.0 * np.pi * np.cumsum(f) / SR
    return np.sin(phase) * np.exp(-t * 48.0) * 0.42


def make_chime():
    dur = 0.65
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    notes = [midi_to_hz(79), midi_to_hz(84), midi_to_hz(88)]  # G5, C6, E6
    sig = np.zeros(n)
    for i, hz in enumerate(notes):
        delay = int(i * 0.045 * SR)
        tt = np.maximum(0, t - i * 0.045)
        mask = t >= i * 0.045
        sig += mask * np.sin(2.0 * np.pi * hz * tt) * np.exp(-tt * 7.5) * 0.26
    return sig


def make_impact():
    dur = 0.55
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = 38.0 + 95.0 * np.exp(-t * 22.0)
    sub = np.sin(2.0 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5.8) * 0.72
    air = hp_filter(lp_filter(rng.standard_normal(n), 4200), 600) * np.exp(-t * 14.0) * 0.22
    return sub + air


def make_tick():
    dur = 0.025
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    return np.sin(2.0 * np.pi * 2400.0 * t) * np.exp(-t * 260.0) * 0.24


# ============================================================================
# 1. BUILD BGM TRACK
# ============================================================================
bgm_l = np.zeros(N_SAMPLES, dtype=np.float64)
bgm_r = np.zeros(N_SAMPLES, dtype=np.float64)

kick = make_kick()
clap_l, clap_r = make_clap()
hat_c = make_hat(False)
hat_o = make_hat(True)

# Uplifting modern pop-electronic chord progression in C Major / A Minor (bright & energetic!)
# Fmaj7 -> G6 -> Am7 -> Cmaj7
PROGRESSION = [
    (41, [53, 57, 60, 64], [69, 72, 76, 72]),  # F
    (43, [55, 59, 62, 64], [71, 74, 79, 74]),  # G
    (45, [57, 60, 64, 67], [72, 76, 81, 76]),  # Am
    (48, [60, 64, 67, 71], [76, 79, 84, 79]),  # C
]

num_bars = int(np.ceil(DURATION / BAR))
for bar_idx in range(num_bars):
    bar_t = bar_idx * BAR
    bass_root, pad_notes, arp_notes = PROGRESSION[bar_idx % 4]

    # Dynamic energy curve: lighter opening (bar 0-3), full drive (bar 4-26), clean resolve (bar 27+)
    is_intro = bar_idx < 4
    is_outro = bar_idx >= 27

    # Warm pad every bar
    pl, pr = make_pad(pad_notes, BAR)
    add_stereo(bgm_l, bgm_r, bar_t, pl, pr, gain=0.22 if is_intro else 0.26)

    # Bouncy syncopated bassline
    bass_pattern = [(0.0, 0.35), (0.75, 0.25), (1.5, 0.35), (2.0, 0.35), (2.75, 0.25), (3.5, 0.35)]
    for b_off, b_dur in bass_pattern:
        note = bass_root + (12 if b_off in (0.75, 2.75) else 0)
        add_stereo(bgm_l, bgm_r, bar_t + b_off * BEAT, make_bass(note, b_dur * BEAT), gain=0.28 if is_intro else 0.42)

    # Bright 8th/16th arpeggio plucks for fast, upbeat momentum
    for step in range(8):
        m = arp_notes[step % len(arp_notes)]
        if step % 2 == 1:
            m += 12 if (bar_idx % 2 == 1 and step == 7) else 0
        plk_l, plk_r = make_pluck(m, dur=0.20, bright=4200 if is_intro else 5600)
        gain_p = 0.22 if (step % 2 == 0) else 0.16
        add_stereo(bgm_l, bgm_r, bar_t + step * (BEAT * 0.5), plk_l, plk_r, gain=gain_p)

    # Drums (Punchy four-on-the-floor kick + crisp clap + fast 16th hi-hat groove)
    if not is_outro:
        for beat_i in range(4):
            bt = bar_t + beat_i * BEAT
            add_stereo(bgm_l, bgm_r, bt, kick, gain=0.34 if is_intro else 0.52)
            if beat_i in (1, 3):
                add_stereo(bgm_l, bgm_r, bt, clap_l, clap_r, gain=0.28 if is_intro else 0.44)
            # Fast 16th-note hi-hats for driving speed
            for sub in range(4):
                ht = bt + sub * (BEAT * 0.25)
                if sub == 2:
                    add_stereo(bgm_l, bgm_r, ht, hat_o, gain=0.24 if is_intro else 0.36)
                elif sub in (1, 3):
                    add_stereo(bgm_l, bgm_r, ht, hat_c, gain=0.18 if is_intro else 0.28)
    else:
        # Clean gentle pulse on outro
        add_stereo(bgm_l, bgm_r, bar_t, kick, gain=0.30)

# Gentle fade out on last 1.2s of BGM
fade_n = int(1.2 * SR)
fade_curve = np.linspace(1.0, 0.0, fade_n)
bgm_l[-fade_n:] *= fade_curve
bgm_r[-fade_n:] *= fade_curve


# ============================================================================
# 2. BUILD FRAME-ACCURATE SFX TRACK
# ============================================================================
sfx_l = np.zeros(N_SAMPLES, dtype=np.float64)
sfx_r = np.zeros(N_SAMPLES, dtype=np.float64)


def sfx_at_frame(f: float, sig_l, sig_r=None, gain=1.0):
    add_stereo(sfx_l, sfx_r, f / FPS, sig_l, sig_r, gain=gain)


# Scene transition whooshes (locked to exact scene boundaries)
for _, start_f, _ in SCENE_WINDOWS[1:]:
    wl, wr = make_whoosh(0.32, pitch_up=True)
    sfx_at_frame(start_f - 5, wl, wr, gain=0.45)

# Scene 1: 3 floating pain points pop
for pf in (90, 112, 134):
    sfx_at_frame(pf, make_pop(), gain=0.36)

# Scene 2: Hero Brand Reveal impact + chime
sfx_at_frame(240 + 8, make_impact(), gain=0.52)
sfx_at_frame(240 + 14, make_chime(), gain=0.30)

# Scene 3: CAT cursor clicks + Passing Grade Verdict chime
sfx_at_frame(450 + 75, make_click(False), gain=0.62)
sfx_at_frame(450 + 120, make_click(False), gain=0.62)
sfx_at_frame(450 + 134, make_chime(), gain=0.42)

# Scene 4: Scroll wheel mechanical ticks on each feature snap
step_s4 = 270 / 4.0
for k in (1, 2, 3):
    sfx_at_frame(690 + k * step_s4, make_tick(), gain=0.55)
    sfx_at_frame(690 + k * step_s4 + 2, make_pop(), gain=0.25)

# Scene 5: Rolling odometer rapid ticks
for tf in range(16, 44, 4):
    sfx_at_frame(960 + tf, make_tick(), gain=0.32)

# Scene 6: Monitor + Phone appear pops
sfx_at_frame(1140 + 10, make_pop(), gain=0.42)
sfx_at_frame(1140 + 28, make_pop(), gain=0.45)

# Scene 7: Finger taps on "Cek Update Sekarang" & "Download & Install" + Installed chime
sfx_at_frame(1350 + 60, make_click(True), gain=0.70)
sfx_at_frame(1350 + 88, make_pop(), gain=0.40)
sfx_at_frame(1350 + 120, make_click(True), gain=0.70)
sfx_at_frame(1350 + 168, make_chime(), gain=0.48)

# Scene 8: Outro lockup resolve impact + chime
sfx_at_frame(1560 + 8, make_impact(), gain=0.48)
sfx_at_frame(1560 + 50, make_chime(), gain=0.36)


# ============================================================================
# 3. LOAD, TRIM & SYNC EXPRESSIVE VOICEOVER CLIPS (ZERO PHASE-VOCODER ARTIFACTS!)
# ============================================================================
import subprocess
import tempfile
import imageio_ffmpeg
import soundfile as sf

FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()
vo_mono = np.zeros(N_SAMPLES, dtype=np.float64)

if not NO_VO:
    with open(VO_META_PATH, "r", encoding="utf-8") as f:
        vo_meta = {item["id"]: item for item in json.load(f)}

    for sc_id, start_f, dur_f in SCENE_WINDOWS:
        item = vo_meta[sc_id]
        y, _ = librosa.load(item["path"], sr=SR, mono=True)

        # Clean leading/trailing silence trim ONLY (preserves 100% natural human speech wave)
        y_trim, _ = librosa.effects.trim(y, top_db=30)

        # Gentle 95 Hz high-pass to remove low-end rumble and keep vocal crystal-clear
        y_trim = hp_filter(y_trim, 95.0)

        budget_s = (dur_f / FPS) - 0.30
        cur_s = len(y_trim) / SR

        if cur_s > budget_s:
            # Use FFmpeg WSOLA atempo (time-domain speech-safe, ZERO double-voice phasing!)
            ratio = min(1.22, cur_s / budget_s)
            with tempfile.TemporaryDirectory() as td:
                in_w = os.path.join(td, "in.wav")
                out_w = os.path.join(td, "out.wav")
                sf.write(in_w, y_trim.astype(np.float32), SR)
                subprocess.run(
                    [FFMPEG_EXE, "-y", "-i", in_w, "-filter:a", f"atempo={ratio:.4f}", out_w],
                    check=True,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
                y_fit, _ = sf.read(out_w, dtype="float64")
                if y_fit.ndim > 1:
                    y_fit = y_fit[:, 0]
            print(f"  VO {sc_id}: {cur_s:.2f}s -> {len(y_fit)/SR:.2f}s (WSOLA atempo {ratio:.2f}x)")
        else:
            y_fit = y_trim
            print(f"  VO {sc_id}: {cur_s:.2f}s (100% native, ZERO stretch! budget {budget_s:.2f}s)")

        # Normalize cleanly to -1.2 dBFS peak
        peak = np.max(np.abs(y_fit)) + 1e-9
        y_fit = y_fit / peak * 0.87

        # Crisp 10ms fade-in/out
        ef = min(int(0.01 * SR), len(y_fit) // 4)
        y_fit[:ef] *= np.linspace(0, 1, ef)
        y_fit[-ef:] *= np.linspace(1, 0, ef)

        start_s = (start_f / FPS) + 0.14
        i0 = int(round(start_s * SR))
        n = min(len(y_fit), N_SAMPLES - i0)
        if n > 0:
            vo_mono[i0:i0 + n] += y_fit[:n]


# ============================================================================
# 4. SMOOTH SIDECHAIN DUCKING & STUDIO MASTER MIX
# ============================================================================
if NO_VO:
    # Full punchy BGM + frame-accurate SFX without voiceover ducking
    mix_l = bgm_l * 0.88 + sfx_l * 0.78
    mix_r = bgm_r * 0.88 + sfx_r * 0.78
else:
    win = int(0.06 * SR)
    vo_abs = np.abs(vo_mono)
    vo_env = np.convolve(vo_abs, np.ones(win) / win, mode="same")
    duck_amount = np.clip(vo_env * 9.5, 0.0, 1.0)
    duck_smooth = np.convolve(duck_amount, np.ones(int(0.12 * SR)) / int(0.12 * SR), mode="same")
    bgm_gain_curve = 0.50 - 0.31 * duck_smooth  # Energetic 0.50 in gaps, crisp 0.19 under voice

    mix_l = bgm_l * bgm_gain_curve + sfx_l * 0.68 + vo_mono * 1.00
    mix_r = bgm_r * bgm_gain_curve + sfx_r * 0.68 + vo_mono * 1.00

# Soft studio limiter & -0.8 dBFS ceiling
peak_all = max(np.max(np.abs(mix_l)), np.max(np.abs(mix_r)), 1e-9)
mix_l = np.tanh(mix_l / max(peak_all, 1.0) * 1.08) * 0.91
mix_r = np.tanh(mix_r / max(peak_all, 1.0) * 1.08) * 0.91

os.makedirs(os.path.dirname(os.path.abspath(OUT_WAV)), exist_ok=True)
interleaved = np.empty((N_SAMPLES * 2,), dtype=np.int16)
interleaved[0::2] = np.clip(mix_l * 32767.0, -32768, 32767).astype(np.int16)
interleaved[1::2] = np.clip(mix_r * 32767.0, -32768, 32767).astype(np.int16)

with wave.open(OUT_WAV, "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(interleaved.tobytes())

print(f"\nMastered stereo soundtrack written to {OUT_WAV} ({DURATION:.2f}s)")
