import type { Suasana } from "./maskot";

/** Tingkah sesaat, digambar lewat [data-laku] di globals.css. */
type Laku = "tawa" | "elus" | "kaget" | "pusing" | "tidur" | "kedip";

export type Pegas = { p: number; v: number; t: number; k: number; c: number };

const pegas = (k: number, c: number, p = 0): Pegas => ({ p, v: 0, t: p, k, c });

export function langkahPegas(s: Pegas, dt: number) {
  s.v += (s.k * (s.t - s.p) - s.c * s.v) * dt;
  s.p += s.v * dt;
}

/** Tarikan ke arah (dx, dy) sebagai regangan kenyal: memanjang searah tarikan, menipis di sisi lain. */
export function regangan(dx: number, dy: number, kuat: number) {
  const panjang = Math.hypot(dx, dy) || 1;
  const nx = dx / panjang;
  const ny = dy / panjang;
  return { lurus: kuat * (nx * nx - ny * ny), miring: 2 * kuat * nx * ny };
}

/** Elusan: kursor bolak-balik minimal tiga kali dalam 900 ms. */
export function pencatatElus(jarakBalik: number) {
  let arah = 0;
  let tempuh = 0;
  let balik: number[] = [];
  return (dx: number, kini: number) => {
    if (!dx) return false;
    if (Math.sign(dx) !== arah) {
      if (arah && tempuh >= jarakBalik) balik.push(kini);
      arah = Math.sign(dx);
      tempuh = 0;
    }
    tempuh += Math.abs(dx);
    balik = balik.filter((w) => kini - w < 900);
    return balik.length >= 3;
  };
}

const batas = (n: number, maks: number) => Math.max(-maks, Math.min(maks, n));

const TIDUR_SETELAH = 25_000;
const isianTeks = 'textarea, input:is([type="text"], [type="search"], :not([type]))';
let kanvas: CanvasRenderingContext2D | null = null;

/** Perkiraan letak kursor ketik di layar. Isinya hanya diukur, tidak disimpan. */
function titikKetik(isian: HTMLTextAreaElement | HTMLInputElement) {
  const kotak = isian.getBoundingClientRect();
  const gaya = getComputedStyle(isian);
  kanvas ??= document.createElement("canvas").getContext("2d");
  if (!kanvas) return { x: kotak.left, y: kotak.top };
  kanvas.font = `${gaya.fontWeight} ${gaya.fontSize} ${gaya.fontFamily}`;
  const lebar = Math.max(1, isian.clientWidth - 8);
  const baris = isian.value.slice(0, isian.selectionStart ?? undefined).split("\n");
  const ukuran = baris.map((teks) => kanvas!.measureText(teks).width);
  const akhir = ukuran.at(-1) ?? 0;
  const turun = ukuran.slice(0, -1).reduce((n, l) => n + 1 + Math.floor(l / lebar), 0);
  const tinggi = parseFloat(gaya.lineHeight) || 20;
  return {
    x: kotak.left + 4 + (akhir % lebar),
    y: Math.min(
      kotak.bottom,
      kotak.top + 8 + (turun + Math.floor(akhir / lebar) + 0.5) * tinggi - isian.scrollTop,
    ),
  };
}

/**
 * Menghidupkan satu maskot: badannya kenyal berbasis pegas dan bereaksi pada kursor, colekan,
 * tarikan, elusan, ketikan, dan gulir. Bingkai hanya dihitung selama ada yang bergerak.
 */
