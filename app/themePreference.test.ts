import { expect, it, vi } from 'vitest';
import { initTheme, toggleTheme } from '@/lib/utils/themeManager';

it('persists the selected theme and restores it on initialization', () => {
  toggleTheme();
  expect(localStorage.setItem).toHaveBeenCalledWith('pogo-theme', 'dark');
  document.documentElement.classList.remove('dark');
  vi.mocked(localStorage.getItem).mockReturnValue('dark');
  initTheme();
  expect(document.documentElement).toHaveClass('dark');
});

it('can switch in either direction when storage is blocked', () => {
  document.documentElement.classList.remove('dark');
  const blocked = (): never => {
    throw new DOMException('Blocked', 'SecurityError');
  };
  vi.mocked(localStorage.getItem).mockImplementation(blocked);
  vi.mocked(localStorage.setItem).mockImplementation(blocked);
  toggleTheme();
  expect(document.documentElement).toHaveClass('dark');
  toggleTheme();
  expect(document.documentElement).not.toHaveClass('dark');
});
