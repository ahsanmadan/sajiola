/** Dipanggil Next setiap perpindahan halaman dimulai, sebelum server menjawab. */
export function onRouterTransitionStart(alamat: string) {
  window.dispatchEvent(new CustomEvent("sajiola:pindah", { detail: alamat }));
}
