import type { InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes, ReactNode } from 'react';

type BaseProps = {
  label?: string;
  error?: string;
  required?: boolean;
  className?: string;
};

type InputFieldProps = BaseProps & {
  as?: 'input';
} & InputHTMLAttributes<HTMLInputElement>;

type TextareaFieldProps = BaseProps & {
  as: 'textarea';
} & TextareaHTMLAttributes<HTMLTextAreaElement>;

type SelectFieldProps = BaseProps & {
  as: 'select';
  children: ReactNode;
} & SelectHTMLAttributes<HTMLSelectElement>;

type FormFieldProps = InputFieldProps | TextareaFieldProps | SelectFieldProps;

const fieldClasses = (hasError: boolean) => `
  w-full border rounded-md px-3 py-2 text-sm
  bg-[#f7f8fa] text-[#212121]
  focus:outline-none focus:ring-2 focus:bg-white transition-all
  disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed
  ${hasError
    ? 'border-[#e35d6a] focus:ring-[#e35d6a] focus:border-[#e35d6a]'
    : 'border-[#c0c7ce] focus:ring-[#28a0d9] focus:border-[#28a0d9]'
  }
`;

export default function FormField(props: FormFieldProps) {
  const { label, error, required, className = '', as = 'input', ...rest } = props;
  const hasError = !!error;

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-[#6e7b8b] mb-1.5">
          {label}
          {required && <span className="text-[#e35d6a] ml-0.5">*</span>}
        </label>
      )}
      {as === 'textarea' ? (
        <textarea
          className={fieldClasses(hasError)}
          {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : as === 'select' ? (
        <select
          className={fieldClasses(hasError)}
          {...(rest as SelectHTMLAttributes<HTMLSelectElement>)}
        >
          {(props as SelectFieldProps).children}
        </select>
      ) : (
        <input
          className={fieldClasses(hasError)}
          {...(rest as InputHTMLAttributes<HTMLInputElement>)}
        />
      )}
      {error && (
        <p className="mt-1 text-xs text-[#e35d6a] font-medium">{error}</p>
      )}
    </div>
  );
}
