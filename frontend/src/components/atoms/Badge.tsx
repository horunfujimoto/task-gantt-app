import type { ReactNode } from 'react';

type Variant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error';

type Size = 'sm' | 'xs' | 'xxs';

interface BadgeProps {
  variant?: Variant;
  size?: Size;
  outline?: boolean;
  pill?: boolean;
  children: ReactNode;
  className?: string;
}

const filledClasses: Record<Variant, string> = {
  primary: 'bg-[#28a0d9]/15 text-[#28a0d9]',
  secondary: 'bg-[#6e7b8b]/15 text-[#6e7b8b]',
  success: 'bg-[#50c89f]/15 text-[#3da882]',
  warning: 'bg-[#f1a548]/15 text-[#d48e35]',
  error: 'bg-[#e35d6a]/15 text-[#c54c57]',
};

const outlineClasses: Record<Variant, string> = {
  primary: 'border border-[#28a0d9] text-[#28a0d9] bg-transparent',
  secondary: 'border border-[#6e7b8b] text-[#6e7b8b] bg-transparent',
  success: 'border border-[#50c89f] text-[#3da882] bg-transparent',
  warning: 'border border-[#f1a548] text-[#d48e35] bg-transparent',
  error: 'border border-[#e35d6a] text-[#c54c57] bg-transparent',
};

const sizeClasses: Record<Size, string> = {
  sm: 'px-2.5 py-1 text-xs',
  xs: 'px-2 py-0.5 text-[11px]',
  xxs: 'px-1.5 py-0 text-[10px]',
};

export default function Badge({
  variant = 'primary',
  size = 'sm',
  outline = false,
  pill = true,
  children,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center font-bold leading-tight
        ${pill ? 'rounded-full' : 'rounded-lg'}
        ${outline ? outlineClasses[variant] : filledClasses[variant]}
        ${sizeClasses[size]}
        ${className}
      `}
    >
      {children}
    </span>
  );
}
