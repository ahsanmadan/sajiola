"use client";

import { useEffect, useState, type ReactNode, type RefObject } from "react";
import { Combobox } from "@animate-ui/react/primitives/base-ui/combobox";
import { Drawer } from "@animate-ui/react/primitives/base-ui/drawer";
import { Popover } from "@animate-ui/react/primitives/base-ui/popover";
import { Tick02Icon, UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export const focusClassName =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return mobile;
}

export function BottomSheet({
  open,
  onOpenChange,
  trigger,
  triggerClassName,
  title,
  children,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger: ReactNode;
  triggerClassName: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <Drawer.Root onOpenChange={onOpenChange} open={open}>
      <Drawer.Trigger className={triggerClassName}>{trigger}</Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 z-50 bg-black/40" />
        <Drawer.Viewport className="fixed inset-0 z-50 flex items-end">
          <Drawer.Popup className="max-h-[85dvh] w-full overflow-y-auto rounded-t-[24px] bg-white px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] outline-none">
            <div aria-hidden="true" className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" />
            <Drawer.Content>
              <div className="flex items-center justify-between gap-3">
                <Drawer.Title className="text-base font-semibold text-ink">{title}</Drawer.Title>
                <Drawer.Close className={`min-h-11 cursor-pointer rounded-full border-0 px-3 text-sm font-medium text-muted hover:bg-[#f2f2f2] ${focusClassName}`}>
                  Tutup
                </Drawer.Close>
              </div>
              <div className="mt-2">{children}</div>
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

/** Popover di layar lebar, drawer dari bawah di ponsel. */
export function DetailPanel({
  trigger,
  triggerClassName,
  title,
  children,
}: {
  trigger: ReactNode;
  triggerClassName: string;
  title: string;
  children: ReactNode;
}) {
  if (useIsMobile()) {
    return (
      <BottomSheet title={title} trigger={trigger} triggerClassName={triggerClassName}>
        {children}
      </BottomSheet>
    );
  }
  return (
    <Popover.Root>
      <Popover.Trigger className={triggerClassName}>{trigger}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner align="end" className="z-50" sideOffset={4}>
          <Popover.Popup className="w-64 rounded-2xl border border-line bg-white p-3 shadow-lg outline-none">
            <Popover.Title className="text-sm font-semibold text-ink">{title}</Popover.Title>
            <div className="mt-1">{children}</div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function Picker({
  label,
  value,
  options,
  onChange,
  className = "",
  container,
}: {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
  className?: string;
  /** Wajib diisi bila Picker berada di dalam dialog, agar daftarnya tidak tertutup. */
  container?: RefObject<HTMLElement | null>;
}) {
  const labels = new Map(options.map((option) => [option.value, option.label]));
  const text = (item: string) => labels.get(item) ?? item;

  return (
    <Combobox.Root
      items={options.map((option) => option.value)}
      itemToStringLabel={text}
      onValueChange={(next) => {
        if (typeof next === "string") onChange(next);
      }}
      value={value}
    >
      <Combobox.Trigger
        aria-label={label}
        className={`flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-full border border-line bg-white px-3 text-sm text-ink md:h-8 ${focusClassName} ${className}`}
      >
        <span className="truncate">{text(value)}</span>
        <HugeiconsIcon aria-hidden="true" icon={UnfoldMoreIcon} size={14} strokeWidth={1.5} />
      </Combobox.Trigger>
      <Combobox.Portal container={container}>
        <Combobox.Positioner align="start" className="z-[100001]" sideOffset={4}>
          <Combobox.Popup className="w-[max(var(--anchor-width),220px)] max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-white p-1.5 text-ink shadow-lg">
            <Combobox.Input
              aria-label={`Cari ${label.toLocaleLowerCase("id")}`}
              className="mb-1 h-11 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-accent md:h-8"
              placeholder="Cari..."
            />
            <Combobox.Empty className="px-3 text-sm text-muted not-empty:py-2">Tidak ada pilihan.</Combobox.Empty>
            <Combobox.List className="max-h-72 overflow-x-hidden overflow-y-auto">
              {(item: string) => (
                <Combobox.Item
                  className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 text-sm outline-none data-[highlighted]:bg-[#f2f2f2] md:min-h-8"
                  key={item}
                  value={item}
                >
                  <span className="truncate">{text(item)}</span>
                  {item === value ? <HugeiconsIcon aria-hidden="true" icon={Tick02Icon} size={16} strokeWidth={1.5} /> : null}
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}
