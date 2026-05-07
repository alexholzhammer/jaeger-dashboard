'use client';

import React from 'react';

export function Card({ children, className = '', hover = false, style }: { children: React.ReactNode; className?: string; hover?: boolean; style?: React.CSSProperties }) {
  return (
    <div
      className={`rounded-lg border p-4 ${hover ? 'card-hover cursor-pointer' : ''} ${className}`}
      style={{ background: 'var(--card)', borderColor: 'var(--card-border)', ...style }}
    >
      {children}
    </div>
  );
}

export function Badge({ children, variant = 'default' }: { children: React.ReactNode; variant?: 'default' | 'success' | 'warning' | 'danger' | 'accent' }) {
  const styles: Record<string, { bg: string; color: string }> = {
    default: { bg: 'var(--muted-bg)', color: 'var(--muted)' },
    success: { bg: 'var(--success-bg)', color: 'var(--success)' },
    warning: { bg: 'var(--warning-bg)', color: 'var(--warning)' },
    danger: { bg: 'var(--danger-bg)', color: 'var(--danger)' },
    accent: { bg: 'var(--accent-bg)', color: 'var(--accent)' },
  };
  const s = styles[variant];
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
      style={{ background: s.bg, color: s.color }}
    >
      {children}
    </span>
  );
}

export function ProgressBar({ value, max, label, className = '' }: { value: number; max: number; label?: string; className?: string }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  const color = pct >= 100 ? 'var(--success)' : pct >= 75 ? 'var(--warning)' : 'var(--primary)';
  return (
    <div className={className}>
      {label && (
        <div className="flex justify-between text-xs mb-1" style={{ color: 'var(--muted)' }}>
          <span>{label}</span>
          <span>{value}/{max}</span>
        </div>
      )}
      <div className="w-full h-2 rounded-full" style={{ background: 'var(--muted-bg)' }}>
        <div
          className="h-2 rounded-full progress-bar"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}

export function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md';
  className?: string;
  disabled?: boolean;
}) {
  const baseStyles: Record<string, React.CSSProperties> = {
    primary: { background: 'var(--primary)', color: 'white' },
    secondary: { background: 'var(--muted-bg)', color: 'var(--foreground)' },
    danger: { background: 'var(--danger)', color: 'white' },
    ghost: { background: 'transparent', color: 'var(--primary)' },
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 rounded-md font-medium transition-opacity hover:opacity-90 disabled:opacity-50 ${
        size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm'
      } ${className}`}
      style={baseStyles[variant]}
    >
      {children}
    </button>
  );
}

export function SectionHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--foreground)' }}>{title}</h2>
        {subtitle && <p className="text-sm mt-0.5" style={{ color: 'var(--muted)' }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, icon, variant = 'default' }: { label: string; value: string | number; icon: string; variant?: 'default' | 'success' | 'warning' | 'danger' | 'accent' }) {
  const bgMap: Record<string, string> = {
    default: 'var(--muted-bg)',
    success: 'var(--success-bg)',
    warning: 'var(--warning-bg)',
    danger: 'var(--danger-bg)',
    accent: 'var(--accent-bg)',
  };
  return (
    <Card>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg" style={{ background: bgMap[variant] }}>
          {icon}
        </div>
        <div>
          <div className="text-xs" style={{ color: 'var(--muted)' }}>{label}</div>
          <div className="text-lg font-bold">{value}</div>
        </div>
      </div>
    </Card>
  );
}

export function EmptyState({ icon, message, action }: { icon: string; message: string; action?: React.ReactNode }) {
  return (
    <div className="text-center py-12">
      <div className="text-4xl mb-3">{icon}</div>
      <p className="text-sm mb-4" style={{ color: 'var(--muted)' }}>{message}</p>
      {action}
    </div>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40" />
      <div
        className="relative rounded-xl shadow-xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-6 fade-in"
        style={{ background: 'var(--card)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={onClose} className="text-xl leading-none p-1 hover:opacity-70">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function DataTable({ headers, rows }: { headers: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-lg border" style={{ borderColor: 'var(--card-border)' }}>
      <table className="w-full text-sm">
        <thead>
          <tr style={{ background: 'var(--muted-bg)' }}>
            {headers.map((h, i) => (
              <th key={i} className="text-left px-3 py-2 font-medium text-xs uppercase tracking-wide" style={{ color: 'var(--muted)' }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t" style={{ borderColor: 'var(--card-border)' }}>
              {row.map((cell, j) => (
                <td key={j} className="px-3 py-2">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
