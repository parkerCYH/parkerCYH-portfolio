'use client';

import type { ReactNode } from 'react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface DropdownProps {
    /** The element that opens the menu. Rendered with `asChild`, so pass any valid JSX (Button, button, etc.). */
    trigger: ReactNode;
    children: ReactNode;
    align?: 'start' | 'center' | 'end';
    contentClassName?: string;
}

function blockSelectionOnce() {
    const abortTimer = setTimeout(() => {
        document.removeEventListener('selectstart', prevent);
    }, 300);
    function prevent(e: Event) {
        e.preventDefault();
        clearTimeout(abortTimer);
        document.removeEventListener('selectstart', prevent);
    }
    document.addEventListener('selectstart', prevent);
}

function preventDoubleClickSelection(el: HTMLSpanElement) {
    el.addEventListener('pointerdown', blockSelectionOnce, { capture: true });
    return () => el.removeEventListener('pointerdown', blockSelectionOnce, { capture: true });
}

export function Dropdown({ trigger, children, align = 'end', contentClassName }: DropdownProps) {
    return (
        <DropdownMenu>
            <span ref={preventDoubleClickSelection}>
                <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
            </span>
            <DropdownMenuContent align={align} className={cn(contentClassName)}>
                {children}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export { DropdownMenuItem as DropdownItem };
