import { APP_DEVELOPER, APP_VERSION } from '../config/skdConfig';
import { IQ_MODE_CONFIG, type IqResult } from './iqEngine';

interface AndroidMediaBridge {
  saveImageToGallery?: (fileName: string, base64Data: string, mimeType: string) => string;
  shareImage?: (fileName: string, base64Data: string, title: string, text: string) => string;
}

interface DesktopMediaBridge {
  saveBinaryFile?: (
    fileName: string,
    base64Data: string,
    ext: string,
  ) => Promise<{ ok: boolean; cancelled?: boolean; filePath?: string; error?: string }>;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Merender Kartu Sertifikat Skor IQ beresolusi HD (1080 x 1350, rasio 4:5 siap sosmed)
 * dalam format JPEG lengkap dengan logo aplikasi, skor, profil 4 domain, dan TTD pengembang.
 */
export async function renderIqCardToJpegDataUrl(
  result: IqResult,
  logoUrl: string,
): Promise<string> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D tidak tersedia di perangkat ini.');
  }

  // 1. Background gradient Royal Cobalt -> Deep Navy
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0B57D0');
  bg.addColorStop(0.52, '#0F3B96');
  bg.addColorStop(1, '#0F1D3A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative soft glows
  const glow1 = ctx.createRadialGradient(900, 140, 20, 900, 140, 380);
  glow1.addColorStop(0, 'rgba(96, 165, 250, 0.34)');
  glow1.addColorStop(1, 'rgba(96, 165, 250, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(160, 1180, 20, 160, 1180, 360);
  glow2.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
  glow2.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // Inner certificate frame border
  drawRoundedRect(ctx, 42, 42, W - 84, H - 84, 44);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 2. Top Header: Logo + Brand + Official Badge
  const logoImg = await loadImageSafe(logoUrl);
  if (logoImg) {
    ctx.save();
    drawRoundedRect(ctx, 84, 84, 84, 84, 22);
    ctx.clip();
    ctx.drawImage(logoImg, 84, 84, 84, 84);
    ctx.restore();
  } else {
    drawRoundedRect(ctx, 84, 84, 84, 84, 22);
    ctx.fillStyle = '#237BFF';
    ctx.fill();
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 40px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText('HamPNS', 188, 124);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.font = '600 22px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText('SERTIFIKAT ESTIMASI SKOR IQ', 188, 158);

  // Mode pill on top right
  const modeText = IQ_MODE_CONFIG[result.mode].label.toUpperCase();
  ctx.font = '700 20px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  const modeW = ctx.measureText(modeText).width + 44;
  drawRoundedRect(ctx, W - 84 - modeW, 98, modeW, 48, 24);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(modeText, W - 84 - modeW + 22, 129);

  // 3. Participant Name & Date
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = '600 22px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText('DIBERIKAN KEPADA', W / 2, 244);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 54px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  const cleanName =
    result.participantName.length > 26
      ? `${result.participantName.slice(0, 25)}…`
      : result.participantName;
  ctx.fillText(cleanName, W / 2, 308);

  const dateStr = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(result.completedAt));
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = '500 24px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText(`Tanggal Uji: ${dateStr}  ·  Skala Deviasi (Mean 100, SD 15)`, W / 2, 350);

  // 4. Center IQ Score Gauge Circle
  const cx = W / 2;
  const cy = 545;
  const radius = 148;

  // Outer translucent disc
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 16, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fill();

  // Track arc
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 22;
  ctx.stroke();

  // Active progress arc (70..145 -> 0.15..1.0)
  const pctFill = Math.max(0.15, Math.min(1, (result.iqScore - 65) / 80));
  const arcGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  arcGrad.addColorStop(0, '#38BDF8');
  arcGrad.addColorStop(0.5, '#60A5FA');
  arcGrad.addColorStop(1, '#34D399');
  ctx.beginPath();
  ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pctFill);
  ctx.strokeStyle = arcGrad;
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Score text inside circle
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.font = '700 24px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText('SKOR IQ', cx, cy - 52);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 118px "JetBrains Mono", "Segoe UI", monospace';
  ctx.fillText(String(result.iqScore), cx, cy + 44);

  ctx.fillStyle = '#7DD3FC';
  ctx.font = '700 24px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText(`Persentil ke-${result.percentile}`, cx, cy + 92);

  // Classification Pill
  const clsLabel = result.classification.label.toUpperCase();
  ctx.font = '800 24px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  const clsW = Math.min(W - 140, ctx.measureText(clsLabel).width + 64);
  drawRoundedRect(ctx, cx - clsW / 2, 734, clsW, 56, 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.fillStyle = '#0B57D0';
  ctx.fillText(clsLabel, cx, 770);

  // 5. 4 Cognitive Domains White Card
  const cardX = 84;
  const cardY = 824;
  const cardW = W - 168;
  const cardH = 266;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0F1D3A';
  ctx.font = '800 24px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText('PROFIL 4 DOMAIN KOGNITIF', cardX + 36, cardY + 46);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#4B5874';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(
    `Benar ${result.correctCount}/${result.totalQuestions} (${result.accuracyPct}%)`,
    cardX + cardW - 36,
    cardY + 46,
  );

  const barColors = ['#0B57D0', '#2563EB', '#0B6E4F', '#D97706'];
  result.domains.forEach((d, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = cardX + 36 + col * ((cardW - 108) / 2 + 36);
    const by = cardY + 86 + row * 86;
    const bw = (cardW - 108) / 2;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#0F1D3A';
    ctx.font = '700 22px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    ctx.fillText(d.label, bx, by);

    ctx.textAlign = 'right';
    ctx.fillStyle = barColors[idx] ?? '#0B57D0';
    ctx.font = '800 22px "JetBrains Mono", monospace';
    ctx.fillText(`${d.pct}%`, bx + bw, by);

    // Bar track
    drawRoundedRect(ctx, bx, by + 14, bw, 18, 9);
    ctx.fillStyle = '#E8F0FE';
    ctx.fill();

    // Bar fill
    const fillW = Math.max(18, Math.round((bw * d.pct) / 100));
    drawRoundedRect(ctx, bx, by + 14, fillW, 18, 9);
    ctx.fillStyle = barColors[idx] ?? '#0B57D0';
    ctx.fill();
  });

  // 6. Footer Official Developer Signature (TTD) & App Metadata
  const footY = 1138;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(84, footY - 14);
  ctx.lineTo(W - 84, footY - 14);
  ctx.stroke();

  // Left: App & Website info
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 26px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText(`HamPNS v${APP_VERSION}`, 84, footY + 34);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.font = '500 20px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText('Aplikasi Latihan SKD CPNS & Tes IQ Offline', 84, footY + 68);
  ctx.fillStyle = '#7DD3FC';
  ctx.font = '700 22px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText('Download di portoda.my.id', 84, footY + 104);

  // Right: Calligraphic Signature (TTD) + Developer Name
  const sigRight = W - 84;
  ctx.save();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  // Stylized calligraphic "Herta" signature flourish
  ctx.moveTo(sigRight - 250, footY + 42);
  ctx.bezierCurveTo(sigRight - 230, footY - 4, sigRight - 205, footY + 58, sigRight - 185, footY + 26);
  ctx.bezierCurveTo(sigRight - 165, footY - 2, sigRight - 145, footY + 50, sigRight - 120, footY + 24);
  ctx.bezierCurveTo(sigRight - 96, footY + 2, sigRight - 72, footY + 46, sigRight - 40, footY + 18);
  ctx.bezierCurveTo(sigRight - 18, footY + 4, sigRight - 6, footY + 28, sigRight - 2, footY + 22);
  ctx.stroke();
  // Signature underline swoop
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)';
  ctx.beginPath();
  ctx.moveTo(sigRight - 265, footY + 58);
  ctx.quadraticCurveTo(sigRight - 130, footY + 48, sigRight, footY + 58);
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 22px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText(APP_DEVELOPER, sigRight, footY + 90);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
  ctx.font = '500 18px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText('TTD Resmi Pengembang Aplikasi', sigRight, footY + 116);

  return canvas.toDataURL('image/jpeg', 0.94);
}

