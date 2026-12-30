import { useId, type ComponentProps } from "react";

/** Kotak terisi seperti `AgentikIcon`, penanda menu Saluran penjualan. */
export function TokoOnlineIcon({
  size = 20,
  ...props
}: ComponentProps<"svg"> & { size?: number }) {
  const id = useId();
  return (
    <svg
      fill="currentColor"
      focusable="false"
      height={size}
      viewBox="0 0 16 16"
      width={size}
      {...props}
    >
      <mask id={id}>
        <rect fill="white" height="16" width="16" />
        <path
          d="M4.75 3.5H11.25L12.9 6.25C12.9 7.2 12.17 7.9 11.27 7.9C10.36 7.9 9.63 7.2 9.63 6.25C9.63 7.2 8.9 7.9 8 7.9C7.1 7.9 6.37 7.2 6.37 6.25C6.37 7.2 5.64 7.9 4.73 7.9C3.83 7.9 3.1 7.2 3.1 6.25ZM4.25 8V11.5C4.25 12.05 4.7 12.5 5.25 12.5H10.75C11.3 12.5 11.75 12.05 11.75 11.5V8"
          fill="none"
          stroke="black"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <rect height="16" mask={`url(#${id})`} rx="4" width="16" />
    </svg>
  );
}
