export function formatRupiah(amount: number, decimalPlaces: 0 | 2 = 0) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  })
    .format(amount)
    .replace(/\u00a0/g, " ");
}
