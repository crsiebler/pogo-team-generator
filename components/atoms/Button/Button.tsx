// Atom: Button
'use client';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'base' | 'sm' | 'lg';
  children: ReactNode;
}

export const Button = ({
  variant = 'secondary',
  size = 'base',
  className,
  children,
  ...rest
}: ButtonProps) => {
  return (
    <button
      className={clsx(
        'focus-visible:outline-ring rounded-xl font-semibold focus-visible:outline-2 focus-visible:outline-offset-2',
        // Size
        size === 'sm' && 'px-3 py-1.5 text-sm',
        size === 'base' && 'px-5 py-2 text-base',
        size === 'lg' && 'px-6 py-3 text-lg',
        // Variant
        variant === 'primary' &&
          'bg-primary text-primary-foreground enabled:not-aria-disabled:hover:bg-primary-hover enabled:not-aria-disabled:active:bg-primary-pressed',
        variant === 'secondary' &&
          'border-muted-foreground bg-secondary text-secondary-foreground enabled:not-aria-disabled:hover:bg-accent border',
        variant === 'danger' &&
          'bg-red-600 text-white enabled:not-aria-disabled:hover:bg-red-700 dark:bg-red-700 dark:enabled:not-aria-disabled:hover:bg-red-800',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
};
