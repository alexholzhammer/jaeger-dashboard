'use client';

import React, { useState } from 'react';
import { DashboardData, Kontakt } from '@/lib/types';
import { generateId } from '@/lib/store';
import { Card, Badge, Button, SectionHeader, Modal, EmptyState } from './UI';

interface Props {
  data: DashboardData;
  onChange: (data: DashboardData) => void;
}

const ROLLEN: Kontakt['rolle'][] = [
  'Mitpächter', 'Jagdgenosse', 'Nachsuchenführer', 'Berufsjäger',
  'Wildbrethändler', 'Tierarzt', 'Forstamt', 'Veterinäramt', 'Sonstige',
];

const ROLLEN_ICONS: Record<string, string> = {
  Nachsuchenführer: '🐕', Tierarzt: '🏥', Forstamt: '🌲', Veterinäramt: '🔬',
  Berufsjäger: '🎯', Wildbrethändler: '🥩', Mitpächter: '🤝', Jagdgenosse: '👤',
  Sonstige: '📇',
};

export default function KontakteSection({ data, onChange }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [filterRolle, setFilterRolle] = useState('');
  const [search, setSearch] = useState('');

  const filtered = data.kontakte
    .filter((k) => !filterRolle || k.rolle === filterRolle)
    .filter((k) => !search || k.name.toLowerCase().includes(search.toLowerCase()) || k.rolle.toLowerCase().includes(search.toLowerCase()));

  const favorites = data.kontakte.filter((k) => k.favorit);
  const grouped = ROLLEN.reduce((acc, rolle) => {
    const contacts = filtered.filter((k) => k.rolle === rolle);
    if (contacts.length > 0) acc[rolle] = contacts;
    return acc;
  }, {} as Record<string, Kontakt[]>);

  return (
    <div className="fade-in space-y-6">
      <SectionHeader
        title="Kontakte"
        subtitle={`${data.kontakte.length} Kontakte`}
        action={<Button onClick={() => setShowAdd(true)}>+ Kontakt</Button>}
      />

      {favorites.length > 0 && (
        <Card>
          <h3 className="font-semibold text-sm mb-3">⭐ Schnellzugriff</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {favorites.map((k) => (
              <a
                key={k.id}
                href={`tel:${k.telefon}`}
                className="flex items-center gap-2 p-2 rounded-lg border text-sm transition-colors hover:border-[var(--primary)]"
                style={{ borderColor: 'var(--card-border)' }}
              >
                <span>{ROLLEN_ICONS[k.rolle] || '📇'}</span>
                <div className="min-w-0">
                  <p className="font-medium truncate">{k.name}</p>
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>📞 {k.telefon}</p>
                </div>
              </a>
            ))}
          </div>
        </Card>
      )}

      <div className="flex gap-3 items-center">
        <input
          type="text"
          placeholder="Kontakte suchen..."
          className="flex-1"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="text-sm"
          value={filterRolle}
          onChange={(e) => setFilterRolle(e.target.value)}
        >
          <option value="">Alle Rollen</option>
          {ROLLEN.map((r) => <option key={r}>{r}</option>)}
        </select>
      </div>

      {Object.keys(grouped).length > 0 ? (
        Object.entries(grouped).map(([rolle, kontakte]) => (
          <div key={rolle}>
            <h3 className="text-sm font-semibold mb-2 flex items-center gap-1">
              <span>{ROLLEN_ICONS[rolle]}</span> {rolle}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {kontakte.map((k) => (
                <Card key={k.id}>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm">{k.name}</p>
                        {k.favorit && <span className="text-xs">⭐</span>}
                      </div>
                      <p className="text-xs mt-1">
                        <a href={`tel:${k.telefon}`} className="hover:underline" style={{ color: 'var(--primary)' }}>
                          📞 {k.telefon}
                        </a>
                      </p>
                      {k.email && (
                        <p className="text-xs">
                          <a href={`mailto:${k.email}`} className="hover:underline" style={{ color: 'var(--primary)' }}>
                            ✉️ {k.email}
                          </a>
                        </p>
                      )}
                      {k.adresse && <p className="text-xs" style={{ color: 'var(--muted)' }}>📍 {k.adresse}</p>}
                      {k.notizen && <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>📝 {k.notizen}</p>}
                    </div>
                    <div className="flex gap-1">
                      <button
                        className="text-xs p-1 hover:opacity-70"
                        onClick={() => onChange({
                          ...data,
                          kontakte: data.kontakte.map((kk) => kk.id === k.id ? { ...kk, favorit: !kk.favorit } : kk),
                        })}
                      >
                        {k.favorit ? '⭐' : '☆'}
                      </button>
                      <button
                        className="text-xs p-1 hover:opacity-70"
                        style={{ color: 'var(--danger)' }}
                        onClick={() => onChange({ ...data, kontakte: data.kontakte.filter((kk) => kk.id !== k.id) })}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ))
      ) : (
        <EmptyState icon="👥" message={search || filterRolle ? 'Keine Kontakte gefunden' : 'Noch keine Kontakte'} />
      )}

      <AddKontaktModal open={showAdd} onClose={() => setShowAdd(false)} onAdd={(k) => {
        onChange({ ...data, kontakte: [...data.kontakte, k] });
        setShowAdd(false);
      }} />
    </div>
  );
}

function AddKontaktModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (k: Kontakt) => void }) {
  const [form, setForm] = useState<Partial<Kontakt>>({ rolle: 'Nachsuchenführer', favorit: false });
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="Kontakt hinzufügen">
      <div className="space-y-3">
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Name</span>
          <input type="text" className="w-full mt-1" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Rolle</span>
          <select className="w-full mt-1" value={form.rolle} onChange={(e) => setForm({ ...form, rolle: e.target.value as Kontakt['rolle'] })}>
            {ROLLEN.map((r) => <option key={r}>{r}</option>)}
          </select></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Telefon</span>
          <input type="text" className="w-full mt-1" value={form.telefon || ''} onChange={(e) => setForm({ ...form, telefon: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>E-Mail</span>
          <input type="text" className="w-full mt-1" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Adresse</span>
          <input type="text" className="w-full mt-1" value={form.adresse || ''} onChange={(e) => setForm({ ...form, adresse: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Notizen</span>
          <textarea className="w-full mt-1" rows={2} value={form.notizen || ''} onChange={(e) => setForm({ ...form, notizen: e.target.value })} /></label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.favorit} onChange={(e) => setForm({ ...form, favorit: e.target.checked })} /> Als Favorit markieren
        </label>
        <Button onClick={() => {
          if (form.name && form.telefon) onAdd({ id: generateId(), ...form } as Kontakt);
        }}>Speichern</Button>
      </div>
    </Modal>
  );
}
