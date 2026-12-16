import type { Question } from '../types';
import { buildUniqueOptionsFromValues, formatFractionLatex, formatRupiah } from './helpers';
import { createRng, pickOne, randInt } from './rngBridge';

export function generateSoalCerita(seed?: number | string): Question {
  const rng = createRng(seed);
  const idSeed = `${Math.floor(rng() * 1e9)}`;
  const variant = randInt(rng, 1, 5);

  if (variant === 1) {
    // Kecepatan - Jarak - Waktu (berpapasan).
    const v1 = pickOne(rng, [40, 45, 50, 55, 60]);
    const v2 = pickOne(rng, [30, 35, 40, 45, 50]);
    const hours = pickOne(rng, [2, 3, 4]);
    const distance = (v1 + v2) * hours;
    const startHour = randInt(rng, 7, 10);
    const meetHour = startHour + hours;

    const formatJam = (h: number) => `${String(h).padStart(2, '0')}.00`;
    const { options, correctId, correctText } = buildUniqueOptionsFromValues(
      meetHour,
      [meetHour - 1, meetHour + 1, meetHour + 2, meetHour - 2, meetHour + 3],
      rng,
      formatJam,
    );

    return {
      id: `gen-cerita-${idSeed}`,
      subtest: 'TIU',
      category: 'Soal Cerita',
      materiSlug: 'tiu-soal-cerita',
      body: `Kota A dan Kota B berjarak ${distance} km. Pada pukul ${formatJam(startHour)}, mobil dari Kota A berangkat menuju Kota B dengan kecepatan ${v1} km/jam, sementara pada waktu yang sama bus dari Kota B menuju Kota A dengan kecepatan ${v2} km/jam melalui jalur yang sama. Pukul berapakah keduanya berpapasan?`,
      options,
      correctId,
      explanation: [
        `Gunakan rumus waktu berpapasan (berangkat bersamaan): $t = \\frac{\\text{Jarak}}{v_1 + v_2}$.`,
        `Substitusi nilai: $t = \\frac{${distance}}{${v1} + ${v2}} = \\frac{${distance}}{${v1 + v2}} = ${hours}$ jam.`,
        `Tambahkan ke waktu berangkat: ${formatJam(startHour)} + ${hours} jam = ${correctText}.`,
      ],
      quickTip: 'Berpapasan berangkat bersamaan: bagi jarak total dengan jumlah kedua kecepatan ($v_1 + v_2$).',
      source: 'generated',
    };
  }

  if (variant === 2) {
    // Perbandingan berbalik nilai (pekerja - hari).
    const targetDays = pickOne(rng, [6, 8, 10, 12, 15]);
    const factor = pickOne(rng, [2, 3]);
    const initialDays = targetDays * factor;
    const initialWorkers = pickOne(rng, [4, 5, 6, 8, 10]);
    const totalNeeded = initialWorkers * factor;
    const extraWorkers = totalNeeded - initialWorkers;

    const { options, correctId, correctText } = buildUniqueOptionsFromValues(
      extraWorkers,
      [totalNeeded, extraWorkers + 2, extraWorkers - 2, extraWorkers + 4, initialWorkers],
      rng,
      (v) => `${v} orang`,
    );

    return {
      id: `gen-cerita-${idSeed}`,
      subtest: 'TIU',
      category: 'Soal Cerita',
      materiSlug: 'tiu-soal-cerita',
      body: `Suatu pekerjaan arsip dapat diselesaikan oleh ${initialWorkers} orang dalam waktu ${initialDays} hari. Jika pimpinan ingin pekerjaan tersebut selesai dalam ${targetDays} hari, berapa orang tambahan pekerja yang dibutuhkan?`,
      options,
      correctId,
      explanation: [
        `Semakin sedikit hari, semakin banyak pekerja yang dibutuhkan (perbandingan berbalik nilai).`,
        `Total beban kerja = ${initialWorkers} x ${initialDays} = ${initialWorkers * initialDays} orang-hari.`,
        `Jumlah pekerja total untuk ${targetDays} hari = $\\frac{${initialWorkers * initialDays}}{${targetDays}} = ${totalNeeded}$ orang.`,
        `Tambahan pekerja = ${totalNeeded} - ${initialWorkers} = ${correctText}.`,
      ],
      quickTip: 'Hati-hati membaca pertanyaan: apakah yang ditanya "total pekerja" atau "tambahan pekerja"!',
      source: 'generated',
    };
  }

  if (variant === 3) {
    // Perbandingan senilai (biaya/produksi).
    const unitPrice = pickOne(rng, [12000, 15000, 18000, 20000, 25000]);
    const qty1 = randInt(rng, 3, 7);
    const qty2 = qty1 + randInt(rng, 3, 8);
    const cost1 = unitPrice * qty1;
    const cost2 = unitPrice * qty2;

    const { options, correctId, correctText } = buildUniqueOptionsFromValues(
      cost2,
      [cost2 + unitPrice, cost2 - unitPrice, cost2 + 10000, cost2 - 10000, cost2 + 20000],
      rng,
      formatRupiah,
    );

    return {
      id: `gen-cerita-${idSeed}`,
      subtest: 'TIU',
      category: 'Soal Cerita',
      materiSlug: 'tiu-soal-cerita',
      body: `Untuk mencetak ${qty1} bundel modul pelatihan dibutuhkan biaya ${formatRupiah(cost1)}. Dengan harga satuan yang sama, berapa biaya yang dibutuhkan untuk mencetak ${qty2} bundel modul?`,
      options,
      correctId,
      explanation: [
        `Cari biaya per 1 bundel: $\\frac{${cost1}}{${qty1}} = ${formatRupiah(unitPrice)}$.`,
        `Kalikan dengan kebutuhan baru (${qty2} bundel): $${qty2} \\times ${unitPrice} = ${correctText}$.`,
      ],
      quickTip: 'Pada perbandingan senilai, temukan nilai per 1 satuan terlebih dahulu lalu kalikan dengan target.',
      source: 'generated',
    };
  }

  if (variant === 4) {
    // Aritmetika sosial: diskon / keuntungan.
    const buyPrice = pickOne(rng, [80000, 100000, 120000, 150000, 200000, 250000]);
    const pct = pickOne(rng, [10, 15, 20, 25, 30]);
    const isDiscount = rng() < 0.5;
    const delta = (buyPrice * pct) / 100;
    const finalPrice = isDiscount ? buyPrice - delta : buyPrice + delta;

    const { options, correctId, correctText } = buildUniqueOptionsFromValues(
      finalPrice,
      [finalPrice + 5000, finalPrice - 5000, finalPrice + 10000, finalPrice - 10000, buyPrice],
      rng,
      formatRupiah,
    );

    const body = isDiscount
      ? `Sebuah koperasi menjual tas kerja seharga ${formatRupiah(buyPrice)} dengan potongan harga (diskon) sebesar ${pct}%. Berapa harga yang harus dibayar pembeli?`
      : `Seorang pedagang membeli barang seharga ${formatRupiah(buyPrice)} dan menjualnya dengan keuntungan ${pct}%. Berapa harga jual barang tersebut?`;

    return {
      id: `gen-cerita-${idSeed}`,
      subtest: 'TIU',
      category: 'Soal Cerita',
      materiSlug: 'tiu-soal-cerita',
      body,
      options,
      correctId,
      explanation: [
        `Hitung besar ${isDiscount ? 'diskon' : 'keuntungan'}: $${pct}\\% \\times ${formatRupiah(buyPrice)} = ${formatRupiah(delta)}$.`,
        `Hitung harga akhir: $${formatRupiah(buyPrice)} ${isDiscount ? '-' : '+'} ${formatRupiah(delta)} = ${correctText}$.`,
      ],
      quickTip: 'Diskon 20% berarti cukup bayar 80%; untung 20% berarti harga jual 120% dari harga beli.',
      source: 'generated',
    };
  }

  // Variant 5: Peluang pengambilan bola sederhana.
  const red = randInt(rng, 2, 6);
  const blue = randInt(rng, 2, 6);
  const green = randInt(rng, 1, 4);
  const total = red + blue + green;

  const formatter = (val: number) => {
    const num = Math.round(val * total);
    return `$${formatFractionLatex(num, total)}$`;
  };

  const { options, correctId, correctText } = buildUniqueOptionsFromValues(
    red / total,
    [
      blue / total,
      green / total,
      (red + 1) / total,
      Math.max(1, red - 1) / total,
      (red + green) / total,
      (blue + green) / total,
    ],
    rng,
    formatter,
  );

  return {
    id: `gen-cerita-${idSeed}`,
    subtest: 'TIU',
    category: 'Soal Cerita',
    materiSlug: 'tiu-soal-cerita',
    body: `Di dalam sebuah kotak terdapat ${red} bola merah, ${blue} bola biru, dan ${green} bola hijau. Jika diambil satu bola secara acak, berapakah peluang terambilnya bola merah?`,
    options,
    correctId,
    explanation: [
      `Hitung jumlah seluruh bola (ruang sampel $n(S)$): $${red} + ${blue} + ${green} = ${total}$.`,
      `Banyak kejadian terambil bola merah $n(A) = ${red}$.`,
      `Peluang $P(A) = \\frac{n(A)}{n(S)} = \\frac{${red}}{${total}}$, disederhanakan menjadi ${correctText}.`,
    ],
    quickTip: 'Rumus dasar peluang: $P(A) = \\frac{\\text{kejadian yang diinginkan}}{\\text{total semua kemungkinan}}$, lalu sederhanakan.',
    source: 'generated',
  };
}

