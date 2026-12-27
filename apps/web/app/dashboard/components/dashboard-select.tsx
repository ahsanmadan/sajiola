"use client";

import { AnimateUIProvider } from "@animate-ui/react/provider";
import {
  Select as Root,
  SelectContent as Popup,
  SelectGroup as Group,
  SelectItem as Item,
  SelectTrigger as Trigger,
  SelectValue as Value,
} from "@/components/animate-ui/select";

export type DashboardSelectOption = {
  value: string;
  label: string;
};

export function DashboardSelect({
  id,
  label,
  value,
  options,
  onChange,
  className = "w-full",
  height = 32,
  appearance = "default",
  disabled = false,
  alignItemWithTrigger = true,
}: {
  id: string;
  label: string;
  value: string;
  options: readonly (DashboardSelectOption | string)[];
  onChange: (value: string) => void;
  className?: string;
  height?: number;
  appearance?: "default" | "menu-metadata" | "inline-measurement";
  disabled?: boolean;
  alignItemWithTrigger?: boolean;
}) {
  const menuMetadata = appearance === "menu-metadata";
  const inlineMeasurement = appearance === "inline-measurement";
  const items = options.map((option) =>
    typeof option === "string"
      ? { value: option, label: option }
      : option,
  );

  return (
    <AnimateUIProvider>
      <Root
        items={items}
        name={id}
        onValueChange={(nextValue) => {
          if (typeof nextValue === "string") onChange(nextValue);
        }}
        value={value}
      >
        <Trigger
          aria-label={label}
          className={className}
          data-appearance={menuMetadata || inlineMeasurement ? appearance : undefined}
          disabled={disabled}
          id={id}
          style={{
            height: menuMetadata ? 28 : height,
            borderRadius: menuMetadata ? 9999 : inlineMeasurement ? 0 : 10,
            ...(menuMetadata || inlineMeasurement ? {} : { backgroundColor: "#fff" }),
            minWidth: 0,
            paddingLeft: menuMetadata || inlineMeasurement ? 8 : 10,
            paddingRight: inlineMeasurement ? 4 : menuMetadata ? 8 : 10,
            fontSize: 13,
          }}
        >
          <Value
            className={menuMetadata ? "justify-end" : undefined}
            placeholder={label}
          />
        </Trigger>
        <Popup
          alignItemWithTrigger={alignItemWithTrigger}
          align="start"
          data-appearance={menuMetadata ? appearance : undefined}
          className={
            menuMetadata
              ? "data-[appearance=menu-metadata]:rounded-2xl transition-[opacity,scale] duration-150 ease-out data-[starting-style]:opacity-0 data-[starting-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[ending-style]:scale-[0.98] motion-reduce:transition-none"
              : undefined
          }
        >
          <Group>
            {items.map((option) => (
              <Item
                className={menuMetadata ? "data-[appearance=menu-metadata]:rounded-lg" : undefined}
                data-appearance={menuMetadata ? appearance : undefined}
                key={option.value}
                value={option.value}
              >
                {option.label}
              </Item>
            ))}
          </Group>
        </Popup>
      </Root>
    </AnimateUIProvider>
  );
}
