import type { Metadata } from "next";
import { Editor } from "./editor";

export const metadata: Metadata = {
  title: "Atur tampilan toko | Sajiola",
  robots: { index: false },
};

// Berada di luar tata letak dashboard supaya editor memakai layar penuh.
// shortcut: belum ada pemeriksaan pemilik karena simpanannya hanya di browser
// ini. Wajib memeriksa sesi dan peran begitu tersambung ke server.
export default function Page() {
  return <Editor />;
}