function dataUrlToBase64(dataUrl: string): string {
  const idx = dataUrl.indexOf(',');
  return idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl;
}

function dataUrlToBlob(dataUrl: string): Blob {
  const b64 = dataUrlToBase64(dataUrl);
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: 'image/jpeg' });
}

export function buildIqFileName(result: IqResult): string {
  const slug = result.participantName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 24);
  return `HamPNS-IQ-${slug || 'peserta'}-${result.iqScore}.jpg`;
}

export function buildIqShareCaption(result: IqResult): string {
  return `Skor Estimasi IQ saya di HamPNS: ${result.iqScore} (${result.classification.shortLabel} · Persentil ke-${result.percentile})! Uji kemampuan logika & SKD CPNS di portoda.my.id (by Herta Devlabs).`;
}

export interface IqExportOutcome {
  ok: boolean;
  cancelled?: boolean;
  message: string;
}

export async function saveIqCardJpg(result: IqResult, logoUrl: string): Promise<IqExportOutcome> {
  const dataUrl = await renderIqCardToJpegDataUrl(result, logoUrl);
  const fileName = buildIqFileName(result);
  const base64Pure = dataUrlToBase64(dataUrl);
  const win = window as unknown as {
    hampnsDesktop?: DesktopMediaBridge;
    HamPNSAndroid?: AndroidMediaBridge;
  };

  // 1. Windows Desktop (Electron)
  if (win.hampnsDesktop?.saveBinaryFile) {
    const res = await win.hampnsDesktop.saveBinaryFile(fileName, base64Pure, 'jpg');
    if (res.cancelled) return { ok: false, cancelled: true, message: 'Simpan dibatalkan.' };
    if (res.ok) {
      return { ok: true, message: `Kartu IQ JPG tersimpan di ${res.filePath ?? fileName}` };
    }
    return { ok: false, message: res.error ?? 'Gagal menyimpan kartu JPG.' };
  }

  // 2. Android APK (Native MediaStore.Images Gallery)
  if (win.HamPNSAndroid?.saveImageToGallery) {
    try {
      const raw = win.HamPNSAndroid.saveImageToGallery(fileName, base64Pure, 'image/jpeg');
      const parsed = JSON.parse(raw) as { ok?: boolean; location?: string; error?: string };
      if (parsed.ok) {
        return {
          ok: true,
          message: `Kartu IQ tersimpan di Galeri (${parsed.location ?? `Pictures/HamPNS/${fileName}`})`,
        };
      }
      return { ok: false, message: parsed.error ?? 'Gagal menyimpan ke Galeri Android.' };
    } catch {
      return { ok: false, message: 'Gagal mengakses Galeri Android.' };
    }
  }

  // 3. Web Browser
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = fileName;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  return { ok: true, message: `Kartu IQ (${fileName}) berhasil diunduh.` };
}

