import type {
  BarcodeType,
  MenuRecord,
  MenuService,
  MenuStatus,
  MenuUnit,
  MenuLocation,
} from "./menu-catalog";
import { compatibleUnitPriceUnits, menuDescriptionText } from "./menu-utils";

export type MenuCsvRow = {
  name: string;
  description: string;
  category: string;
  service: MenuService;
  price: number;
  portionLabel: string;
  status: MenuStatus;
  compareAtPrice?: number;
  costPerItem?: number;
  unitPrice?: MenuRecord["unitPrice"];
  taxable: boolean;
  inventoryTracked: boolean;
  continueSellingWhenOutOfStock: boolean;
  sku: string;
  barcode: string;
  barcodeType: BarcodeType;
  barcodes: { value: string; type: BarcodeType }[];
  physical: boolean;
  weight: number;
  weightUnit: MenuRecord["weightUnit"];
  dimensions?: MenuRecord["dimensions"];
  dimensionsUnit: MenuRecord["dimensionsUnit"];
  packageName: string;
  deliveryAreas: string[];
  originLocation: string;
  hsCode: string;
  optionName: string;
  variants: { label: string; price: number }[];
};

const headers = [
  "nama_menu",
  "deskripsi",
  "kategori",
  "layanan",
  "harga_rupiah",
  "ukuran_porsi",
  "status",
  "harga_pembanding",
  "biaya_per_item",
  "harga_satuan_json",
  "kenakan_pajak",
  "lacak_kuantitas",
  "jual_saat_stok_habis",
  "sku",
  "barcode",
  "jenis_barcode",
  "barcodes_json",
  "perlu_pengantaran",
  "berat",
  "satuan_berat",
  "dimensi_json",
  "satuan_dimensi",
  "kemasan",
  "area_pengantaran_json",
  "asal_lokasi",
  "kode_hs",
  "nama_opsi",
  "varian_json",
] as const;
const requiredHeaders = headers.slice(0, 7);
const menuUnits = new Set<MenuUnit>([
  "mg",
  "g",
  "kg",
  "ml",
  "cl",
  "L",
  "m³",
  "mm",
  "cm",
  "m",
  "m²",
  "item",
  "porsi",
  "hari",
]);
const barcodeTypes = new Set<BarcodeType>([
  "Kustom",
  "GTIN",
  "UPC",
  "EAN",
  "ISBN",
  "ASIN",
  "NS-PID",
]);

function parseRecords(source: string): string[][] {
  if (source.length > 2_000_000) {
    throw new Error("Ukuran file CSV maksimal 2 MB.");
  }

  const text = source.replace(/^\uFEFF/, "");
  const records: string[][] = [];
  let record: string[] = [];
  let field = "";
  let quoted = false;
  let closedQuote = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];

    if (quoted) {
      if (character === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          quoted = false;
          closedQuote = true;
        }
      } else {
        field += character;
      }
      continue;
    }

    if (closedQuote && character !== "," && character !== "\n" && character !== "\r") {
      throw new Error("CSV memiliki karakter setelah tanda kutip penutup.");
    }

    if (character === '"' && field.length === 0) {
      quoted = true;
    } else if (character === ",") {
      record.push(field);
      field = "";
      closedQuote = false;
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && text[index + 1] === "\n") index += 1;
      record.push(field);
      field = "";
      if (record.some((value) => value.trim() !== "")) records.push(record);
      record = [];
      closedQuote = false;
    } else if (character === '"') {
      throw new Error("CSV memiliki tanda kutip yang tidak valid.");
    } else {
      field += character;
    }
  }

  if (quoted) throw new Error("CSV memiliki tanda kutip yang tidak berpasangan.");
  if (field.length > 0 || record.length > 0) {
    record.push(field);
    if (record.some((value) => value.trim() !== "")) records.push(record);
  }
  return records;
}

