const rupiah = (decimalPlaces: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  });
const pemformatRupiah = { 0: rupiah(0), 2: rupiah(2) };

export function formatRupiah(amount: number, decimalPlaces: 0 | 2 = 0) {
  return pemformatRupiah[decimalPlaces].format(amount).replace(/\u00a0/g, " ");
}

const unitFactors: Record<string, { dimension: string; factor: number }> = {
  mg: { dimension: "mass", factor: 0.001 },
  g: { dimension: "mass", factor: 1 },
  kg: { dimension: "mass", factor: 1000 },
  ml: { dimension: "volume", factor: 1 },
  cl: { dimension: "volume", factor: 10 },
  L: { dimension: "volume", factor: 1000 },
  "m³": { dimension: "volume", factor: 1_000_000 },
  mm: { dimension: "length", factor: 1 },
  cm: { dimension: "length", factor: 10 },
  m: { dimension: "length", factor: 1000 },
  "m²": { dimension: "area", factor: 1 },
  item: { dimension: "item", factor: 1 },
  porsi: { dimension: "portion", factor: 1 },
  hari: { dimension: "day", factor: 1 },
};

export function compatibleUnitPriceUnits(unit: string, baseUnit: string) {
  const quantityUnit = unitFactors[unit];
  const comparisonUnit = unitFactors[baseUnit];
  return Boolean(quantityUnit && comparisonUnit && quantityUnit.dimension === comparisonUnit.dimension);
}

export function calculateUnitPrice(
  price: number,
  quantity: number,
  unit: string,
  baseQuantity: number,
  baseUnit: string,
) {
  const quantityUnit = unitFactors[unit];
  const comparisonUnit = unitFactors[baseUnit];
  if (
    !quantityUnit ||
    !comparisonUnit ||
    quantityUnit.dimension !== comparisonUnit.dimension ||
    !Number.isFinite(price) ||
    !Number.isFinite(quantity) ||
    !Number.isFinite(baseQuantity) ||
    quantity <= 0 ||
    baseQuantity <= 0
  ) {
    return null;
  }
  return Math.round(
    (price * baseQuantity * comparisonUnit.factor) / (quantity * quantityUnit.factor),
  );
}

// Mengurai HTML itu lambat, dan pencarian serta saran asisten membaca semua menu berulang kali.
const teksDeskripsi = new Map<string, string>();

export function menuDescriptionText(description: string) {
  const ada = teksDeskripsi.get(description);
  if (ada !== undefined) return ada;
  const { body } = new DOMParser().parseFromString(description, "text/html");
  body.querySelectorAll("br").forEach((element) => element.replaceWith(" "));
  body
    .querySelectorAll("p, li, blockquote, pre, h1, h2, h3, h4, h5, h6, div")
    .forEach((element) => element.append(" "));
  const teks = body.textContent?.replace(/\s+/g, " ").trim() ?? "";
  if (teksDeskripsi.size >= 1000) teksDeskripsi.clear();
  teksDeskripsi.set(description, teks);
  return teks;
}
