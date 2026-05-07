'use client';

import React from 'react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Übersicht', icon: '🏠' },
  { id: 'legal', label: 'Recht & Verwaltung', icon: '📋' },
  { id: 'revier', label: 'Revier', icon: '🗺️' },
  { id: 'abschuss', label: 'Wild & Abschuss', icon: '🦌' },
  { id: 'ansitz', label: 'Ansitz-Buch', icon: '🌲' },
  { id: 'wildbret', label: 'Wildbret', icon: '🥩' },
  { id: 'equipment', label: 'Ausrüstung', icon: '🔫' },
  { id: 'hund', label: 'Hund', icon: '🐕' },
  { id: 'finanzen', label: 'Finanzen', icon: '💶' },
  { id: 'kontakte', label: 'Kontakte', icon: '👥' },
  { id: 'kalender', label: 'Kalender', icon: '📅' },
] as const;

export type SectionId = (typeof NAV_ITEMS)[number]['id'];

interface SidebarProps {
  activeSection: SectionId;
  onNavigate: (section: SectionId) => void;
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ activeSection, onNavigate, collapsed, onToggle }: SidebarProps) {
  return (
    <aside
      className={`fixed left-0 top-0 h-full z-40 transition-all duration-200 flex flex-col ${
        collapsed ? 'w-16' : 'w-56'
      }`}
      style={{ background: 'var(--sidebar-bg)' }}
    >
      <div className="flex items-center gap-2 px-4 py-4 border-b border-white/10">
        {!collapsed && (
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-2xl">🦌</span>
            <span className="text-lg font-bold text-white truncate">Jäger Dashboard</span>
          </div>
        )}
        <button
          onClick={onToggle}
          className="ml-auto text-white/60 hover:text-white p-1 rounded transition-colors"
          title={collapsed ? 'Menü öffnen' : 'Menü schließen'}
        >
          {collapsed ? '☰' : '✕'}
        </button>
      </div>

      <nav className="flex-1 py-2 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
              activeSection === item.id
                ? 'text-white font-medium'
                : 'hover:text-white'
            } ${collapsed ? 'justify-center px-2' : ''}`}
            style={{
              color: activeSection === item.id ? 'white' : 'var(--sidebar-text)',
              background: activeSection === item.id ? 'var(--sidebar-active)' : 'transparent',
            }}
            onMouseEnter={(e) => {
              if (activeSection !== item.id) {
                e.currentTarget.style.background = 'var(--sidebar-hover)';
              }
            }}
            onMouseLeave={(e) => {
              if (activeSection !== item.id) {
                e.currentTarget.style.background = 'transparent';
              }
            }}
            title={collapsed ? item.label : undefined}
          >
            <span className="text-lg flex-shrink-0">{item.icon}</span>
            {!collapsed && <span className="text-sm truncate">{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className="px-4 py-3 border-t border-white/10 text-xs" style={{ color: 'var(--sidebar-text)' }}>
        {!collapsed && <span>Waidmanns Heil!</span>}
      </div>
    </aside>
  );
}
