'use client';

import { Field } from '@base-ui/react/field';
import { Select } from '@base-ui/react/select';
import type { FieldElementProps } from '@formisch/react';

import { AnglesUpDown, Check } from '@/components/icons';

type ItemProps = {
  label: string;
  value: string;
  description?: string;
};

interface SelectProps extends FieldElementProps {
  label?: string;
  input: string | null | undefined;
  items: ItemProps[];
  errors: [string, ...string[]] | null;
  onValueChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
}

export function SelectInput({
  input,
  items,
  label,
  errors,
  onValueChange,
  placeholder,
  ...props
}: SelectProps) {
  const { name, required, ref, onBlur } = props;

  return (
    <Field.Root invalid={errors !== null} className="relative space-y-2">
      <Select.Root
        {...props}
        id={name}
        inputRef={ref}
        required={required}
        items={items}
        value={input ?? null}
        onValueChange={(value) => onValueChange(value as string)}
        onOpenChange={(open) => {
          if (!open) onBlur?.();
        }}
        aria-invalid={!!errors}
        aria-errormessage={`${name}-error`}
      >
        <Select.Label>{label}</Select.Label>
        <Select.Trigger className="grid w-full cursor-default grid-cols-1 rounded-md py-1.5 pr-2 pl-3 text-left text-white outline-1 -outline-offset-1 outline-teal-500 focus:outline-teal-300 focus-visible:outline-2 focus-visible:-outline-offset-2 sm:text-sm/6">
          <Select.Value className="col-start-1 row-start-1" placeholder="I fucking hate this">
            {(value) => {
              const item = items.find((i) => i.value === value);
              if (!item) return placeholder;
              return (
                <span className="flex w-full gap-1.5 pr-6">
                  <span className="truncate font-semibold">{item.label}</span>
                  <span className="truncate text-teal-200">{item.description}</span>
                </span>
              );
            }}
          </Select.Value>
          <Select.Icon className="col-start-1 row-start-1 size-5 self-center justify-self-end sm:size-4">
            <AnglesUpDown aria-hidden="true" className="size-5 text-white sm:size-4" />
          </Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner className="z-10 outline-none select-none">
            <Select.Popup className="min-w-full overflow-auto rounded-md bg-white text-base shadow-lg outline-1 outline-teal-300 transition-all duration-200 ease-out data-ending-style:scale-90 data-ending-style:opacity-0 data-starting-style:scale-90 data-starting-style:opacity-0 sm:text-sm">
              <Select.List>
                {items.map((item) => (
                  <Select.Item
                    key={item.value}
                    value={item.value}
                    className="group relative cursor-default py-3 pr-9 pl-3 text-zinc-900 select-none data-highlighted:bg-teal-600 data-highlighted:text-white data-highlighted:outline-hidden"
                  >
                    <Select.ItemText className="flex">
                      <span className="truncate font-medium group-data-selected:font-bold">
                        {item.label}
                      </span>
                      <span className="ml-1 truncate text-zinc-500 group-data-highlighted:text-teal-200">
                        {item.description}
                      </span>
                    </Select.ItemText>
                    <Select.ItemIndicator className="absolute inset-y-0 right-0 flex items-center pr-4 text-blue-600 group-not-data-selected:hidden group-data-highlighted:text-white dark:text-indigo-400">
                      <Check className="size-4" />
                    </Select.ItemIndicator>
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
      <Field.Error match={errors !== null} className="font-semibold text-red-400">
        {errors?.[0]}
      </Field.Error>
    </Field.Root>
  );
}
