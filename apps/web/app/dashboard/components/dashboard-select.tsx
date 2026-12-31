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
  height,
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
            minWidth: 0,
            paddingLeft: menuMetadata || inlineMeasurement ? 8 : 10,
            paddingRight: inlineMeasurement ? 4 : menuMetadata ? 8 : 10,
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
        >
          <Group>
            {items.map((option) => (
              <Item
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
