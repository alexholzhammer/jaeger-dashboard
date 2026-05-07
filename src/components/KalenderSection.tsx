'use client';

import React, { useState } from 'react';
import { DashboardData, KalenderEintrag } from '@/lib/types';
import { generateId, formatDate, BUNDESLAENDER, getDefaultSchonzeiten } from '@/lib/store';
import { Card, Badge, Button, SectionHeader, Modal, DataTable, EmptyState } from './UI';

interface Props {
  data: DashboardData;
  onChange: (data: DashboardData) => void;
}

const TERMIN_TYPEN: KalenderEintrag['typ'][] = ['Drückjagd', 'Hegeschau', 'Schießstand', 'Jagdhornblasen', 'Versammlung', 'Sonstiges'];

export default function KalenderSection({ data, onChange }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [tab, setTab] = useState<'termine' | 'schonzeiten'>('termine');

  const now = new Date().toISOString().split('T')[0];
  const upcoming = data.kalender
    .filter((k) => k.datum >= now)
    .sort((a, b) => a.datum.localeCompare(b.datum));
  const past = data.kalender
    .filter((k) => k.datum < now)
    .sort((a, b) => b.datum.localeCompare(a.datum));

  const typIcons: Record<string, string> = {
    Drückjagd: '🎯', Hegeschau: '🦌', Schießstand: '🎯', Jagdhornblasen: '🎺', Versammlung: '🤝', Sonstiges: '📅',
  };

  return (
    <div className="fade-in space-y-6">
      <SectionHeader
        title="Kalender"
        subtitle={`${data.bundesland} · Jagdjahr ${data.jagdjahr}`}
        action={
          <div className="flex gap-2 items-center">
            <select
              className="text-sm"
              value={data.bundesland}
              onChange={(e) => onChange({
                ...data,
                bundesland: e.target.value,
                schonzeiten: getDefaultSchonzeiten(e.target.value),
              })}
            >
              {BUNDESLAENDER.map((b) => <option key={b}>{b}</option>)}
            </select>
            <Button size="sm" onClick={() => setShowAdd(true)}>+ Termin</Button>
          </div>
        }
      />

      <div className="flex gap-1 p-1 rounded-lg" style={{ background: 'var(--muted-bg)' }}>
        <button className={`flex-1 py-1.5 px-3 rounded-md text-sm font-medium transition-colors ${tab === 'termine' ? 'bg-white shadow-sm' : ''}`} onClick={() => setTab('termine')}>
          Termine ({data.kalender.length})
        </button>
        <button className={`flex-1 py-1.5 px-3 rounded-md text-sm font-medium transition-colors ${tab === 'schonzeiten' ? 'bg-white shadow-sm' : ''}`} onClick={() => setTab('schonzeiten')}>
          Schonzeiten ({data.schonzeiten.length})
        </button>
      </div>

      {tab === 'termine' && (
        <>
          {upcoming.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--primary)' }}>Kommende Termine</h3>
              <div className="space-y-2">
                {upcoming.map((k) => (
                  <Card key={k.id} className="!p-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{typIcons[k.typ]}</span>
                        <div>
                          <p className="font-medium text-sm">{k.titel}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Badge>{formatDate(k.datum)}</Badge>
                            <Badge variant="accent">{k.typ}</Badge>
                          </div>
                          {k.ort && <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>📍 {k.ort}</p>}
                        </div>
                      </div>
                      <button className="text-xs hover:opacity-70" style={{ color: 'var(--danger)' }}
                        onClick={() => onChange({ ...data, kalender: data.kalender.filter((kk) => kk.id !== k.id) })}>✕</button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {past.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--muted)' }}>Vergangene Termine</h3>
              <div className="space-y-2">
                {past.slice(0, 10).map((k) => (
                  <Card key={k.id} className="!p-3 opacity-60">
                    <div className="flex items-center gap-2">
                      <span>{typIcons[k.typ]}</span>
                      <div>
                        <p className="text-sm">{k.titel}</p>
                        <Badge>{formatDate(k.datum)}</Badge>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {data.kalender.length === 0 && (
            <EmptyState icon="📅" message="Keine Termine eingetragen" action={
              <Button onClick={() => setShowAdd(true)}>Ersten Termin anlegen</Button>
            } />
          )}
        </>
      )}

      {tab === 'schonzeiten' && (
        <Card>
          <h3 className="font-semibold text-sm mb-3">Schonzeiten in {data.bundesland}</h3>
          {data.schonzeiten.length > 0 ? (
            <DataTable
              headers={['Wildart', 'Schonzeit von', 'Schonzeit bis', 'Hinweis']}
              rows={data.schonzeiten.map((s) => [
                <span key="w" className="font-medium">{s.wildart}</span>,
                s.von === 'ganzjährig' ? <Badge key="v" variant="success">Ganzjährig bejagbar</Badge> : s.von,
                s.bis === 'ganzjährig' ? '' : s.bis,
                s.notizen || '–',
              ])}
            />
          ) : (
            <EmptyState icon="📋" message="Keine Schonzeiten hinterlegt" />
          )}
        </Card>
      )}

      <AddTerminModal open={showAdd} onClose={() => setShowAdd(false)} onAdd={(k) => {
        onChange({ ...data, kalender: [...data.kalender, k] });
        setShowAdd(false);
      }} />
    </div>
  );
}

function AddTerminModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (k: KalenderEintrag) => void }) {
  const [form, setForm] = useState<Partial<KalenderEintrag>>({
    titel: '', datum: '', typ: 'Drückjagd', ort: '',
  });
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="Termin hinzufügen">
      <div className="space-y-3">
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Titel</span>
          <input type="text" className="w-full mt-1" value={form.titel} onChange={(e) => setForm({ ...form, titel: e.target.value })} placeholder="z.B. Drückjagd Revier Süd" /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Datum</span>
          <input type="date" className="w-full mt-1" value={form.datum} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Typ</span>
          <select className="w-full mt-1" value={form.typ} onChange={(e) => setForm({ ...form, typ: e.target.value as KalenderEintrag['typ'] })}>
            {TERMIN_TYPEN.map((t) => <option key={t}>{t}</option>)}
          </select></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Ort</span>
          <input type="text" className="w-full mt-1" value={form.ort || ''} onChange={(e) => setForm({ ...form, ort: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Notizen</span>
          <textarea className="w-full mt-1" rows={2} value={form.notizen || ''} onChange={(e) => setForm({ ...form, notizen: e.target.value })} /></label>
        <Button onClick={() => {
          if (form.titel && form.datum) onAdd({ id: generateId(), ...form } as KalenderEintrag);
        }}>Speichern</Button>
      </div>
    </Modal>
  );
}
