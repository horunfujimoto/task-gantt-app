import type { ReactNode } from 'react';

interface SectionCardProps {
  title?: string;
  description?: string;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

export default function SectionCard({
  title,
  description,
  footer,
  children,
  className = '',
}: SectionCardProps) {
  return (
    <div className={`bg-white rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.06)] ${className}`}>
      {(title || description) && (
        <div className="px-5 py-4 border-b border-gray-100">
          {title && <h3 className="text-base font-bold text-[#212121]">{title}</h3>}
          {description && (
            <p className="text-sm text-[#6e7b8b] mt-0.5">{description}</p>
          )}
        </div>
      )}
      <div className="px-5 py-4">{children}</div>
      {footer && (
        <div className="px-5 py-3 border-t border-gray-100 bg-[#f7f8fa] rounded-b-xl">
          {footer}
        </div>
      )}
    </div>
  );
}
