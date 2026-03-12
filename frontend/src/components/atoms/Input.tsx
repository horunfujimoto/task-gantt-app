import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export default function Input({ error = false, className = '', ...props }: InputProps) {
  return (
    <input
      className={`
        w-full border rounded-md px-3 py-2 text-sm
        bg-[#f7f8fa] text-[#212121]
        focus:outline-none focus:ring-2 focus:bg-white transition-all
        disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed
        ${error
          ? 'border-[#e35d6a] focus:ring-[#e35d6a] focus:border-[#e35d6a]'
          : 'border-[#c0c7ce] focus:ring-[#28a0d9] focus:border-[#28a0d9]'
        }
        ${className}
      `}
      {...props}
    />
  );
}