export function hidupkan(svg: SVGSVGElement) {
  const raga = svg.querySelector<SVGGElement>(".maskot-raga")!;
  const wajah = svg.querySelector<SVGGElement>(".maskot-wajah")!;
  const mata = svg.querySelector<SVGGElement>(".maskot-terbuka")!;
  const kilau = svg.querySelector<SVGPathElement>(".maskot-kilau")!;

  const g = {
    x: pegas(190, 11),
    y: pegas(210, 11),
    putar: pegas(150, 9),
    lurus: pegas(330, 10),
    miring: pegas(330, 10),
    wajahX: pegas(260, 24),
    wajahY: pegas(260, 24),
    mata: pegas(300, 16, 1),
    tapak: pegas(240, 30, 1),
  };
  const semua = Object.values(g);

  const tenang = window.matchMedia("(prefers-reduced-motion: reduce)");
  let suasana: Suasana = "diam";
  let kursor: { x: number; y: number } | null = null;
  let tatap: { x: number; y: number } | null = null;
  let tarik: { x: number; y: number; jauh: number } | null = null;
  let dekapan = false;
  let laku: Laku | null = null;
  let bingkai = 0;
  let terakhir = 0;
  let colekan: number[] = [];
  let giliran = 0;
  let tekan = 0;
  let gulir: { wadah: EventTarget; atas: number } | null = null;
  let waktuLaku = 0;
  let waktuTidur = 0;
  let waktuIseng = 0;
  let waktuTatap = 0;
  let elus = pencatatElus(6);

  const kotak = () => svg.getBoundingClientRect();
  /** Di ukuran kecil geraknya diperbesar supaya tetap terbaca. */
  const besar = (lebar: number) => (lebar < 48 ? 2.1 : 1);
  const bebas = () => suasana === "diam" || suasana === "senang";

  function gambar() {
    const turun = 84 * g.lurus.p * g.tapak.p;
    raga.style.transform = `translate(${g.x.p.toFixed(2)}px, ${(g.y.p + turun).toFixed(2)}px) rotate(${g.putar.p.toFixed(2)}deg) matrix(${(1 + g.lurus.p).toFixed(4)}, ${g.miring.p.toFixed(4)}, ${g.miring.p.toFixed(4)}, ${(1 - g.lurus.p).toFixed(4)}, 0, 0)`;
    wajah.style.transform = `translate(${g.wajahX.p.toFixed(2)}px, ${g.wajahY.p.toFixed(2)}px)`;
    mata.style.transform = `scale(${g.mata.p.toFixed(3)})`;
    kilau.style.transform = `translate(${(-g.wajahX.p * 0.35).toFixed(2)}px, ${(-g.wajahY.p * 0.35).toFixed(2)}px)`;
  }

  function jalan(kini: number) {
    const lama = Math.min(0.05, (kini - terakhir) / 1000);
    terakhir = kini;
    const langkah = Math.max(1, Math.ceil(lama * 120));
    for (let i = 0; i < langkah; i++) {
      for (const s of semua) langkahPegas(s, lama / langkah);
      // Mendarat: lantai menahan badan dan sisa lajunya jadi gepeng.
      if (!tarik && g.y.p > 0 && g.y.v > 0) {
        g.lurus.v += Math.min(5, g.y.v * 0.006);
        g.y.v *= -0.3;
        g.y.p = 0;
      }
      g.lurus.p = batas(g.lurus.p, 0.36);
      g.miring.p = batas(g.miring.p, 0.36);
    }
    gambar();
    const halus = [g.lurus, g.miring, g.mata, g.tapak];
    const diam = semua.every((s) => {
      const eps = halus.includes(s) ? 0.002 : 0.06;
      return Math.abs(s.p - s.t) < eps && Math.abs(s.v) < eps * 12;
    });
    bingkai = diam ? 0 : requestAnimationFrame(jalan);
  }

  function bangunkan() {
    if (bingkai) return;
    terakhir = performance.now();
    bingkai = requestAnimationFrame(jalan);
  }

  /** Menentukan tujuan tiap pegas dari keadaan sekarang. */
  function arahkan() {
    const k = kotak();
    if (!k.width) return;
    const b = besar(k.width);
    const pusat = { x: k.left + k.width / 2, y: k.top + k.height / 2 };

    if (tarik && kursor) {
      const satuan = 180 / k.width;
      const dx = (kursor.x - tarik.x) * satuan;
      const dy = (kursor.y - tarik.y) * satuan;
      const jauh = Math.hypot(dx, dy);
      tarik.jauh = Math.max(tarik.jauh, jauh);
      if (jauh > 24) {
        const ikut = (70 * b * jauh) / (jauh + 160) / jauh;
        const r = regangan(dx, dy, Math.min(0.24, jauh / 560));
        g.x.t = dx * ikut;
        g.y.t = dy * ikut;
        g.lurus.t = r.lurus;
        g.miring.t = r.miring;
        g.tapak.t = 0;
        g.putar.t = 0;
      } else {
        g.lurus.t = 0.2;
        g.miring.t = 0;
      }
      g.wajahX.t = batas(dx * 0.1, 18);
      g.wajahY.t = batas(dy * 0.1, 14);
      g.mata.t = 1.22;
      return bangunkan();
    }

    g.tapak.t = 1;
    const sasaran = laku === "tidur" ? null : (tatap ?? kursor);
    const dx = sasaran ? sasaran.x - pusat.x : 0;
    const dy = sasaran ? sasaran.y - pusat.y : 0;
    const jarak = Math.hypot(dx, dy) || 1;
    const nx = dx / jarak;
    const ny = dy / jarak;
    const kuat = Math.min(1, jarak / (k.width * 0.5 + 60));
    const dekat = sasaran ? Math.max(0, 1 - jarak / (k.width * 2 + 90)) : 0;
    const r = regangan(dx, dy, 0.07 * dekat);
    g.wajahX.t = nx * kuat * (b > 1 ? 22 : 17);
    g.wajahY.t = laku === "tidur" ? 10 : ny * kuat * (b > 1 ? 16 : 13);
    g.x.t = nx * kuat * dekat * 9 * b;
    g.y.t = Math.min(0, ny * kuat * dekat * 9 * b);
    g.putar.t = nx * kuat * 8;
    g.lurus.t = r.lurus;
    g.miring.t = r.miring;
    g.mata.t = laku === "kaget" ? 1.25 : 1 + dekat * 0.14;
    bangunkan();
  }

  function tampilkan(baru: Laku | null) {
    if (baru === laku) return;
    laku = baru;
    if (baru) svg.dataset.laku = baru;
    else delete svg.dataset.laku;
  }

  /** Setelah tingkah sesaat habis, kembali ke tawa selama kursor masih di atasnya. */
  function tingkah(baru: Laku, lama: number) {
    window.clearTimeout(waktuLaku);
    if (!bebas()) return tampilkan(null);
    tampilkan(baru);
    waktuLaku = window.setTimeout(() => {
      tampilkan(dekapan && bebas() ? "tawa" : null);
      arahkan();
    }, lama);
  }

  function lompat(tenaga = 1) {
    g.y.v = -430 * tenaga * besar(kotak().width);
    g.lurus.v -= 2.2 * tenaga;
    bangunkan();
  }

  function lihatKe(x: number, y: number, lama: number) {
    tatap = { x, y };
    window.clearTimeout(waktuTatap);
    waktuTatap = window.setTimeout(() => {
      tatap = null;
      arahkan();
    }, lama);
    arahkan();
  }

  function aktif() {
    window.clearTimeout(waktuTidur);
    waktuTidur = window.setTimeout(() => {
      if (!bebas() || tarik) return aktif();
      window.clearTimeout(waktuLaku);
      tampilkan("tidur");
      arahkan();
    }, TIDUR_SETELAH);
    if (laku !== "tidur") return;
    tingkah("kaget", 700);
    lompat(0.9);
    arahkan();
  }

  /** Sesekali iseng sendiri supaya tidak tampak beku. */
  function iseng() {
    waktuIseng = window.setTimeout(() => {
      if (suasana === "diam" && !laku && !tarik && !tatap && !document.hidden) {
        const k = kotak();
        const acak = Math.random();
        if (acak < 0.3) tingkah("kedip", 420);
        else if (acak < 0.55) lompat(0.55);
        else if (acak < 0.75) {
          g.putar.v += Math.random() < 0.5 ? -170 : 170;
          bangunkan();
        } else {
          const sisi = Math.random() < 0.5 ? -1 : 1;
          lihatKe(k.left + sisi * 400, k.top - 60, 600);
          window.setTimeout(() => {
            if (!tatap || laku) return;
            lihatKe(k.left - sisi * 400, k.top - 40, 650);
          }, 560);
        }
      }
      iseng();
    }, 3500 + Math.random() * 4500);
  }

  function gerakKursor(event: PointerEvent) {
    const lalu = kursor;
    kursor = { x: event.clientX, y: event.clientY };
    aktif();
    const k = kotak();
    if (!k.width) return;
    const jarak = Math.hypot(kursor.x - k.left - k.width / 2, kursor.y - k.top - k.height / 2);
    const kena = event.pointerType !== "touch" && jarak < k.width * 0.52;
    const dx = lalu ? kursor.x - lalu.x : 0;
    if (kena && lalu) {
      // Tersenggol kursor yang lewat cepat.
      g.putar.v += batas(dx * 9, 130);
      g.miring.v += batas(dx * 0.05, 0.8);
      if (!tarik && laku !== "pusing" && elus(dx, event.timeStamp)) tingkah("elus", 1300);
    }
    if (kena !== dekapan) {
      dekapan = kena;
      if (kena) elus = pencatatElus(k.width * 0.18);
      if (bebas() && !tarik && (laku === null || laku === "tawa")) {
        tampilkan(kena ? "tawa" : null);
        if (kena) lompat(0.45);
      }
    }
    arahkan();
  }

  /** Jari tidak punya kursor, jadi maskot menoleh ke tempat yang diketuk. */
  function ketukan(event: PointerEvent) {
    if (event.pointerType !== "touch" || svg.contains(event.target as Node)) return;
    aktif();
    lihatKe(event.clientX, event.clientY, 1500);
  }

  function colek(event: PointerEvent) {
    if (event.button !== 0) return;
    aktif();
    kursor = { x: event.clientX, y: event.clientY };
    tarik = { ...kursor, jauh: 0 };
    tatap = null;
    tekan = event.timeStamp;
    svg.dataset.ditarik = "";
    if (laku !== "pusing") tingkah("kaget", 4000);
    arahkan();
  }

  function lepaskan(event: PointerEvent) {
    if (!tarik) return;
    const { jauh } = tarik;
    tarik = null;
    delete svg.dataset.ditarik;
    if (event.pointerType === "touch") kursor = null;
    arahkan();
    if (jauh > 40) return tingkah("tawa", 1100);
    if (event.type === "pointercancel") return tingkah("tawa", 300);

    const kini = event.timeStamp;
    colekan = [...colekan.filter((w) => kini - w < 1800), kini];
    percik();
    if (colekan.length >= 5) {
      colekan = [];
      tingkah("pusing", 2600);
      g.putar.v += 900;
      return bangunkan();
    }
    if (laku === "pusing") return;
    // Makin lama ditekan, makin tinggi lompatannya.
    const tenaga = 1 + Math.min(0.8, (kini - tekan) / 900);
    giliran = (giliran + 1) % 3;
    tingkah("tawa", 1000);
    lompat(tenaga);
    if (giliran === 2) g.putar.p -= 360;
    if (giliran === 0) {
      tingkah("kedip", 900);
      g.miring.v += 6;
    }
  }

  function percik() {
    delete svg.dataset.percik;
    void svg.getBoundingClientRect();
    svg.dataset.percik = "";
  }

  function mengetik(event: Event) {
    const isian = event.target;
    if (!(isian instanceof Element) || !isian.matches(isianTeks)) return;
    aktif();
    if (!bebas()) return;
    const titik = titikKetik(isian as HTMLTextAreaElement | HTMLInputElement);
    if (event.type === "focusin") {
      lompat(0.5);
      return lihatKe(titik.x, titik.y, 1400);
    }
    const hapus = event instanceof InputEvent && event.inputType.startsWith("delete");
    if (hapus) g.putar.v += g.putar.v > 0 ? -150 : 150;
    else g.lurus.v += 1.7;
    lihatKe(titik.x, titik.y, 1800);
  }

  function menggulir(event: Event) {
    const wadah = event.target === document ? document.documentElement : event.target;
    if (!(wadah instanceof Element) || wadah.matches("textarea")) return;
    const atas = wadah.scrollTop;
    const beda = gulir?.wadah === wadah ? atas - gulir.atas : 0;
    gulir = { wadah, atas };
    aktif();
    if (!beda) return;
    g.lurus.v += batas(beda * 0.02, 1.1);
    g.putar.v += batas(beda * 0.6, 34);
    bangunkan();
  }

  // Menahan seleksi teks dan membiarkan fokus tetap di kotak ketik.
  const tahanFokus = (event: MouseEvent) => event.preventDefault();

  function mulai() {
    window.addEventListener("pointermove", gerakKursor, { passive: true });
    window.addEventListener("pointerdown", ketukan, { passive: true });
    window.addEventListener("pointerup", lepaskan);
    window.addEventListener("pointercancel", lepaskan);
    document.addEventListener("input", mengetik, true);
    document.addEventListener("focusin", mengetik);
    document.addEventListener("scroll", menggulir, { capture: true, passive: true });
    svg.addEventListener("pointerdown", colek);
    svg.addEventListener("mousedown", tahanFokus);
    aktif();
    iseng();
    lompat(0.8);
  }

  function berhenti() {
    window.removeEventListener("pointermove", gerakKursor);
    window.removeEventListener("pointerdown", ketukan);
    window.removeEventListener("pointerup", lepaskan);
    window.removeEventListener("pointercancel", lepaskan);
    document.removeEventListener("input", mengetik, true);
    document.removeEventListener("focusin", mengetik);
    document.removeEventListener("scroll", menggulir, true);
    svg.removeEventListener("pointerdown", colek);
    svg.removeEventListener("mousedown", tahanFokus);
    for (const waktu of [waktuLaku, waktuTidur, waktuIseng, waktuTatap]) window.clearTimeout(waktu);
    cancelAnimationFrame(bingkai);
    bingkai = 0;
    tarik = tatap = null;
    tampilkan(null);
    for (const bagian of [raga, wajah, mata, kilau]) bagian.style.transform = "";
  }

  const gantiTenang = () => (tenang.matches ? berhenti() : mulai());
  tenang.addEventListener("change", gantiTenang);
  if (!tenang.matches) mulai();

  return {
    suasana(baru: Suasana) {
      if (baru === suasana) return;
      suasana = baru;
      if (tenang.matches) return;
      window.clearTimeout(waktuLaku);
      tampilkan(null);
      aktif();
      // Setiap ganti suasana badannya menelan dulu, lalu memantul.
      g.lurus.v += 4.5;
      if (baru === "senang") percik();
      arahkan();
    },
    lepas() {
      tenang.removeEventListener("change", gantiTenang);
      berhenti();
    },
  };
}
