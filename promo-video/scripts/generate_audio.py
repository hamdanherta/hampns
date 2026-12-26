"""
Synthesizes a studio-quality, energetic 128 BPM upbeat electronic-pop soundtrack
with frame-accurate tactile SFX locked to the 9-scene HamPNS 9:16 promo video
(28 bars @ 128 BPM = 52.50s = 1575 frames @ 30fps).
Output: promo-video/public/soundtrack.wav (44.1 kHz, 16-bit Stereo)
"""

import os
import wave
import numpy as np

SR = 44100
BPM = 128.0
BEAT = 60.0 / BPM          # 0.46875 s
BAR = BEAT * 4.0           # 1.875 s
TOTAL_BARS = 28.0
DURATION = TOTAL_BARS * BAR + 0.5  # 53.0 s (clean tail)
N_SAMPLES = int(DURATION * SR)

rng = np.random.default_rng(77)


def midi_to_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def add_stereo(
    buf_l: np.ndarray,
    buf_r: np.ndarray,
    start_s: float,
    sig_l: np.ndarray,
    sig_r: np.ndarray | None = None,
    gain: float = 1.0,
):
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


def one_pole_lp(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    n = len(x)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    H = 1.0 / (1.0 + (freqs / max(cutoff_hz, 20.0)) ** 4)
    return np.fft.irfft(np.fft.rfft(x) * H, n=n)


def one_pole_hp(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    n = len(x)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    H = 1.0 / (1.0 + (max(cutoff_hz, 20.0) / np.maximum(freqs, 1e-6)) ** 4)
    H[0] = 0.0
    return np.fft.irfft(np.fft.rfft(x) * H, n=n)


def make_kick() -> np.ndarray:
    dur = 0.28
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f = 48.0 + 122.0 * np.exp(-t * 38.0)
    phase = 2.0 * np.pi * np.cumsum(f) / SR
    body = np.sin(phase) * np.exp(-t * 11.5)
    click = np.sin(2.0 * np.pi * 1650.0 * t) * np.exp(-t * 220.0) * 0.26
    return np.tanh((body + click) * 1.48) * 0.9


def make_clap() -> tuple[np.ndarray, np.ndarray]:
    dur = 0.22
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    env = (
        np.exp(-((t - 0.000) / 0.006) ** 2) * 0.7
        + np.exp(-((t - 0.011) / 0.006) ** 2) * 0.8
        + np.exp(-((t - 0.022) / 0.007) ** 2) * 0.9
        + np.where(t > 0.020, np.exp(-(t - 0.020) * 24.0), 0.0) * 0.75
    )
    nl = one_pole_hp(one_pole_lp(rng.standard_normal(n), 6200), 900)
    nr = one_pole_hp(one_pole_lp(rng.standard_normal(n), 6200), 900)
    body = np.sin(2.0 * np.pi * 210.0 * t) * np.exp(-t * 36.0) * 0.35
    return (nl * env * 0.55 + body), (nr * env * 0.55 + body)


def make_hat(open_hat: bool = False) -> np.ndarray:
    dur = 0.18 if open_hat else 0.055
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    hp = one_pole_hp(rng.standard_normal(n), 7400)
    decay = 16.0 if open_hat else 78.0
    return hp * np.exp(-t * decay) * (0.24 if open_hat else 0.16)


def make_bass_note(midi: float, dur: float) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    hz = midi_to_hz(midi)
    sub = np.sin(2.0 * np.pi * hz * t)
    saw = 2.0 * ((hz * t) % 1.0) - 1.0
    saw_f = one_pole_lp(saw, 640.0)
    env = (1.0 - np.exp(-t * 160.0)) * np.exp(-t * 4.2)
    fade_out = np.minimum(1.0, (dur - t) / 0.015)
    return (sub * 0.65 + saw_f * 0.45) * env * fade_out


def make_pluck(midi: float, dur: float = 0.26, bright: float = 4400.0) -> tuple[np.ndarray, np.ndarray]:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    hz = midi_to_hz(midi)
    s1 = (2.0 * ((hz * 0.998 * t) % 1.0) - 1.0) + 0.5 * np.sin(2.0 * np.pi * hz * 2.0 * t)
    s2 = (2.0 * ((hz * 1.002 * t) % 1.0) - 1.0) + 0.5 * np.sin(2.0 * np.pi * hz * 2.0 * t)
    l = one_pole_lp(s1, bright)
    r = one_pole_lp(s2, bright)
    env = (1.0 - np.exp(-t * 240.0)) * np.exp(-t * 9.5)
    return l * env * 0.24, r * env * 0.24


def make_chord_pad(midis: list[float], dur: float, bright: float = 2800.0) -> tuple[np.ndarray, np.ndarray]:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    l = np.zeros(n)
    r = np.zeros(n)
    for idx, m in enumerate(midis):
        hz = midi_to_hz(m)
        det = 1.0 + (idx - 1.5) * 0.0022
        v1 = 2.0 * ((hz * det * t) % 1.0) - 1.0
        v2 = 2.0 * ((hz * (2.0 - det) * t) % 1.0) - 1.0
        l += v1 * 0.6 + v2 * 0.4
        r += v2 * 0.6 + v1 * 0.4
    l = one_pole_lp(l / len(midis), bright)
    r = one_pole_lp(r / len(midis), bright)
    env = (1.0 - np.exp(-t * 45.0)) * np.minimum(1.0, (dur - t) / 0.08)
    return l * env * 0.24, r * env * 0.24


def sfx_pop(pitch: float = 520.0) -> np.ndarray:
    dur = 0.09
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f = pitch * (1.0 + 1.15 * np.exp(-t * 65.0))
    phase = 2.0 * np.pi * np.cumsum(f) / SR
    env = (1.0 - np.exp(-t * 380.0)) * np.exp(-t * 46.0)
    return np.sin(phase) * env * 0.42


def sfx_click() -> np.ndarray:
    dur = 0.11
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    tick = np.sin(2.0 * np.pi * 2400.0 * t) * np.exp(-t * 260.0) * 0.5
    c1 = np.sin(2.0 * np.pi * 880.0 * t) * np.where(t > 0.018, np.exp(-(t - 0.018) * 42.0), 0.0) * 0.35
    c2 = np.sin(2.0 * np.pi * 1320.0 * t) * np.where(t > 0.032, np.exp(-(t - 0.032) * 38.0), 0.0) * 0.28
    return tick + c1 + c2


def sfx_whoosh(dur: float = 0.42, pan_dir: float = 1.0) -> tuple[np.ndarray, np.ndarray]:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    bp = one_pole_hp(one_pole_lp(rng.standard_normal(n), 2600), 340)
    env = np.sin(np.pi * (t / dur)) ** 1.8
    pan = np.clip(0.5 + pan_dir * 0.38 * (t / dur - 0.5) * 2.0, 0.1, 0.9)
    return bp * env * (1.0 - pan) * 0.72, bp * env * pan * 0.72


def sfx_sub_impact() -> np.ndarray:
    dur = 0.45
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f = 42.0 + 78.0 * np.exp(-t * 22.0)
    phase = 2.0 * np.pi * np.cumsum(f) / SR
    return np.sin(phase) * np.exp(-t * 6.5) * 0.75


def sfx_riser(dur: float = 0.9375) -> tuple[np.ndarray, np.ndarray]:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    p = t / dur
    noise = one_pole_hp(one_pole_lp(rng.standard_normal(n), 4500), 600)
    tone_f = 220.0 * (2.0 ** (2.5 * p))
    tone = np.sin(2.0 * np.pi * np.cumsum(tone_f) / SR) * 0.18
    env = (p ** 2.4) * np.minimum(1.0, (dur - t) / 0.015)
    sig = (noise * 0.35 + tone) * env
    return sig, sig


def sfx_chime() -> tuple[np.ndarray, np.ndarray]:
    dur = 1.6
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    notes = [74, 78, 81, 88]
    l = np.zeros_like(t)
    r = np.zeros_like(t)
    for idx, m in enumerate(notes):
        delay = idx * 0.055
        td = np.maximum(0.0, t - delay)
        active = (t >= delay).astype(float)
        hz = midi_to_hz(m)
        bell = (np.sin(2.0 * np.pi * hz * td) + 0.32 * np.sin(2.0 * np.pi * hz * 2.0 * td)) * np.exp(-td * 3.1) * active
        pan = 0.3 + 0.4 * (idx / (len(notes) - 1))
        l += bell * (1.0 - pan) * 0.34
        r += bell * pan * 0.34
    return l, r


def main():
    music_l = np.zeros(N_SAMPLES, dtype=np.float64)
    music_r = np.zeros(N_SAMPLES, dtype=np.float64)
    sfx_l = np.zeros(N_SAMPLES, dtype=np.float64)
    sfx_r = np.zeros(N_SAMPLES, dtype=np.float64)

    kick = make_kick()
    clap_l, clap_r = make_clap()
    hat_c = make_hat(False)
    hat_o = make_hat(True)

    # Uplifting D Major progression (Dmaj7 -> Bm7 -> Gmaj7 -> A9)
    chords = [
        [62, 66, 69, 73],
        [59, 62, 66, 69],
        [55, 59, 62, 66],
        [57, 61, 64, 67],
    ]
    bass_roots = [38, 35, 43, 45]
    arp_patterns = [
        [74, 78, 81, 85, 81, 78, 74, 81],
        [71, 74, 78, 81, 78, 74, 71, 78],
        [67, 71, 74, 78, 74, 71, 67, 74],
        [69, 73, 76, 81, 76, 73, 69, 76],
    ]

    total_beats = int(TOTAL_BARS * 4)
    for b in range(total_beats):
        bar_f = b / 4.0
        beat_in_bar = b % 4
        t_s = b * BEAT

        # Soft outro landing after Bar 26.0
        if bar_f >= 26.0:
            continue

        # Snare build-up into Hero Drop (Bar 2.5 -> 3.0)
        if 2.5 <= bar_f < 3.0:
            add_stereo(music_l, music_r, t_s, clap_l, clap_r, 0.58)
            add_stereo(music_l, music_r, t_s + BEAT * 0.5, clap_l, clap_r, 0.68)
            continue

        # Micro breath before Final Outro (Bar 24.25 -> 24.5)
        if 24.25 <= bar_f < 24.5:
            continue

        kick_gain = 0.86 if bar_f < 24.5 else 0.55
        add_stereo(music_l, music_r, t_s, kick, kick, kick_gain)

        if beat_in_bar in (1, 3) and bar_f >= 0.5 and bar_f < 24.5:
            add_stereo(music_l, music_r, t_s, clap_l, clap_r, 0.78)

        if bar_f < 24.5:
            add_stereo(music_l, music_r, t_s + BEAT * 0.25, hat_c * 0.7, hat_c * 0.5, 0.6)
            add_stereo(music_l, music_r, t_s + BEAT * 0.50, hat_o * 0.85, hat_o * 1.0, 0.85)
            add_stereo(music_l, music_r, t_s + BEAT * 0.75, hat_c * 0.5, hat_c * 0.75, 0.6)

        if bar_f in (5.25, 11.75, 17.75, 20.75):
            add_stereo(music_l, music_r, t_s + BEAT * 0.5, kick, kick, 0.72)

    for bar_idx in range(int(TOTAL_BARS)):
        c_idx = bar_idx % 4
        t_bar = bar_idx * BAR
        chord = chords[c_idx]
        root = bass_roots[c_idx]
        arp = arp_patterns[c_idx]

        if bar_idx >= 24:
            pl, pr = make_chord_pad([62, 66, 69, 73, 76], BAR * 2.0, bright=2100.0)
            if bar_idx in (24, 26):
                add_stereo(music_l, music_r, t_bar, pl, pr, 0.75 if bar_idx == 24 else 0.48)
        elif bar_idx >= 3:
            bright = 3700.0 if bar_idx not in (6, 7, 21, 22) else 2300.0
            pl, pr = make_chord_pad(chord, BAR, bright=bright)
            add_stereo(music_l, music_r, t_bar, pl, pr, 0.72)

        if bar_idx < 25:
            for step_8th, oct_shift in [(0, 0), (1.5, 12), (3, 0), (4, 0), (5.5, 12), (7, 0)]:
                t_note = t_bar + step_8th * (BEAT * 0.5)
                if 2.5 <= t_note / BAR < 3.0 or 24.25 <= t_note / BAR < 24.5:
                    continue
                bn = make_bass_note(root + oct_shift, BEAT * 0.65)
                add_stereo(music_l, music_r, t_note, bn, bn, 0.52)

        if bar_idx < 24:
            for i, m in enumerate(arp):
                t_arp = t_bar + i * (BEAT * 0.5)
                if 2.5 <= t_arp / BAR < 3.0:
                    continue
                g = 0.55 if (5.5 <= t_arp / BAR < 9.0 or 21.0 <= t_arp / BAR < 24.5) else 0.88
                pl, pr = make_pluck(m, dur=0.24, bright=4800.0 if g > 0.7 else 2800.0)
                if i % 2 == 0:
                    add_stereo(music_l, music_r, t_arp, pl * 1.1, pr * 0.75, g)
                else:
                    add_stereo(music_l, music_r, t_arp, pl * 0.75, pr * 1.1, g)

    # Rhythmic sidechain pump on every beat until Bar 24.5
    t_all = np.arange(N_SAMPLES) / SR
    beat_phase = (t_all % BEAT) / BEAT
    duck_curve = 1.0 - 0.36 * np.exp(-beat_phase * 8.5)
    active_pump = (t_all < 24.5 * BAR).astype(float)
    pump = 1.0 - active_pump * (1.0 - duck_curve)
    music_l *= pump
    music_r *= pump

    # ==========================================================================
    # FRAME-ACCURATE SFX LOCKED TO ALL 9 SCENES
    # ==========================================================================
    # Scene 1 (0 -> 3.0): Problem hook word pops + marker swaps + riser into Hero
    for beat_i, pitch in [(0.0, 480), (0.5, 580), (1.0, 680), (4.0, 520), (5.5, 620), (7.0, 720)]:
        add_stereo(sfx_l, sfx_r, beat_i * BEAT, sfx_pop(pitch), None, 0.7)
    rl, rr = sfx_riser(BAR * 0.5)
    add_stereo(sfx_l, sfx_r, 2.5 * BAR, rl, rr, 0.85)

    # Scene 2 (3.0 -> 5.5): Hero Reveal Sub Impact + Chime + Swoosh into CAT
    add_stereo(sfx_l, sfx_r, 3.0 * BAR, sfx_sub_impact(), None, 0.85)
    cl, cr = sfx_chime()
    add_stereo(sfx_l, sfx_r, 3.15 * BAR, cl, cr, 0.55)
    wl, wr = sfx_whoosh(0.42, 1.0)
    add_stereo(sfx_l, sfx_r, 5.35 * BAR, wl, wr, 0.85)

    # Scene 3 (5.5 -> 9.0): CAT Option A Click at Bar 7.0 + Lulus Card Breakout at Bar 8.0 + Diagonal Wipe at 9.0
    add_stereo(sfx_l, sfx_r, 7.0 * BAR, sfx_click(), None, 1.0)
    cl, cr = sfx_chime()
    add_stereo(sfx_l, sfx_r, 8.0 * BAR, cl, cr, 0.72)
    wl, wr = sfx_whoosh(0.46, -1.0)
    add_stereo(sfx_l, sfx_r, 8.85 * BAR, wl, wr, 0.9)

    # Scene 4 (9.0 -> 12.0): Z-Depth 25 Kategori Breakout at Bar 10.5 + Polarity Flip at 12.0
    add_stereo(sfx_l, sfx_r, 10.5 * BAR, sfx_sub_impact(), None, 0.65)
    add_stereo(sfx_l, sfx_r, 10.5 * BAR, sfx_pop(740), None, 0.75)
    wl, wr = sfx_whoosh(0.32, 1.0)
    add_stereo(sfx_l, sfx_r, 11.85 * BAR, wl, wr, 0.8)

    # Scene 5 (12.0 -> 14.5): 5 Rapid-Fire Beat Strobe pops (every 2 beats = 0.5 bar!)
    for bar_s, p in [(12.0, 500), (12.5, 570), (13.0, 640), (13.5, 710), (14.0, 780)]:
        add_stereo(sfx_l, sfx_r, bar_s * BAR, sfx_pop(p), None, 0.85)
    wl, wr = sfx_whoosh(0.38, -1.0)
    add_stereo(sfx_l, sfx_r, 14.38 * BAR, wl, wr, 0.88)

    # Scene 6 (14.5 -> 18.0): IQ Score Certificate Chime at Bar 16.0 + Layered Sweep at 18.0
    cl, cr = sfx_chime()
    add_stereo(sfx_l, sfx_r, 16.0 * BAR, cl, cr, 0.78)
    add_stereo(sfx_l, sfx_r, 16.75 * BAR, sfx_pop(680), None, 0.7)
    wl, wr = sfx_whoosh(0.44, 1.0)
    add_stereo(sfx_l, sfx_r, 17.85 * BAR, wl, wr, 0.88)

    # Scene 7 (18.0 -> 21.0): Dual Platform pops (Windows + Android) + Pan into Update Tutorial
    add_stereo(sfx_l, sfx_r, 18.25 * BAR, sfx_pop(540), None, 0.78)
    add_stereo(sfx_l, sfx_r, 18.75 * BAR, sfx_pop(640), None, 0.78)
    wl, wr = sfx_whoosh(0.42, -1.0)
    add_stereo(sfx_l, sfx_r, 20.85 * BAR, wl, wr, 0.85)

    # Scene 8 (21.0 -> 24.5): Update Tutorial — Click "Cek Update" at Bar 22.25 + Complete Chime at 23.5 + Collapse Riser at 24.0
    add_stereo(sfx_l, sfx_r, 22.25 * BAR, sfx_click(), None, 1.0)
    cl, cr = sfx_chime()
    add_stereo(sfx_l, sfx_r, 23.35 * BAR, cl, cr, 0.65)
    add_stereo(sfx_l, sfx_r, 24.0 * BAR, sfx_pop(780), None, 0.8)
    rl, rr = sfx_riser(BAR * 0.45)
    add_stereo(sfx_l, sfx_r, 24.05 * BAR, rl, rr, 0.82)

    # Scene 9 (24.5 -> 28.0): Logo Outro Impact + Crystalline Chime + CTA Pop
    add_stereo(sfx_l, sfx_r, 24.5 * BAR, sfx_sub_impact(), None, 0.72)
    cl, cr = sfx_chime()
    add_stereo(sfx_l, sfx_r, 24.85 * BAR, cl, cr, 0.95)
    add_stereo(sfx_l, sfx_r, 25.75 * BAR, sfx_pop(680), None, 0.7)

    # Mastering
    mix_l = music_l * 0.76 + sfx_l * 0.92
    mix_r = music_r * 0.76 + sfx_r * 0.92
    fade_len = int(1.2 * SR)
    fade = np.linspace(1.0, 0.0, fade_len)
    mix_l[-fade_len:] *= fade
    mix_r[-fade_len:] *= fade

    mix_l = np.tanh(mix_l * 1.15)
    mix_r = np.tanh(mix_r * 1.15)
    peak = max(np.max(np.abs(mix_l)), np.max(np.abs(mix_r)), 1e-6)
    norm = 0.89 / peak
    mix_l *= norm
    mix_r *= norm

    stereo = np.empty(N_SAMPLES * 2, dtype=np.int16)
    stereo[0::2] = np.clip(mix_l * 32767.0, -32768, 32767).astype(np.int16)
    stereo[1::2] = np.clip(mix_r * 32767.0, -32768, 32767).astype(np.int16)

    out_path = os.path.join(os.path.dirname(__file__), "..", "public", "soundtrack.wav")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with wave.open(out_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(stereo.tobytes())

    print(f"Generated {out_path} ({DURATION:.2f}s @ {BPM} BPM, 28 bars, stereo 44.1kHz)")


if __name__ == "__main__":
    main()
