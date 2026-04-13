'use client';
import { useTheme } from 'next-themes';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils/cn';

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="h-9 w-9 rounded-xl" />;

  const cycles = [
    { value: 'light',  icon: <Sun className="h-4 w-4" />,     label: 'Light' },
    { value: 'dark',   icon: <Moon className="h-4 w-4" />,    label: 'Dark' },
    { value: 'system', icon: <Monitor className="h-4 w-4" />, label: 'System' },
  ];

  const current = cycles.find(c => c.value === theme) ?? cycles[0];
  const next = cycles[(cycles.indexOf(current) + 1) % cycles.length];

  return (
    <button
      onClick={() => setTheme(next.value)}
      aria-label={`Switch to ${next.label} mode`}
      className={cn(
        'h-9 w-9 flex items-center justify-center rounded-xl transition-all duration-200',
        'bg-sand-100 dark:bg-ink-800 hover:bg-sand-200 dark:hover:bg-ink-800/80',
        'text-muted-content hover:text-base-content',
        className
      )}
    >
      {current.icon}
    </button>
  );
}
