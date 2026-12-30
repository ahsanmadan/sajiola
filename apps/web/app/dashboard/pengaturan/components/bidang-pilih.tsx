"use client";

import { AnimateUIProvider } from "@animate-ui/react/provider";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/animate-ui/select";

export function BidangPilih({
  id,
  label,
  nilai,
  placeholder,
  pilihan,
  keterangan,
  onChange,
}: {
  id: string;
  label: string;
  nilai?: string;
  placeholder?: string;
  pilihan: string[];
  keterangan?: string;
  onChange?: (nilai: string) => void;
}) {
  const items = pilihan.map((pilihanItem) => ({
    label: pilihanItem,
    value: pilihanItem,
  }));

  return (
    <div>
      <label
        className="block text-[13px] leading-5 font-medium text-[#101010]"
        htmlFor={id}
      >
        {label}
      </label>
      <div className="mt-1.5">
        <AnimateUIProvider>
          <Select
            defaultValue={nilai}
            items={items}
            name={id}
            onValueChange={(value) => {
              if (typeof value === "string") onChange?.(value);
            }}
          >
            <SelectTrigger className="w-full !rounded-[10px]" id={id}>
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {items.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </AnimateUIProvider>
      </div>
      {keterangan ? (
        <p className="mt-1 text-[12px] leading-[18px] text-[#4a4a4a]">
          {keterangan}
        </p>
      ) : null}
    </div>
  );
}
