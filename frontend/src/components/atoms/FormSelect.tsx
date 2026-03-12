import type { SelectHTMLAttributes } from 'react';

interface Option {
  value: string;
  label: string;
}

interface FormSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  label?: string;
  error?: string;
  required?: boolean;
  options: Option[];
  placeholder?: string;
  className?: string;
}

export default function FormSelect({
  label,
  error,
  required,
  options,
  placeholder,
  className = '',
  ...props
}: FormSelectProps) {
  const hasError = !!error;

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-[#6e7b8b] mb-1.5">
          {label}
          {required && <span className="text-[#e35d6a] ml-0.5">*</span>}
        </label>
      )}
      <select
        className={`
          w-full border rounded-md px-3 py-2 text-sm
          bg-[#f7f8fa] text-[#212121]
          focus:outline-none focus:ring-2 focus:bg-white transition-all
          disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed
          ${hasError
            ? 'border-[#e35d6a] focus:ring-[#e35d6a] focus:border-[#e35d6a]'
            : 'border-[#c0c7ce] focus:ring-[#28a0d9] focus:border-[#28a0d9]'
          }
        `}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="mt-1 text-xs text-[#e35d6a] font-medium">{error}</p>
      )}
    </div>
  );
}
