'use client';

import React, { useState } from 'react';
import { DashboardData, Hochsitz } from '@/lib/types';
import { generateId, formatDate } from '@/lib/store';
import { Card, Badge, Button, SectionHeader, Modal, EmptyState } from './UI';

interface Props {
  data: DashboardData;
  onChange: (data: DashboardData) => void;
}

const HOCHSITZ_TYPEN = ['Hochsitz', 'Kanzel', 'Drückjagdbock', 'Leiter', 'Salzlecke', 'Kirrung', 'Suhle'] as const;
const HOCHSITZ_ICONS: Record<string, string> = {
  Hochsitz: '🏗️', Kanzel: '🪵', Drückjagdbock: '🎯', Leiter: '🪜',
  Salzlecke: '🧂', Kirrung: '🌽', Suhle: '💧',
};

export default function RevierSection({ data, onChange }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [editPacht, setEditPacht] = useState(false);
  const [selectedHochsitz, setSelectedHochsitz] = useState<Hochsitz | null>(null);

  function updatePacht(field: string, value: string | number | string[]) {
    onChange({ ...data, pacht: { ...data.pacht, [field]: value } });
  }

  function deleteHochsitz(id: string) {
    onChange({ ...data, hochsitze: data.hochsitze.filter((h) => h.id !== id) });
    if (selectedHochsitz?.id === id) setSelectedHochsitz(null);
  }

  function updateHochsitz(id: string, updates: Partial<Hochsitz>) {
    onChange({
      ...data,
      hochsitze: data.hochsitze.map((h) => (h.id === id ? { ...h, ...updates } : h)),
    });
    if (selectedHochsitz?.id === id) setSelectedHochsitz({ ...selectedHochsitz, ...updates });
  }

  return (
    <div className="fade-in space-y-6">
      <SectionHeader
        title="Revier"
        subtitle={data.pacht.revierName || 'Revierdaten eintragen'}
        action={<Button size="sm" onClick={() => setShowAdd(true)}>+ Einrichtung</Button>}
      />

      {/* Pacht Details */}
      <Card>
        <div className="flex items-start justify-between mb-3">
          <h3 className="font-semibold">Pachtdetails</h3>
          <Button size="sm" variant="ghost" onClick={() => setEditPacht(!editPacht)}>
            {editPacht ? 'Fertig' : 'Bearbeiten'}
          </Button>
        </div>
        {editPacht ? (
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs" style={{ color: 'var(--muted)' }}>Reviername</span>
              <input type="text" className="w-full mt-1" value={data.pacht.revierName} onChange={(e) => updatePacht('revierName', e.target.value)} />
            </label>
            <label className="block">
              <span className="text-xs" style={{ color: 'var(--muted)' }}>Fläche (ha)</span>
              <input type="number" className="w-full mt-1" value={data.pacht.flaeche} onChange={(e) => updatePacht('flaeche', parseFloat(e.target.value) || 0)} />
            </label>
            <label className="block">
              <span className="text-xs" style={{ color: 'var(--muted)' }}>Pachtbeginn</span>
              <input type="date" className="w-full mt-1" value={data.pacht.pachtbeginn} onChange={(e) => updatePacht('pachtbeginn', e.target.value)} />
            </label>
            <label className="block">
              <span className="text-xs" style={{ color: 'var(--muted)' }}>Pachtende</span>
              <input type="date" className="w-full mt-1" value={data.pacht.pachtende} onChange={(e) => updatePacht('pachtende', e.target.value)} />
            </label>
            <label className="block">
              <span className="text-xs" style={{ color: 'var(--muted)' }}>Jahreskosten (€)</span>
              <input type="number" className="w-full mt-1" value={data.pacht.jahreskosten} onChange={(e) => updatePacht('jahreskosten', parseFloat(e.target.value) || 0)} />
            </label>
            <label className="block">
              <span className="text-xs" style={{ color: 'var(--muted)' }}>Jagdgenossenschaft Kontakt</span>
              <input type="text" className="w-full mt-1" value={data.pacht.jagdgenossenschaftKontakt} onChange={(e) => updatePacht('jagdgenossenschaftKontakt', e.target.value)} />
            </label>
            <label className="block col-span-2">
              <span className="text-xs" style={{ color: 'var(--muted)' }}>Mitpächter (kommagetrennt)</span>
              <input type="text" className="w-full mt-1" value={data.pacht.mitpaechter.join(', ')} onChange={(e) => updatePacht('mitpaechter', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} />
            </label>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div><span className="text-xs block" style={{ color: 'var(--muted)' }}>Revier</span><span className="font-medium">{data.pacht.revierName || '–'}</span></div>
            <div><span className="text-xs block" style={{ color: 'var(--muted)' }}>Fläche</span><span className="font-medium">{data.pacht.flaeche ? `${data.pacht.flaeche} ha` : '–'}</span></div>
            <div><span className="text-xs block" style={{ color: 'var(--muted)' }}>Pachtende</span><span className="font-medium">{formatDate(data.pacht.pachtende)}</span></div>
            <div><span className="text-xs block" style={{ color: 'var(--muted)' }}>Jahreskosten</span><span className="font-medium">{data.pacht.jahreskosten ? `${data.pacht.jahreskosten.toLocaleString('de-DE')} €` : '–'}</span></div>
            {data.pacht.mitpaechter.length > 0 && (
              <div className="col-span-2">
                <span className="text-xs block" style={{ color: 'var(--muted)' }}>Mitpächter</span>
                <div className="flex gap-1 flex-wrap mt-1">
                  {data.pacht.mitpaechter.map((m, i) => <Badge key={i}>{m}</Badge>)}
                </div>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Revier Map Placeholder + Hochsitz List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <h3 className="font-semibold mb-3">Revierkarte</h3>
          <div
            className="rounded-lg flex items-center justify-center relative overflow-hidden"
            style={{ background: 'var(--primary-bg)', height: '400px' }}
          >
            <div className="absolute inset-0 opacity-10" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%232d5016' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }} />
            {data.hochsitze.length > 0 ? (
              <div className="relative w-full h-full p-4">
                {data.hochsitze.map((h) => {
                  const x = ((h.lng + 180) % 360) / 360;
                  const y = ((90 - h.lat) % 180) / 180;
                  return (
                    <button
                      key={h.id}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 text-2xl hover:scale-125 transition-transform cursor-pointer"
                      style={{
                        left: `${10 + (x * 80)}%`,
                        top: `${10 + (y * 80)}%`,
                      }}
                      title={`${h.name} (${h.typ})`}
                      onClick={() => setSelectedHochsitz(h)}
                    >
                      {HOCHSITZ_ICONS[h.typ] || '📍'}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-center z-10">
                <p className="text-4xl mb-2">🗺️</p>
                <p className="text-sm font-medium" style={{ color: 'var(--primary)' }}>
                  Einrichtungen hinzufügen, um sie auf der Karte zu sehen
                </p>
              </div>
            )}
          </div>
        </Card>

        <div className="space-y-3">
          <h3 className="font-semibold text-sm">Einrichtungen ({data.hochsitze.length})</h3>
          {data.hochsitze.length > 0 ? (
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {data.hochsitze.map((h) => (
                <Card
                  key={h.id}
                  hover
                  className={`!p-3 ${selectedHochsitz?.id === h.id ? 'ring-2' : ''}`}
                >
                  <button className="w-full text-left" onClick={() => setSelectedHochsitz(h)}>
                    <div className="flex items-center gap-2">
                      <span>{HOCHSITZ_ICONS[h.typ] || '📍'}</span>
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">{h.name}</p>
                        <p className="text-xs" style={{ color: 'var(--muted)' }}>{h.typ}</p>
                      </div>
                    </div>
                    {h.zuletztBesetzt && (
                      <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                        Zuletzt besetzt: {formatDate(h.zuletztBesetzt)}
                      </p>
                    )}
                  </button>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState icon="🏗️" message="Keine Einrichtungen" />
          )}
        </div>
      </div>

      {/* Detail view for selected Hochsitz */}
      {selectedHochsitz && (
        <Card>
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{HOCHSITZ_ICONS[selectedHochsitz.typ]}</span>
              <div>
                <h3 className="font-semibold">{selectedHochsitz.name}</h3>
                <Badge>{selectedHochsitz.typ}</Badge>
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="danger" onClick={() => deleteHochsitz(selectedHochsitz.id)}>Löschen</Button>
              <Button size="sm" variant="ghost" onClick={() => setSelectedHochsitz(null)}>Schließen</Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <label className="block">
              <span className="text-xs" style={{ color: 'var(--muted)' }}>Letzte Inspektion</span>
              <input type="date" className="w-full mt-1" value={selectedHochsitz.letzteInspektion || ''} onChange={(e) => updateHochsitz(selectedHochsitz.id, { letzteInspektion: e.target.value })} />
            </label>
            <label className="block">
              <span className="text-xs" style={{ color: 'var(--muted)' }}>Zuletzt besetzt</span>
              <input type="date" className="w-full mt-1" value={selectedHochsitz.zuletztBesetzt || ''} onChange={(e) => updateHochsitz(selectedHochsitz.id, { zuletztBesetzt: e.target.value })} />
            </label>
            <label className="block col-span-2">
              <span className="text-xs" style={{ color: 'var(--muted)' }}>Reparaturbedarf</span>
              <textarea className="w-full mt-1" rows={2} value={selectedHochsitz.reparaturBedarf || ''} onChange={(e) => updateHochsitz(selectedHochsitz.id, { reparaturBedarf: e.target.value })} />
            </label>
            <label className="block col-span-2">
              <span className="text-xs" style={{ color: 'var(--muted)' }}>Notizen</span>
              <textarea className="w-full mt-1" rows={2} value={selectedHochsitz.notizen || ''} onChange={(e) => updateHochsitz(selectedHochsitz.id, { notizen: e.target.value })} />
            </label>
          </div>
          <div className="mt-3 text-xs" style={{ color: 'var(--muted)' }}>
            Position: {selectedHochsitz.lat.toFixed(5)}, {selectedHochsitz.lng.toFixed(5)}
          </div>
        </Card>
      )}

      <AddHochsitzModal open={showAdd} onClose={() => setShowAdd(false)} onAdd={(h) => {
        onChange({ ...data, hochsitze: [...data.hochsitze, h] });
        setShowAdd(false);
      }} />
    </div>
  );
}

function AddHochsitzModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (h: Hochsitz) => void }) {
  const [form, setForm] = useState({
    name: '', typ: 'Hochsitz' as Hochsitz['typ'], lat: 48.1, lng: 11.5, notizen: '',
  });
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="Einrichtung hinzufügen">
      <div className="space-y-3">
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Name</span>
          <input type="text" className="w-full mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="z.B. Hochsitz Eicheneck" /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Typ</span>
          <select className="w-full mt-1" value={form.typ} onChange={(e) => setForm({ ...form, typ: e.target.value as Hochsitz['typ'] })}>
            {HOCHSITZ_TYPEN.map((t) => <option key={t}>{t}</option>)}
          </select></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Breitengrad</span>
            <input type="number" step="0.00001" className="w-full mt-1" value={form.lat} onChange={(e) => setForm({ ...form, lat: parseFloat(e.target.value) || 0 })} /></label>
          <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Längengrad</span>
            <input type="number" step="0.00001" className="w-full mt-1" value={form.lng} onChange={(e) => setForm({ ...form, lng: parseFloat(e.target.value) || 0 })} /></label>
        </div>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Notizen</span>
          <textarea className="w-full mt-1" rows={2} value={form.notizen} onChange={(e) => setForm({ ...form, notizen: e.target.value })} /></label>
        <Button onClick={() => {
          if (form.name) onAdd({ id: generateId(), ...form });
        }}>Speichern</Button>
      </div>
    </Modal>
  );
}
