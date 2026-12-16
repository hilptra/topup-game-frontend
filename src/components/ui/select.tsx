'use client';

import { Select } from '@base-ui/react/select';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps {
  id: string;
  labelId?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function SelectField({
  id,
  labelId,
  value,
  onValueChange,
  options,
  placeholder = 'Pilih...',
  disabled = false,
  className,
}: SelectFieldProps) {
  const selectedLabel =
    options.find((option) => option.value === value)?.label ?? placeholder;

  return (
    <Select.Root
      items={options}
      value={value}
      disabled={disabled}
      onValueChange={(nextValue) => {
        if (typeof nextValue === 'string') {
          onValueChange(nextValue);
        }
      }}
    >
      <Select.Trigger
        id={id}
        aria-labelledby={labelId}
        className={cn(
          'group relative flex min-h-10 w-full cursor-pointer items-center rounded-lg border border-border-strong/85 bg-background/85 py-2 pl-3 pr-9 text-left text-xs font-medium text-foreground transition-colors hover:border-indigo-400/60 focus-visible:border-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/25 data-popup-open:border-indigo-400 data-popup-open:ring-2 data-popup-open:ring-indigo-500/25 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-11 sm:pl-3.5 sm:pr-10 sm:text-sm',
          className
        )}
      >
        <Select.Value>
          {() => (
            <span className="block min-w-0 flex-1 truncate">{selectedLabel}</span>
          )}
        </Select.Value>
        <Select.Icon className="pointer-events-none absolute right-3 top-1/2 inline-flex -translate-y-1/2 items-center justify-center text-muted-foreground transition-transform duration-150 group-data-popup-open:rotate-180 group-data-popup-open:text-cyan-400 sm:right-3.5">
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </Select.Icon>
      </Select.Trigger>

      <Select.Portal>
        <Select.Positioner
          side="bottom"
          align="start"
          sideOffset={6}
          alignItemWithTrigger={false}
          className="z-50"
        >
          <Select.Popup className="max-h-64 w-(--anchor-width) min-w-44 overflow-y-auto rounded-lg border border-border-strong bg-surface-elevated p-1 text-foreground shadow-elevated outline-none">
            <Select.List className="space-y-0.5">
              {options.map((option) => (
                <Select.Item
                  key={option.value || '__all__'}
                  value={option.value}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-xs text-slate-200 outline-none select-none data-highlighted:bg-indigo-500/20 data-highlighted:text-white data-selected:bg-indigo-500/15 data-selected:font-semibold data-selected:text-cyan-300 sm:text-sm"
                >
                  <Select.ItemText className="min-w-0 truncate">
                    {option.label}
                  </Select.ItemText>
                  <Select.ItemIndicator className="shrink-0 text-cyan-400">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
