"""
Generate per-scene expressive cloned Indonesian voiceover clips for HamPNS 9:16 promo video
using the local voice-clone-narrator skill (Edge-TTS + OpenVoice V2).
Natural native --rate pacing ensures every clip fits cleanly inside its scene window
with ZERO post-process phase-vocoder time-stretching (crystal-clear single voice!).
"""
import json
import os
import subprocess
import sys

VENV_PY = r"C:\Users\ASUS\.gemini\config\skills\voice-clone-narrator\.venv\Scripts\python.exe"
CLONE_SCRIPT = r"C:\Users\ASUS\.gemini\config\skills\voice-clone-narrator\scripts\clone_voice.py"
OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "vo_clips")
os.makedirs(OUT_DIR, exist_ok=True)

# Scene budgets @ 120 BPM (30fps):
# s1: 8.0s | s2: 7.0s | s3: 8.0s | s4: 9.0s | s5: 6.0s | s6: 7.0s | s7: 7.0s | s8: 7.0s
SCENES = [
    {
        "id": "s1_hook",
        "max_s": 7.5,
        "rate": "+16%",
        "text": (
            "Susah cari materi belajar SKD CPNS? [pause=140ms] "
            "Catatan berantakan, soal monoton, dan simulasi harus terus online!"
        ),
    },
    {
        "id": "s2_hero",
        "max_s": 6.5,
        "rate": "+16%",
        "text": (
            "[excited]Kenalin, HamPNS![/excited] "
            "Aplikasi belajar dan simulasi CAT offline, dikembangkan oleh Herta Devlabs."
        ),
    },
    {
        "id": "s3_cat",
        "max_s": 7.5,
        "rate": "+15%",
        "text": (
            "Rasakan simulasi CAT asli! "
            "Seratus sepuluh soal dengan timer seratus menit, plus cek otomatis lulus passing grade."
        ),
    },
    {
        "id": "s4_features",
        "max_s": 8.5,
        "rate": "+16%",
        "text": (
            "Semua fitur lengkap di satu tempat! "
            "Dua puluh lima kategori soal acak, rangkuman materi, tes IQ ber-sertifikat, dan alarm belajar."
        ),
    },
    {
        "id": "s5_scale",
        "max_s": 5.5,
        "rate": "+15%",
        "text": (
            "Soal selalu baru tiap sesi! "
            "[excited]Pantau grafik skor tiap hari, seratus persen offline tanpa kuota.[/excited]"
        ),
    },
    {
        "id": "s6_platforms",
        "max_s": 6.5,
        "rate": "+15%",
        "text": (
            "Hadir dalam dua versi platform! "
            "Windows Desktop yang lega di laptop, dan Android yang praktis di genggaman."
        ),
    },
    {
        "id": "s7_update",
        "max_s": 6.5,
        "rate": "+16%",
        "text": (
            "Sudah punya aplikasinya? [excited]Update sekarang![/excited] "
            "Buka Pengaturan, klik Cek Update Sekarang, lalu Download dan Install!"
        ),
    },
    {
        "id": "s8_outro",
        "max_s": 6.5,
        "rate": "+14%",
        "text": (
            "Belum download? [excited]Download gratis sekarang di portoda titik my titik id![/excited] "
            "HamPNS, oleh Herta Devlabs."
        ),
    },
]

meta = []
for sc in SCENES:
    out_mp3 = os.path.join(OUT_DIR, f"{sc['id']}.mp3")
    cmd = [
        VENV_PY,
        CLONE_SCRIPT,
        "--text", sc["text"],
        "--output", out_mp3,
        "--rate", sc["rate"],
        "--pitch", "+2Hz",
        "--tau", "0.30",
    ]
    print(f"Generating {sc['id']}...", flush=True)
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        print(f"ERROR on {sc['id']}:\n{res.stdout}\n{res.stderr}", file=sys.stderr)
        sys.exit(1)

    probe_cmd = [
        VENV_PY,
        "-c",
        (
            "import librosa; "
            f"y, sr = librosa.load(r'{out_mp3}', sr=44100, mono=True); "
            "yt, _ = librosa.effects.trim(y, top_db=28); "
            "print(f'{len(yt)/sr:.4f}')"
        ),
    ]
    p = subprocess.run(probe_cmd, capture_output=True, text=True)
    dur = float(p.stdout.strip().splitlines()[-1])
    print(f"  -> {sc['id']}: {dur:.2f}s (budget: {sc['max_s']:.2f}s)", flush=True)
    meta.append({**sc, "path": out_mp3, "duration_s": dur})

meta_path = os.path.join(OUT_DIR, "vo_meta.json")
with open(meta_path, "w", encoding="utf-8") as f:
    json.dump(meta, f, indent=2, ensure_ascii=False)
print(f"\nSaved metadata to {meta_path}")
