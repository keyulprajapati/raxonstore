import { Check, ChevronsUpDown, Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import type { StorefrontRouteOption } from '@/types';

interface RouteSelectProps {
    value: string;
    onChange: (path: string) => void;
    options: StorefrontRouteOption[];
    placeholder?: string;
    allowEmpty?: boolean;
    emptyLabel?: string;
    allowCustom?: boolean;
    isCustomSelected?: boolean;
    onSelectCustom?: () => void;
    className?: string;
}

export function RouteSelect({
    value,
    onChange,
    options,
    placeholder = 'Select a page link...',
    allowEmpty = false,
    emptyLabel = 'Hidden (None)',
    allowCustom = false,
    isCustomSelected = false,
    onSelectCustom,
    className,
}: RouteSelectProps) {
    const [open, setOpen] = useState(false);

    const normalized = [...options];
    if (value && !isCustomSelected && !normalized.some((r) => r.path === value)) {
        normalized.unshift({ path: value, label: value, group: 'Page' });
    }

    const selected = normalized.find((r) => r.path === value);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className={cn('h-8 w-full justify-between px-2.5 text-xs font-normal', className)}
                >
                    <span className="truncate text-left">
                        {isCustomSelected ? (
                            'Custom URL Path...'
                        ) : selected ? (
                            <span>
                                <span className="font-medium text-foreground">{selected.label}</span>{' '}
                                <span className="font-mono text-[11px] text-muted-foreground">({selected.path})</span>
                            </span>
                        ) : allowEmpty && !value ? (
                            <span className="text-muted-foreground">{emptyLabel}</span>
                        ) : (
                            <span className="text-muted-foreground">{placeholder}</span>
                        )}
                    </span>
                    <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>

            <PopoverContent align="start" className="w-[340px] p-0">
                <Command>
                    <CommandInput placeholder="Search page or route path..." className="h-8 text-xs" />
                    <CommandList>
                        <CommandEmpty className="py-4 text-center text-xs text-muted-foreground">No matching route found.</CommandEmpty>
                        <CommandGroup>
                            {allowEmpty ? (
                                <CommandItem
                                    value={`__none__ ${emptyLabel}`}
                                    onSelect={() => {
                                        onChange('');
                                        setOpen(false);
                                    }}
                                    className="text-xs text-muted-foreground"
                                >
                                    <Check className={cn('mr-1.5 h-3.5 w-3.5', !value && !isCustomSelected ? 'opacity-100' : 'opacity-0')} />
                                    {emptyLabel}
                                </CommandItem>
                            ) : null}

                            {normalized.map((r) => {
                                const active = !isCustomSelected && value === r.path;
                                return (
                                    <CommandItem
                                        key={r.path}
                                        value={`${r.label} ${r.path} ${r.group}`}
                                        onSelect={() => {
                                            onChange(r.path);
                                            setOpen(false);
                                        }}
                                        className="text-xs"
                                    >
                                        <Check className={cn('mr-1.5 h-3.5 w-3.5 shrink-0 text-primary', active ? 'opacity-100' : 'opacity-0')} />
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="truncate font-medium text-foreground">{r.label}</span>
                                                <span className="shrink-0 rounded bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground">
                                                    {r.group}
                                                </span>
                                            </div>
                                            <p className="truncate font-mono text-[10px] text-muted-foreground">{r.path}</p>
                                        </div>
                                    </CommandItem>
                                );
                            })}

                            {allowCustom && onSelectCustom ? (
                                <CommandItem
                                    value="__custom__ enter custom url path"
                                    onSelect={() => {
                                        onSelectCustom();
                                        setOpen(false);
                                    }}
                                    className="text-xs font-medium text-primary"
                                >
                                    <Plus className="mr-1.5 h-3.5 w-3.5" />
                                    Enter Custom Path...
                                </CommandItem>
                            ) : null}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
