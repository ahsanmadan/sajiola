/**
 * Menerbangkan salinan foto menu ke tombol keranjang. Hanya hiasan: isi
 * keranjang sudah berubah sebelum fungsi ini dipanggil.
 */
export function terbangKe(foto: HTMLElement, idTujuan: string) {
  const tujuan = document.getElementById(idTujuan);
  if (!tujuan) return;
  const dari = foto.getBoundingClientRect();
  const ke = tujuan.getBoundingClientRect();
  // Kepala toko mungkin sedang tersembunyi di atas layar dan baru akan turun.
  const kepala = tujuan.closest("header")?.getBoundingClientRect().top ?? 0;
  const besar = Math.min(dari.width, dari.height) * 0.62;

  const salinan = foto.cloneNode(true) as HTMLElement;
  salinan.querySelectorAll("button").forEach((b) => b.remove());
  Object.assign(salinan.style, {
    position: "absolute",
    left: "50%",
    top: "50%",
    width: `${dari.width}px`,
    height: `${dari.height}px`,
    translate: "-50% -50%",
  });
  const piring = document.createElement("div");
  piring.append(salinan);
  Object.assign(piring.style, {
    position: "relative",
    width: "100%",
    height: "100%",
    overflow: "hidden",
    borderRadius: "50%",
  });
  const jalur = document.createElement("div");
  jalur.ariaHidden = "true";
  jalur.append(piring);
  Object.assign(jalur.style, {
    position: "fixed",
    zIndex: "70",
    pointerEvents: "none",
    left: `${dari.left + (dari.width - besar) / 2}px`,
    top: `${dari.top + (dari.height - besar) / 2}px`,
    width: `${besar}px`,
    height: `${besar}px`,
  });
  document.body.append(jalur);

  const x = ke.left + ke.width / 2 - (dari.left + dari.width / 2);
  const y =
    ke.top - Math.min(0, kepala) + ke.height / 2 - (dari.top + dari.height / 2);
  const opsi = { duration: 780, fill: "forwards" } as const;
  // Mendatar dan tegak memakai kecepatan berbeda, jadi lintasannya melengkung.
  jalur.animate(
    { transform: ["translateX(0)", `translateX(${x}px)`] },
    { ...opsi, easing: "cubic-bezier(0.45, 0, 0.65, 0.75)" },
  );
  const naik = piring.animate(
    {
      transform: [
        "translateY(0) scale(1)",
        `translateY(${y}px) scale(${24 / besar})`,
      ],
    },
    { ...opsi, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" },
  );
  naik.onfinish = () => {
    jalur.remove();
    tujuan.animate(
      { transform: ["scale(1)", "scale(1.32)", "scale(0.94)", "scale(1)"] },
      { duration: 420, easing: "ease-out" },
    );
  };
  naik.oncancel = () => jalur.remove();
}
