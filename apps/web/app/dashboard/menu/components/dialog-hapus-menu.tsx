"use client";

import { Dialog } from "@/components/animate-ui/dialog";
import { TombolPil } from "@/app/dashboard/pengaturan/components/potongan";
import type { MenuItem } from "./data-menu";

export function DialogHapusMenu({
  menu,
  onBatal,
  onKonfirmasi,
}: {
  menu: MenuItem | null;
  onBatal: () => void;
  onKonfirmasi: (id: string) => void;
}) {
  return (
    <Dialog
      buka={Boolean(menu)}
      footer={
        <>
          <TombolPil garis onClick={onBatal}>
            Batal
          </TombolPil>
          <TombolPil
            className="bg-[#b91c1c] text-white hover:bg-[#991b1b]"
            onClick={() => {
              if (menu) onKonfirmasi(menu.id);
            }}
          >
            Ya, hapus menu
          </TombolPil>
        </>
      }
      judul="Hapus menu ini?"
      onTutup={onBatal}
    >
      <p className="text-[13px] leading-5 text-[#4a4a4a]">
        Menu{" "}
        <span className="font-semibold text-[#101010]">{menu?.nama}</span> (
        {menu?.kode}) akan dihapus dari daftar lokal di browser Anda. Tindakan
        ini tidak dapat dibatalkan.
      </p>
    </Dialog>
  );
}
