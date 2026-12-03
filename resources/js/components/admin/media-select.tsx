import { Check, ChevronsUpDown, ImageIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import type { MediaSelectOption } from '@/types';

interface MediaSelectProps {
    value: string;
    onChange: (url: string) => void;
    options: MediaSelectOption[];
    placeholder?: string;
    allowEmpty?: boolean;
    emptyLabel?: string;
    className?: string;
}

export function MediaSelect({
    value,
    onChange,
    options,
    placeholder = 'Select image from local storage',
    allowEmpty = false,
    emptyLabel = 'None',
    className,
}: MediaSelectProps) {
    const [open, setOpen] = useState(false);

    const normalizedOptions = [...options];
    if (value && !normalizedOptions.some((o) => o.url === value)) {
        const fallbackName = value.split('/').pop() || value;
        normalizedOptions.unshift({
            id: `current:${value}`,
            url: value,
            originalName: fallbackName,
        });
    }

    const selected = normalizedOptions.find((o) => o.url === value);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button type="button" variant="outline" role="combobox" aria-expanded={open} className={cn('h-8 w-full justify-between px-2.5 text-xs font-normal', className)}>
                    <span className="flex min-w-0 items-center gap-2 truncate">
                        {selected ? (
                            <>
                                <img
                                    src={selected.url}
                                    alt={selected.originalName}
                                    className="h-4.5 w-4.5 shrink-0 rounded border border-border bg-canvas object-contain"
                                />
                                <span className="truncate text-foreground">{selected.originalName}</span>
                            </>
                        ) : allowEmpty ? (
                            <span className="text-muted-foreground">{emptyLabel}</span>
                        ) : (
                            <span className="flex items-center gap-1.5 text-muted-foreground">
                                <ImageIcon className="h-3.5 w-3.5" />
                                {placeholder}
                            </span>
                        )}
                    </span>
                    <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>

            <PopoverContent align="start" className="w-[320px] p-0">
                <Command>
                    <CommandInput placeholder="Search images..." className="h-8 text-xs" />
                    <CommandList>
                        <CommandEmpty className="py-4 text-center text-xs text-muted-foreground">No matching images in local storage.</CommandEmpty>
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
                                    <Check className={cn('mr-1.5 h-3.5 w-3.5', !value ? 'opacity-100' : 'opacity-0')} />
                                    {emptyLabel}
                                </CommandItem>
                            ) : null}

                            {normalizedOptions.map((item) => {
                                const active = value === item.url;
                                return (
                                    <CommandItem
                                        key={item.id}
                                        value={`${item.originalName} ${item.folder || ''} ${item.url}`}
                                        onSelect={() => {
                                            onChange(item.url);
                                            setOpen(false);
                                        }}
                                        className="text-xs"
                                    >
                                        <Check className={cn('mr-1.5 h-3.5 w-3.5 shrink-0 text-primary', active ? 'opacity-100' : 'opacity-0')} />
                                        <img
                                            src={item.url}
                                            alt={item.originalName}
                                            className="mr-2 h-5 w-5 shrink-0 rounded border border-border bg-canvas object-contain"
                                        />
                                        <span className="min-w-0 flex-1 truncate">{item.originalName}</span>
                                        {item.folder ? (
                                            <span className="ml-2 shrink-0 rounded bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground">
                                                {item.folder}
                                            </span>
                                        ) : null}
                                    </CommandItem>
                                );
                            })}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
