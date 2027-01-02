const pemformat = new Map<string, Intl.DateTimeFormat>();

/** Membuat pemformat jauh lebih lama daripada memakainya, jadi disimpan per opsi. */
export function pemformatWaktu(opsi: Intl.DateTimeFormatOptions) {
  const kunci = JSON.stringify(opsi);
  let ada = pemformat.get(kunci);
  if (!ada) pemformat.set(kunci, (ada = new Intl.DateTimeFormat("id-ID", opsi)));
  return ada;
}
