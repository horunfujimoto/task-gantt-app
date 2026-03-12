import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant =
  | 'primary'
  | 'secondary'
  | 'outline-primary'
  | 'outline-secondary'
  | 'error'
  | 'success'
  | 'warning';

type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-[#28a0d9] text-white hover:bg-[#1b6fa3] disabled:bg-[#28a0d9]/50',
  secondary:
    'bg-[#6e7b8b] text-white hover:bg-[#566372] disabled:bg-[#6e7b8b]/50',
  'outline-primary':
    'bg-transparent text-[#28a0d9] border border-[#28a0d9] hover:bg-[#28a0d9]/10 disabled:opacity-50',
  'outline-secondary':
    'bg-transparent text-[#6e7b8b] border border-[#6e7b8b] hover:bg-[#6e7b8b]/10 disabled:opacity-50',
  error:
    'bg-[#e35d6a] text-white hover:bg-[#c54c57] disabled:bg-[#e35d6a]/50',
  success:
    'bg-[#50c89f] text-white hover:bg-[#3da882] disabled:bg-[#50c89f]/50',
  warning:
    'bg-[#f1a548] text-white hover:bg-[#d48e35] disabled:bg-[#f1a548]/50',
};

const sizeClasses: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-5 py-2 text-sm',
  lg: 'px-6 py-2.5 text-base',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`
        inline-flex items-center justify-center gap-1.5
        rounded-full font-bold
        transition-colors duration-200
        cursor-pointer disabled:cursor-not-allowed
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
}
