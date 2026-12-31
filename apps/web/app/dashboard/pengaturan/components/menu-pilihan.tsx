"use client";

import {
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
} from "@ui-sdk/react/menu";
import type { ReactElement, ReactNode } from "react";

export function MenuPilihan({
  pemicu,
  pilihan,
  kanan = false,
}: {
  pemicu: (props: Record<string, unknown>) => ReactNode;
  pilihan: { label: string; onPilih: () => void }[];
  kanan?: boolean;
}) {
  return (
    <Menu
      onAction={(value) => {
        pilihan.find((item) => item.label === value)?.onPilih();
      }}
    >
      <MenuTrigger
        render={(props) => {
          const bersih: Record<string, unknown> = { ...props };
          delete bersih["data-slot"];
          return pemicu(bersih) as ReactElement;
        }}
      />
      <MenuContent
        align={kanan ? "end" : "start"}
        className="z-40 mt-1 min-w-44 origin-(--transform-origin) overflow-hidden rounded-2xl border border-line bg-white p-1 shadow-[0_8px_32px_rgba(0,0,0,0.12)] transition-[opacity,scale] duration-150 ease-out data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none"
        sideOffset={4}
      >
        {pilihan.map((item) => (
          <MenuItem
            className="flex w-full cursor-pointer items-center rounded-xl px-2.5 py-1.5 text-left max-md:min-h-10 text-[13px] leading-5 text-[#101010] outline-none data-[highlighted]:bg-[#f2f2f2]"
            key={item.label}
            value={item.label}
          >
            {item.label}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}
