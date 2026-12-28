// Atom: Badge/Tag
'use client';
import { ReactNode } from 'react';
import clsx from 'clsx';

const COLOR_MAP = {
  // Predefined colors
  primary: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100',
  green: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
  red: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
  purple:
    'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100',
  gray: 'bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-100',
  // Pokemon type colors
  normal: 'bg-normal text-black',
  fire: 'bg-fire text-black',
  water: 'bg-water text-black',
  electric: 'bg-electric text-black',
  grass: 'bg-grass text-black',
  ice: 'bg-ice text-black',
  fighting: 'bg-fighting text-white',
  poison: 'bg-poison text-white',
  ground: 'bg-ground text-black',
  flying: 'bg-flying text-black',
  psychic: 'bg-psychic text-black',
  bug: 'bg-bug text-black',
  rock: 'bg-rock text-black',
  ghost: 'bg-ghost text-white',
  dragon: 'bg-dragon text-white',
  dark: 'bg-dark-type text-white',
  steel: 'bg-steel text-black',
  fairy: 'bg-fairy text-black',
  // Default fallback
  default: 'bg-gray-300 text-gray-600',
};

export interface BadgeProps {
  children: ReactNode;
  color?: keyof typeof COLOR_MAP;
  className?: string;
}

export const Badge = ({
  children,
  color = 'default',
  className,
}: BadgeProps) => {
  const colorClass = COLOR_MAP[color] || COLOR_MAP.default;

  return (
    <span
      className={clsx(
        'rounded-full px-2 py-1 text-xs font-semibold uppercase',
        colorClass,
        className,
      )}
    >
      {children}
    </span>
  );
};
