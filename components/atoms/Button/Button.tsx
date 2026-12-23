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
  variant = 'primary',
  size = 'base',
  className,
  children,
  ...rest
}: ButtonProps) => {
  return (
    <button
      className={clsx(
        'rounded-xl font-semibold focus:ring focus:outline-none',
        // Size
        size === 'sm' && 'px-3 py-1.5 text-sm',
        size === 'base' && 'px-5 py-2 text-base',
        size === 'lg' && 'px-6 py-3 text-lg',
        // Variant
        variant === 'primary' &&
          'bg-primary text-primary-foreground enabled:not-aria-disabled:hover:bg-primary-hover',
        variant === 'secondary' &&
          'bg-gray-100 text-gray-800 enabled:not-aria-disabled:hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-100 dark:enabled:not-aria-disabled:hover:bg-gray-800',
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
