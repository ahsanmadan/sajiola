"use client"

import { Alert02Icon, CheckIcon, InformationCircleIcon, Delete02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

/** Sama dengan lama cincin hitung mundur di globals.css. */
const LAMA = 6000

const cakram = (icon: IconSvgElement, warna: string) => (
  <span className={`grid size-6 place-items-center rounded-full ${warna}`}>
    <HugeiconsIcon aria-hidden="true" icon={icon} size={14} strokeWidth={2.2} />
  </span>
)

/** Kapsul hitam yang jatuh dari atas, sekeluarga dengan bilah simpan. */
const Toaster = (props: ToasterProps) => (
  <Sonner
    className="kapsul-kabar"
    duration={LAMA}
    icons={{
      success: cakram(CheckIcon, "bg-[#5ed14c] text-[#101010]"),
      info: cakram(InformationCircleIcon, "bg-[#3a3a3a] text-white"),
      warning: cakram(Alert02Icon, "bg-[#ffc53d] text-[#101010]"),
      error: cakram(Alert02Icon, "bg-[#e5484d] text-white"),
      loading: (
        <span className="size-5 animate-spin rounded-full border-[2.5px] border-[#4a4a4a] border-t-white motion-reduce:animate-none" />
      ),
    }}
    mobileOffset={8}
    offset={8}
    theme="light"
    toastOptions={{ unstyled: true }}
    {...props}
  />
)

/** Untuk kabar "dihapus". Dipakai sebagai `icon` pada `toast()`. */
export const ikonHapus = cakram(Delete02Icon, "bg-[#3a3a3a] text-white")

export { Toaster }
