"""
Mixes the downloaded ElevenLabs Vik Indonesian narration cleanly over the
120 BPM BGM + frame-accurate SFX track (soundtrack_novo.wav) with smooth
sidechain ducking, then muxes into HamPNS-Intro-9x16-NoVO.mp4 via stream copy.
"""
import os
import shutil
import subprocess
import tempfile
import wave
import imageio_ffmpeg
import librosa
import numpy as np
import soundfile as sf

SR = 44100
TARGET_DUR = 59.0
N_SAMPLES = int(round((TARGET_DUR + 0.1) * SR))
FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()

ROOT = r"D:\HAMDANI\PROJECT_DONE\APLIKASI\WEB\hampns"
VIK_MP3 = os.path.join(
    ROOT,
    "ElevenLabs_2026-12-27T04_47_01_Vik - Expressive Indonesian narrator_pvc_s50_sim75_v4.mp3",
)
BGM_SFX_WAV = os.path.join(ROOT, "promo-video", "public", "soundtrack_novo.wav")
VIDEO_NOVO = os.path.join(ROOT, "promo-video", "out", "HamPNS-Intro-9x16-NoVO.mp4")

OUT_WAV = os.path.join(ROOT, "promo-video", "public", "soundtrack_vik.wav")
OUT_PROMO_VIK = os.path.join(ROOT, "promo-video", "out", "HamPNS-Intro-9x16-Vik.mp4")
OUT_ROOT_VIK = os.path.join(ROOT, "HamPNS-Intro-9x16-Vik.mp4")
OUT_PROMO_MAIN = os.path.join(ROOT, "promo-video", "out", "HamPNS-Intro-9x16.mp4")
OUT_ROOT_MAIN = os.path.join(ROOT, "HamPNS-Intro-9x16.mp4")


def hp_filter(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    n = len(x)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    H = 1.0 / (1.0 + (max(cutoff_hz, 20.0) / np.maximum(freqs, 1e-6)) ** 4)
    H[0] = 0.0
    return np.fft.irfft(np.fft.rfft(x) * H, n=n)


# 1. Load & cleanly trim ElevenLabs Vik voiceover
vo, _ = librosa.load(VIK_MP3, sr=SR, mono=True)
vo_trim, _ = librosa.effects.trim(vo, top_db=32)
vo_trim = hp_filter(vo_trim, 85.0)
dur_vo = len(vo_trim) / SR
print(f"Vik VO trimmed duration: {dur_vo:.2f}s")

# Fit inside 58.65s cleanly using speech-safe WSOLA only if needed
max_vo_dur = 58.65
if dur_vo > max_vo_dur:
    ratio = dur_vo / max_vo_dur
    with tempfile.TemporaryDirectory() as td:
        in_w = os.path.join(td, "in.wav")
        out_w = os.path.join(td, "out.wav")
        sf.write(in_w, vo_trim.astype(np.float32), SR)
        subprocess.run(
            [FFMPEG_EXE, "-y", "-i", in_w, "-filter:a", f"atempo={ratio:.5f}", out_w],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        vo_fit, _ = sf.read(out_w, dtype="float64")
        if vo_fit.ndim > 1:
            vo_fit = vo_fit[:, 0]
    print(f"Adjusted cleanly via WSOLA atempo {ratio:.3f}x -> {len(vo_fit)/SR:.2f}s")
else:
    vo_fit = vo_trim
    print("100% native duration, ZERO time-stretching!")

# Normalize VO peak cleanly
vo_fit = vo_fit / (np.max(np.abs(vo_fit)) + 1e-9) * 0.88
ef = int(0.01 * SR)
vo_fit[:ef] *= np.linspace(0, 1, ef)
vo_fit[-ef:] *= np.linspace(1, 0, ef)

vo_buf = np.zeros(N_SAMPLES, dtype=np.float64)
start_i = int(round(0.15 * SR))
n_copy = min(len(vo_fit), N_SAMPLES - start_i)
vo_buf[start_i:start_i + n_copy] = vo_fit[:n_copy]

# 2. Load BGM + SFX track (soundtrack_novo.wav)
bgm, bgm_sr = sf.read(BGM_SFX_WAV, dtype="float64")
assert bgm_sr == SR, f"Expected {SR}, got {bgm_sr}"
if bgm.ndim == 1:
    bgm = np.stack([bgm, bgm], axis=1)

bgm_l = np.zeros(N_SAMPLES, dtype=np.float64)
bgm_r = np.zeros(N_SAMPLES, dtype=np.float64)
nb = min(len(bgm), N_SAMPLES)
bgm_l[:nb] = bgm[:nb, 0]
bgm_r[:nb] = bgm[:nb, 1]

# 3. Smooth sidechain ducking under Vik voiceover
win = int(0.06 * SR)
vo_env = np.convolve(np.abs(vo_buf), np.ones(win) / win, mode="same")
duck = np.clip(vo_env * 9.5, 0.0, 1.0)
duck_smooth = np.convolve(duck, np.ones(int(0.12 * SR)) / int(0.12 * SR), mode="same")
bgm_gain = 0.52 - 0.32 * duck_smooth  # 0.52 energetic in gaps, 0.20 crisp bed under Vik

mix_l = bgm_l * bgm_gain + vo_buf * 1.00
mix_r = bgm_r * bgm_gain + vo_buf * 1.00

# Soft studio ceiling limiter
peak_all = max(np.max(np.abs(mix_l)), np.max(np.abs(mix_r)), 1e-9)
mix_l = np.tanh(mix_l / max(peak_all, 1.0) * 1.06) * 0.91
mix_r = np.tanh(mix_r / max(peak_all, 1.0) * 1.06) * 0.91

interleaved = np.empty((N_SAMPLES * 2,), dtype=np.int16)
interleaved[0::2] = np.clip(mix_l * 32767.0, -32768, 32767).astype(np.int16)
interleaved[1::2] = np.clip(mix_r * 32767.0, -32768, 32767).astype(np.int16)

with wave.open(OUT_WAV, "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(interleaved.tobytes())
print(f"Saved mastered audio: {OUT_WAV}")

# 4. Mux cleanly with HamPNS-Intro-9x16-NoVO.mp4 (video stream copy, AAC 192k)
subprocess.run(
    [
        FFMPEG_EXE,
        "-y",
        "-i", VIDEO_NOVO,
        "-i", OUT_WAV,
        "-map", "0:v:0",
        "-map", "1:a:0",
        "-c:v", "copy",
        "-c:a", "aac",
        "-b:a", "192k",
        "-shortest",
        OUT_PROMO_VIK,
    ],
    check=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)

shutil.copy2(OUT_PROMO_VIK, OUT_ROOT_VIK)
shutil.copy2(OUT_PROMO_VIK, OUT_PROMO_MAIN)
shutil.copy2(OUT_PROMO_VIK, OUT_ROOT_MAIN)
print("Muxed & copied to:")
for p in (OUT_PROMO_VIK, OUT_ROOT_VIK, OUT_PROMO_MAIN, OUT_ROOT_MAIN):
    print(f"  {p} ({os.path.getsize(p)/1024/1024:.2f} MB)")
