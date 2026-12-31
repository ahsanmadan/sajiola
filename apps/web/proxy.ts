import { NextResponse, type NextRequest } from "next/server";

/**
 * Selama masih lokal, nama-toko.localhost membuka toko yang sama dengan
 * alamat gratisnya nanti. Dialihkan, bukan ditulis ulang, karena simpanan
 * browser dipisah per alamat dan data toko ada di localhost.
 */
// shortcut: hanya untuk .localhost, tambahkan domain asli saat server tersedia.
export function proxy(request: NextRequest) {
  const cocok = /^([a-z0-9-]+)\.localhost(:\d+)?$/i.exec(
    request.headers.get("host") ?? "",
  );
  if (!cocok) return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  // Akun dan checkout dipakai bersama oleh semua toko.
  const tujuan = /^\/(akun|checkout|masuk|usaha)(\/|$)/.test(pathname)
    ? pathname
    : `/usaha/${cocok[1]!.toLowerCase()}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(
    `http://localhost${cocok[2] ?? ""}${tujuan}${search}`,
  );
}

export const config = { matcher: "/((?!_next/|assets/|api/).*)" };