function escapeCsv(value: string | number): string {
  const text = String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

export function exportMenuCsv(
  menus: MenuRecord[],
  categories: { id: string; name: string }[],
  locations: MenuLocation[],
): string {
  // shortcut: location stock stays out of CSV; add location columns if stock sync is needed.
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  const locationNames = new Map(locations.map((location) => [location.id, location.name]));
  const rows = menus.map((menu) => [
    menu.name,
    menuDescriptionText(menu.description),
    categoryNames.get(menu.categoryId) ?? "",
    menu.service,
    menu.price,
    menu.portionLabel,
    menu.status,
    menu.compareAtPrice ?? "",
    menu.costPerItem ?? "",
    menu.unitPrice ? JSON.stringify(menu.unitPrice) : "",
    menu.taxable ? "ya" : "tidak",
    menu.inventoryTracked ? "ya" : "tidak",
    menu.continueSellingWhenOutOfStock ? "ya" : "tidak",
    menu.sku,
    menu.barcode,
    menu.barcodeType,
    JSON.stringify(menu.barcodes.map(({ value, type }) => ({ value, type }))),
    menu.physical ? "ya" : "tidak",
    menu.weight,
    menu.weightUnit,
    menu.dimensions ? JSON.stringify(menu.dimensions) : "",
    menu.dimensionsUnit,
    menu.packageName,
    JSON.stringify(menu.deliveryAreas),
    locationNames.get(menu.originLocationId) ?? "",
    menu.hsCode,
    menu.optionName,
    menu.variants.length
      ? JSON.stringify(menu.variants.map(({ label, price }) => ({ label, price })))
      : "",
  ]);
  return `\uFEFF${[headers, ...rows]
    .map((row) => row.map(escapeCsv).join(","))
    .join("\r\n")}`;
}

export function parseMenuCsv(source: string): { rows: MenuCsvRow[]; errors: string[] } {
  const records = parseRecords(source);
  if (records.length < 2) {
    return { rows: [], errors: ["CSV harus memiliki header dan minimal satu baris menu."] };
  }

  const header = records[0].map((value) => value.trim().toLocaleLowerCase("id-ID"));
  if (new Set(header).size !== header.length) {
    return { rows: [], errors: ["Header CSV tidak boleh memiliki nama kolom duplikat."] };
  }
  if (requiredHeaders.some((name) => !header.includes(name))) {
    return {
      rows: [],
      errors: [`Header CSV wajib memuat: ${requiredHeaders.join(", ")}.`],
    };
  }
  return parseMenuCsvWithOptionalColumns(records, header);
}

function parseMenuCsvWithOptionalColumns(
  records: string[][],
  header: string[],
): { rows: MenuCsvRow[]; errors: string[] } {
  const rows: MenuCsvRow[] = [];
  const errors: string[] = [];
  for (const [index, values] of records.slice(1).entries()) {
    const line = index + 2;
    if (values.length !== header.length) {
      errors.push(`Baris ${line}: jumlah kolom tidak sama dengan header.`);
      continue;
    }
    const value = (name: (typeof headers)[number]) => {
      const columnIndex = header.indexOf(name);
      return columnIndex < 0 ? "" : values[columnIndex].trim();
    };
    const name = value("nama_menu");
    const description = value("deskripsi");
    const category = value("kategori");
    const service = value("layanan");
    const priceText = value("harga_rupiah");
    const portionLabel = value("ukuran_porsi");
    const status = value("status").toLocaleLowerCase("id-ID");
    const menuStatus: MenuStatus | null =
      status === "aktif"
        ? "Aktif"
        : status === "draf" || status === "nonaktif"
          ? "Draf"
          : status === "tidak terdaftar"
            ? "Tidak terdaftar"
            : null;
    const price = Number(priceText);
    const rowErrors: string[] = [];
    if (!name || name.length > 120) rowErrors.push("nama menu wajib diisi (maksimal 120 karakter)");
    if (description.length > 1200) rowErrors.push("deskripsi maksimal 1.200 karakter");
    if (category.length > 80) rowErrors.push("kategori maksimal 80 karakter");
    if (service !== "Langganan" && service !== "Acara" && service !== "Keduanya") {
      rowErrors.push("layanan harus Langganan, Acara, atau Keduanya");
    }
    if (!/^\d+$/.test(priceText) || !Number.isSafeInteger(price) || price < 1) {
      rowErrors.push("harga harus berupa rupiah bulat lebih dari 0");
    }
    if (!portionLabel || portionLabel.length > 120) {
      rowErrors.push("ukuran porsi wajib diisi (maksimal 120 karakter)");
    }
    if (!menuStatus) rowErrors.push("status harus Aktif, Draf, atau Tidak terdaftar");
    const newFields = parseNewFields(value, rowErrors);
    if (rowErrors.length > 0 || !menuStatus) {
      errors.push(`Baris ${line}: ${rowErrors.join("; ")}.`);
    } else {
      rows.push({
        name,
        description,
        category,
        service: service as MenuService,
        price,
        portionLabel,
        status: menuStatus,
        ...newFields,
      });
    }
  }
  return { rows, errors };
}

function parseNewFields(
  value: (name: (typeof headers)[number]) => string,
  errors: string[],
): Omit<
  MenuCsvRow,
  "name" | "description" | "category" | "service" | "price" | "portionLabel" | "status"
> {
  function parseOptionalInteger(name: "harga_pembanding" | "biaya_per_item", minimum: number) {
    const text = value(name);
    if (!text) return undefined;
    const number = Number(text);
    if (!/^\d+$/.test(text) || !Number.isSafeInteger(number) || number < minimum) {
      errors.push(`${name} harus berupa bilangan rupiah ${minimum === 0 ? "0 atau lebih" : "lebih dari 0"}`);
      return undefined;
    }
    return number;
  }

  function parseBoolean(name: "kenakan_pajak" | "lacak_kuantitas" | "jual_saat_stok_habis" | "perlu_pengantaran", fallback: boolean) {
    const text = value(name).toLocaleLowerCase("id-ID");
    if (!text) return fallback;
    if (text === "ya" || text === "true") return true;
    if (text === "tidak" || text === "false") return false;
    errors.push(`${name} harus bernilai ya atau tidak`);
    return fallback;
  }

  function parseJson(name: "harga_satuan_json" | "dimensi_json" | "area_pengantaran_json" | "varian_json" | "barcodes_json") {
    const text = value(name);
    if (!text) return undefined;
    try {
      return JSON.parse(text) as unknown;
    } catch {
      errors.push(`${name} harus berisi JSON yang valid`);
      return undefined;
    }
  }

  const compareAtPrice = parseOptionalInteger("harga_pembanding", 1);
  const costPerItem = parseOptionalInteger("biaya_per_item", 0);
  const unitRaw = parseJson("harga_satuan_json");
  let unitPrice: MenuCsvRow["unitPrice"];
  if (unitRaw !== undefined) {
    if (
      !isRecord(unitRaw) ||
      typeof unitRaw.quantity !== "number" ||
      !Number.isFinite(unitRaw.quantity) ||
      unitRaw.quantity <= 0 ||
      typeof unitRaw.baseQuantity !== "number" ||
      !Number.isFinite(unitRaw.baseQuantity) ||
      unitRaw.baseQuantity <= 0 ||
      typeof unitRaw.unit !== "string" ||
      !menuUnits.has(unitRaw.unit as MenuUnit) ||
      typeof unitRaw.baseUnit !== "string" ||
      !menuUnits.has(unitRaw.baseUnit as MenuUnit) ||
      !compatibleUnitPriceUnits(unitRaw.unit, unitRaw.baseUnit)
    ) {
      errors.push("harga_satuan_json tidak valid");
    } else {
      unitPrice = {
        quantity: unitRaw.quantity,
        unit: unitRaw.unit as MenuUnit,
        baseQuantity: unitRaw.baseQuantity,
        baseUnit: unitRaw.baseUnit as MenuUnit,
      };
    }
  }

  const dimensionsRaw = parseJson("dimensi_json");
  let dimensions: MenuCsvRow["dimensions"];
  if (dimensionsRaw !== undefined) {
    if (
      !isRecord(dimensionsRaw) ||
      typeof dimensionsRaw.length !== "number" ||
      !Number.isFinite(dimensionsRaw.length) ||
      dimensionsRaw.length <= 0 ||
      typeof dimensionsRaw.width !== "number" ||
      !Number.isFinite(dimensionsRaw.width) ||
      dimensionsRaw.width <= 0 ||
      typeof dimensionsRaw.height !== "number" ||
      !Number.isFinite(dimensionsRaw.height) ||
      dimensionsRaw.height <= 0
    ) {
      errors.push("dimensi_json tidak valid");
    } else {
      dimensions = {
        length: dimensionsRaw.length,
        width: dimensionsRaw.width,
        height: dimensionsRaw.height,
      };
    }
  }

  const areasRaw = parseJson("area_pengantaran_json");
  let deliveryAreas: string[] = [];
  if (areasRaw !== undefined) {
    if (
      !Array.isArray(areasRaw) ||
      areasRaw.length > 50 ||
      areasRaw.some((area) => typeof area !== "string" || !area.trim() || area.length > 80)
    ) {
      errors.push("area_pengantaran_json tidak valid");
    } else {
      deliveryAreas = areasRaw.map((area) => (area as string).trim());
    }
  }

  const variantsRaw = parseJson("varian_json");
  let variants: MenuCsvRow["variants"] = [];
  if (variantsRaw !== undefined) {
    if (
      !Array.isArray(variantsRaw) ||
      variantsRaw.length > 100 ||
      variantsRaw.some(
        (variant) =>
          !isRecord(variant) ||
          typeof variant.label !== "string" ||
          !variant.label.trim() ||
          variant.label.length > 80 ||
          typeof variant.price !== "number" ||
          !Number.isSafeInteger(variant.price) ||
          variant.price < 1,
      )
    ) {
      errors.push("varian_json tidak valid");
    } else {
      variants = variantsRaw.map((variant) => ({
        label: (variant as { label: string }).label.trim(),
        price: (variant as { price: number }).price,
      }));
      const labels = variants.map((variant) => variant.label.toLocaleLowerCase("id-ID"));
      if (new Set(labels).size !== labels.length) errors.push("varian_json tidak boleh memiliki pilihan duplikat");
    }
  }

  const barcodeTypeText = value("jenis_barcode") || "Kustom";
  if (!barcodeTypes.has(barcodeTypeText as BarcodeType)) errors.push("jenis_barcode tidak valid");
  const barcodesRaw = parseJson("barcodes_json");
  let barcodes: MenuCsvRow["barcodes"] = [];
  if (barcodesRaw !== undefined) {
    if (
      !Array.isArray(barcodesRaw) ||
      barcodesRaw.length > 20 ||
      barcodesRaw.some(
        (item) =>
          !isRecord(item) ||
          typeof item.value !== "string" ||
          !item.value.trim() ||
          item.value.length > 80 ||
          typeof item.type !== "string" ||
          !barcodeTypes.has(item.type as BarcodeType),
      )
    ) {
      errors.push("barcodes_json tidak valid");
    } else {
      barcodes = barcodesRaw.map((item) => ({
        value: (item as { value: string }).value.trim(),
        type: (item as { type: BarcodeType }).type,
      }));
    }
  } else if (value("barcode")) {
    barcodes = [{ value: value("barcode"), type: barcodeTypeText as BarcodeType }];
  }
  if (
    new Set(barcodes.map((item) => item.value.toLocaleLowerCase("id-ID"))).size !==
    barcodes.length
  ) {
    errors.push("barcodes_json tidak boleh memiliki barcode duplikat");
  }
  const weightText = value("berat");
  const weight = weightText ? Number(weightText) : 0;
  if (!Number.isFinite(weight) || weight < 0) errors.push("berat harus 0 atau lebih");
  const weightUnitText = value("satuan_berat") || "kg";
  if (!["g", "kg", "lb", "oz"].includes(weightUnitText)) errors.push("satuan_berat tidak valid");
  const dimensionsUnitText = value("satuan_dimensi") || "cm";
  if (!["cm", "in"].includes(dimensionsUnitText)) errors.push("satuan_dimensi tidak valid");
  const sku = value("sku");
  const barcode = value("barcode");
  const packageName = value("kemasan");
  const originLocation = value("asal_lokasi");
  const hsCode = value("kode_hs");
  const optionName = value("nama_opsi") || "Pilihan";
  if (sku.length > 80) errors.push("sku maksimal 80 karakter");
  if (barcode.length > 80) errors.push("barcode maksimal 80 karakter");
  if (packageName.length > 120) errors.push("kemasan maksimal 120 karakter");
  if (originLocation.length > 100) errors.push("asal_lokasi maksimal 100 karakter");
  if (hsCode && !/^\d{6,12}$/.test(hsCode)) errors.push("kode_hs harus 6 sampai 12 digit");
  if (!optionName.trim() || optionName.length > 80) errors.push("nama_opsi wajib diisi (maksimal 80 karakter)");

  return {
    ...(compareAtPrice === undefined ? {} : { compareAtPrice }),
    ...(costPerItem === undefined ? {} : { costPerItem }),
    ...(unitPrice === undefined ? {} : { unitPrice }),
    taxable: parseBoolean("kenakan_pajak", true),
    inventoryTracked: parseBoolean("lacak_kuantitas", true),
    continueSellingWhenOutOfStock: parseBoolean("jual_saat_stok_habis", true),
    sku,
    barcode,
    barcodeType: barcodeTypeText as BarcodeType,
    barcodes,
    physical: parseBoolean("perlu_pengantaran", true),
    weight,
    weightUnit: weightUnitText as MenuRecord["weightUnit"],
    ...(dimensions === undefined ? {} : { dimensions }),
    dimensionsUnit: dimensionsUnitText as MenuRecord["dimensionsUnit"],
    packageName,
    deliveryAreas,
    originLocation,
    hsCode,
    optionName,
    variants,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
