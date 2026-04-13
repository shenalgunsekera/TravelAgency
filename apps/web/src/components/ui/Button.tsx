'use client';
import { forwardRef, ButtonHTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils/cn';
import { Loader2 } from 'lucide-react';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-xl font-medium text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] select-none',
  {
    variants: {
      variant: {
        primary:     'bg-forest-600 text-white hover:bg-forest-600 active:bg-forest-800 shadow-sm hover:shadow-glow',
        secondary:   'border border-current text-forest-600 dark:text-forest-400 hover:bg-forest-600 hover:text-white dark:hover:bg-forest-600 dark:hover:text-white',
        accent:      'bg-gold-500 text-white hover:bg-gold-600 active:bg-gold-700 shadow-sm hover:shadow-gold',
        ghost:       'text-muted-content hover:text-base-content hover:bg-sand-100 dark:hover:bg-ink-800',
        destructive: 'bg-red-600 text-white hover:bg-red-700',
        outline:     'border border-default bg-transparent hover:bg-sand-100 dark:hover:bg-ink-800 text-base-content',
        white:       'bg-white text-forest-800 hover:bg-sand-50 shadow-soft',
      },
      size: {
        sm:     'px-4 py-2 text-xs rounded-lg',
        md:     'px-5 py-2.5 text-sm',
        lg:     'px-7 py-3.5 text-base',
        xl:     'px-8 py-4 text-lg',
        icon:   'h-10 w-10 rounded-xl p-0',
        'icon-sm': 'h-8 w-8 rounded-lg p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, leftIcon, rightIcon, children, disabled, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size }), className)}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : leftIcon}
        {children}
        {!loading && rightIcon}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button, buttonVariants };
export type { ButtonProps };
