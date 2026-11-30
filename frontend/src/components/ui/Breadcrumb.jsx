import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function Breadcrumb({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
      <Link to="/" className="transition hover:text-brand">
        Home
      </Link>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={item.label} className="inline-flex items-center gap-1.5">
            <ChevronRight size={13} aria-hidden="true" />
            {isLast || !item.to ? (
              <span className="font-semibold text-ink">{item.label}</span>
            ) : (
              <Link to={item.to} className="transition hover:text-brand">
                {item.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
