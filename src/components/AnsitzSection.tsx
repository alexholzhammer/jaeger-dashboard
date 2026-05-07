'use client';

import React, { useState } from 'react';
import { DashboardData, AnsitzEintrag, Sichtung } from '@/lib/types';
import { generateId, formatDate, getMondphase, WINDRICHTUNGEN, WILDARTEN } from '@/lib/store';
import { Card, Badge, Button, SectionHeader, Modal, EmptyState } from './UI';

interface Props {
  data: DashboardData;
  onChange: (data: DashboardData) => void;
}

export default function AnsitzSection({ data, onChange }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [selectedAnsitz, setSelectedAnsitz] = useState<AnsitzEintrag | null>(null);
  const [filterHochsitz, setFilterHochsitz] = useState('');

  const filtered = data.ansitze
    .filter((a) => !filterHochsitz || a.hochsitzId === filterHochsitz)
    .sort((a, b) => b.datum.localeCompare(a.datum));

  const hochsitzStats = data.hochsitze.map((h) => {
    const ansitze = data.ansitze.filter((a) => a.hochsitzId === h.id);
    const totalSichtungen = ansitze.reduce((s, a) => s + a.sichtungen.reduce((ss, si) => ss + si.anzahl, 0), 0);
    return { ...h, ansitzCount: ansitze.length, sichtungen: totalSichtungen };
  }).sort((a, b) => b.sichtungen - a.sichtungen);

  return (
    <div className="fade-in space-y-6">
      <SectionHeader
        title="Ansitz-Buch"
        subtitle={`${data.ansitze.length} Ansitze protokolliert`}
        action={<Button onClick={() => setShowAdd(true)}>+ Ansitz eintragen</Button>}
      />

      {/* Quick stats by Hochsitz */}
      {hochsitzStats.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {hochsitzStats.slice(0, 4).map((h) => (
            <Card key={h.id} hover className="!p-3">
              <button className="w-full text-left" onClick={() => setFilterHochsitz(filterHochsitz === h.id ? '' : h.id)}>
                <p className="text-sm font-medium truncate">{h.name}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                  {h.ansitzCount} Ansitze · {h.sichtungen} Sichtungen
                </p>
              </button>
            </Card>
          ))}
        </div>
      )}

      {filterHochsitz && (
        <div className="flex items-center gap-2">
          <Badge variant="accent">
            Filter: {data.hochsitze.find((h) => h.id === filterHochsitz)?.name}
          </Badge>
          <button className="text-xs" style={{ color: 'var(--primary)' }} onClick={() => setFilterHochsitz('')}>
            Filter zurücksetzen
          </button>
        </div>
      )}

      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((ansitz) => (
            <Card key={ansitz.id} hover>
              <button className="w-full text-left" onClick={() => setSelectedAnsitz(selectedAnsitz?.id === ansitz.id ? null : ansitz)}>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">{ansitz.hochsitzName}</span>
                      <Badge>{formatDate(ansitz.datum)}</Badge>
                    </div>
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>
                      {ansitz.zeitVon}–{ansitz.zeitBis} · {ansitz.wetter} · Wind: {ansitz.windrichtung}
                      {ansitz.temperatur !== undefined && ` · ${ansitz.temperatur}°C`}
                      {' · '}{ansitz.mondphase}
                    </p>
                  </div>
                  <div className="flex gap-2 items-center">
                    {ansitz.sichtungen.length > 0 && (
                      <Badge variant="success">{ansitz.sichtungen.reduce((s, si) => s + si.anzahl, 0)} Stk. gesehen</Badge>
                    )}
                    {ansitz.erlegt.length > 0 && (
                      <Badge variant="danger">{ansitz.erlegt.length} erlegt</Badge>
                    )}
                  </div>
                </div>

                {selectedAnsitz?.id === ansitz.id && (
                  <div className="mt-3 pt-3 border-t space-y-2" style={{ borderColor: 'var(--card-border)' }}>
                    {ansitz.sichtungen.length > 0 && (
                      <div>
                        <p className="text-xs font-medium mb-1">Sichtungen:</p>
                        <div className="flex flex-wrap gap-1">
                          {ansitz.sichtungen.map((s, i) => (
                            <Badge key={i} variant="default">
                              {s.anzahl}× {s.wildart} {s.geschlecht && `(${s.geschlecht})`}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    {ansitz.notizen && (
                      <p className="text-xs" style={{ color: 'var(--muted)' }}>📝 {ansitz.notizen}</p>
                    )}
                    <button
                      className="text-xs mt-2 hover:opacity-70"
                      style={{ color: 'var(--danger)' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onChange({ ...data, ansitze: data.ansitze.filter((a) => a.id !== ansitz.id) });
                        setSelectedAnsitz(null);
                      }}
                    >
                      Eintrag löschen
                    </button>
                  </div>
                )}
              </button>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="🌲"
          message={filterHochsitz ? 'Keine Ansitze für diesen Hochsitz' : 'Noch keine Ansitze protokolliert'}
          action={<Button onClick={() => setShowAdd(true)}>Ersten Ansitz eintragen</Button>}
        />
      )}

      <AddAnsitzModal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        hochsitze={data.hochsitze}
        onAdd={(a) => {
          onChange({ ...data, ansitze: [...data.ansitze, a] });
          setShowAdd(false);
        }}
      />
    </div>
  );
}

function AddAnsitzModal({ open, onClose, hochsitze, onAdd }: {
  open: boolean; onClose: () => void;
  hochsitze: DashboardData['hochsitze'];
  onAdd: (a: AnsitzEintrag) => void;
}) {
  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    datum: today,
    hochsitzId: '',
    zeitVon: '17:00',
    zeitBis: '21:00',
    wetter: 'klar',
    windrichtung: 'SW',
    windstaerke: 'leicht',
    temperatur: 15,
    notizen: '',
  });
  const [sichtungen, setSichtungen] = useState<Sichtung[]>([]);
  const [newSichtung, setNewSichtung] = useState<Sichtung>({ wildart: 'Rehwild', anzahl: 1 });

  const mondphase = getMondphase(new Date(form.datum || today));
  const selectedHochsitz = hochsitze.find((h) => h.id === form.hochsitzId);

  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="Ansitz eintragen">
      <div className="space-y-3 max-h-[65vh] overflow-y-auto">
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Hochsitz</span>
          <select className="w-full mt-1" value={form.hochsitzId} onChange={(e) => setForm({ ...form, hochsitzId: e.target.value })}>
            <option value="">Wählen...</option>
            {hochsitze.map((h) => <option key={h.id} value={h.id}>{h.name} ({h.typ})</option>)}
          </select></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Datum</span>
          <input type="date" className="w-full mt-1" value={form.datum} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Zeit von</span>
            <input type="time" className="w-full mt-1" value={form.zeitVon} onChange={(e) => setForm({ ...form, zeitVon: e.target.value })} /></label>
          <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Zeit bis</span>
            <input type="time" className="w-full mt-1" value={form.zeitBis} onChange={(e) => setForm({ ...form, zeitBis: e.target.value })} /></label>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Wetter</span>
            <select className="w-full mt-1" value={form.wetter} onChange={(e) => setForm({ ...form, wetter: e.target.value })}>
              <option>klar</option><option>bewölkt</option><option>bedeckt</option>
              <option>Regen</option><option>Nieselregen</option><option>Schnee</option><option>Nebel</option>
            </select></label>
          <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Wind</span>
            <select className="w-full mt-1" value={form.windrichtung} onChange={(e) => setForm({ ...form, windrichtung: e.target.value })}>
              {WINDRICHTUNGEN.map((w) => <option key={w}>{w}</option>)}
            </select></label>
          <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Temp. (°C)</span>
            <input type="number" className="w-full mt-1" value={form.temperatur} onChange={(e) => setForm({ ...form, temperatur: parseInt(e.target.value) })} /></label>
        </div>
        <div className="text-xs p-2 rounded" style={{ background: 'var(--accent-bg)', color: 'var(--accent)' }}>
          {mondphase}
        </div>

        <div className="border-t pt-3" style={{ borderColor: 'var(--card-border)' }}>
          <p className="text-xs font-medium mb-2">Sichtungen</p>
          {sichtungen.map((s, i) => (
            <div key={i} className="flex items-center gap-2 text-sm mb-1">
              <Badge>{s.anzahl}× {s.wildart}</Badge>
              <button className="text-xs" style={{ color: 'var(--danger)' }} onClick={() => setSichtungen(sichtungen.filter((_, j) => j !== i))}>✕</button>
            </div>
          ))}
          <div className="flex gap-2 items-end mt-2">
            <select className="flex-1 text-sm" value={newSichtung.wildart} onChange={(e) => setNewSichtung({ ...newSichtung, wildart: e.target.value })}>
              {WILDARTEN.map((w) => <option key={w}>{w}</option>)}
            </select>
            <input type="number" min={1} className="w-16 text-sm" value={newSichtung.anzahl} onChange={(e) => setNewSichtung({ ...newSichtung, anzahl: parseInt(e.target.value) || 1 })} />
            <Button size="sm" variant="secondary" onClick={() => {
              setSichtungen([...sichtungen, newSichtung]);
              setNewSichtung({ wildart: 'Rehwild', anzahl: 1 });
            }}>+</Button>
          </div>
        </div>

        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Notizen</span>
          <textarea className="w-full mt-1" rows={2} value={form.notizen} onChange={(e) => setForm({ ...form, notizen: e.target.value })} /></label>

        <Button onClick={() => {
          if (form.hochsitzId) {
            onAdd({
              id: generateId(),
              datum: form.datum,
              hochsitzId: form.hochsitzId,
              hochsitzName: selectedHochsitz?.name || '',
              zeitVon: form.zeitVon,
              zeitBis: form.zeitBis,
              wetter: form.wetter,
              windrichtung: form.windrichtung,
              windstaerke: form.windstaerke,
              mondphase,
              temperatur: form.temperatur,
              sichtungen,
              erlegt: [],
              notizen: form.notizen,
            });
          }
        }}>Ansitz speichern</Button>
      </div>
    </Modal>
  );
}
