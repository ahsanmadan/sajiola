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
}: {
  id: string;
  label: string;
  value: string;
  options: (DashboardSelectOption | string)[];
  onChange: (value: string) => void;
  className?: string;
  height?: number;
}) {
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
          id={id}
          style={{
            height,
            borderRadius: 10,
            backgroundColor: "#fff",
            width: "100%",
            minWidth: 0,
            paddingLeft: 10,
            paddingRight: 10,
            fontSize: 13,
          }}
        >
          <Value placeholder={label} />
        </Trigger>
        <Popup align="start">
          <Group>
            {items.map((option) => (
              <Item key={option.value} value={option.value}>
                {option.label}
              </Item>
            ))}
          </Group>
        </Popup>
      </Root>
    </AnimateUIProvider>
  );
}