export async function shareIqCardJpg(result: IqResult, logoUrl: string): Promise<IqExportOutcome> {
  const dataUrl = await renderIqCardToJpegDataUrl(result, logoUrl);
  const fileName = buildIqFileName(result);
  const base64Pure = dataUrlToBase64(dataUrl);
  const caption = buildIqShareCaption(result);
  const win = window as unknown as {
    HamPNSAndroid?: AndroidMediaBridge;
  };

  // 1. Android Native Share Sheet (WhatsApp, IG, Telegram, X, dll.)
  if (win.HamPNSAndroid?.shareImage) {
    try {
      const raw = win.HamPNSAndroid.shareImage(fileName, base64Pure, 'Skor IQ HamPNS', caption);
      const parsed = JSON.parse(raw) as { ok?: boolean; error?: string };
      if (parsed.ok) {
        return { ok: true, message: 'Membuka menu bagikan ke sosial media...' };
      }
      return { ok: false, message: parsed.error ?? 'Gagal membuka menu bagikan.' };
    } catch {
      return { ok: false, message: 'Gagal membagikan gambar di Android.' };
    }
  }

  // 2. Web Share API with File (modern browsers / mobile web)
  try {
    const blob = dataUrlToBlob(dataUrl);
    const file = new File([blob], fileName, { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: 'Skor IQ HamPNS',
        text: caption,
        files: [file],
      });
      return { ok: true, message: 'Kartu IQ siap dibagikan!' };
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { ok: false, cancelled: true, message: 'Bagikan dibatalkan.' };
    }
  }

  // 3. Desktop fallback: simpan JPG + salin caption ke clipboard agar langsung siap posting!
  const saved = await saveIqCardJpg(result, logoUrl);
  try {
    await navigator.clipboard.writeText(caption);
  } catch {
    // Abaikan bila clipboard tidak tersedia
  }
  if (saved.cancelled) return saved;
  return {
    ok: saved.ok,
    message: saved.ok
      ? `${saved.message} · Caption sosmed juga sudah disalin ke clipboard!`
      : saved.message,
  };
}
