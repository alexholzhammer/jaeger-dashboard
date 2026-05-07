'use client';

import React, { useState } from 'react';
import { DashboardData, Hund, HundePruefung, Impfung, Nachsuche, GewichtEintrag } from '@/lib/types';
import { generateId, formatDate, daysUntil } from '@/lib/store';
import { Card, Badge, Button, SectionHeader, Modal, DataTable, EmptyState } from './UI';

interface Props {
  data: DashboardData;
  onChange: (data: DashboardData) => void;
}

const PRUEFUNGEN = ['Brauchbarkeitsprüfung (BP)', 'VGP', 'Stöberprüfung', 'Schweißprüfung', 'Wasserprüfung', 'Bauprüfung', 'Verbandsjugendprüfung (VJP)', 'Herbstzuchtprüfung (HZP)', 'Sonstige'];

export default function HundSection({ data, onChange }: Props) {
  const [showAddHund, setShowAddHund] = useState(false);
  const [selectedHund, setSelectedHund] = useState<string | null>(data.hunde[0]?.id || null);
  const [tab, setTab] = useState<'overview' | 'pruefungen' | 'nachsuchen' | 'gesundheit'>('overview');
  const [showAddPruefung, setShowAddPruefung] = useState(false);
  const [showAddNachsuche, setShowAddNachsuche] = useState(false);
  const [showAddImpfung, setShowAddImpfung] = useState(false);

  const hund = data.hunde.find((h) => h.id === selectedHund);

  function updateHund(id: string, updates: Partial<Hund>) {
    onChange({ ...data, hunde: data.hunde.map((h) => h.id === id ? { ...h, ...updates } : h) });
  }

  const upcomingImpfungen = data.hunde.flatMap((h) =>
    h.impfungen.filter((i) => daysUntil(i.naechsteImpfung) <= 30 && daysUntil(i.naechsteImpfung) > 0)
      .map((i) => ({ ...i, hundName: h.name }))
  );

  return (
    <div className="fade-in space-y-6">
      <SectionHeader
        title="Jagdhund"
        subtitle={data.hunde.length > 0 ? `${data.hunde.length} Hund(e) registriert` : 'Jagdhundeführer-Bereich'}
        action={<Button size="sm" onClick={() => setShowAddHund(true)}>+ Hund</Button>}
      />

      {upcomingImpfungen.length > 0 && (
        <Card className="!p-3" style={{ background: 'var(--warning-bg)' } as React.CSSProperties}>
          <p className="text-sm font-medium" style={{ color: 'var(--warning)' }}>
            🐕 Impftermine: {upcomingImpfungen.map((i) => `${i.hundName} – ${i.name} (${formatDate(i.naechsteImpfung)})`).join('; ')}
          </p>
        </Card>
      )}

      {data.hunde.length > 0 ? (
        <>
          {data.hunde.length > 1 && (
            <div className="flex gap-2">
              {data.hunde.map((h) => (
                <button
                  key={h.id}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${selectedHund === h.id ? 'text-white' : ''}`}
                  style={{
                    background: selectedHund === h.id ? 'var(--primary)' : 'var(--muted-bg)',
                    color: selectedHund === h.id ? 'white' : undefined,
                  }}
                  onClick={() => setSelectedHund(h.id)}
                >
                  🐕 {h.name}
                </button>
              ))}
            </div>
          )}

          {hund && (
            <>
              <Card>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-bold">{hund.name}</h3>
                    <p className="text-sm" style={{ color: 'var(--muted)' }}>
                      {hund.rasse} · geb. {formatDate(hund.geburtsdatum)}
                      {hund.chipNummer && ` · Chip: ${hund.chipNummer}`}
                    </p>
                  </div>
                  <button className="text-xs hover:opacity-70" style={{ color: 'var(--danger)' }}
                    onClick={() => {
                      onChange({ ...data, hunde: data.hunde.filter((h) => h.id !== hund.id) });
                      setSelectedHund(data.hunde[0]?.id || null);
                    }}>Löschen</button>
                </div>
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div className="text-center p-2 rounded" style={{ background: 'var(--primary-bg)' }}>
                    <p className="text-lg font-bold" style={{ color: 'var(--primary)' }}>{hund.pruefungen.length}</p>
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>Prüfungen</p>
                  </div>
                  <div className="text-center p-2 rounded" style={{ background: 'var(--accent-bg)' }}>
                    <p className="text-lg font-bold" style={{ color: 'var(--accent)' }}>{hund.nachsuchen.length}</p>
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>Nachsuchen</p>
                  </div>
                  <div className="text-center p-2 rounded" style={{ background: 'var(--success-bg)' }}>
                    <p className="text-lg font-bold" style={{ color: 'var(--success)' }}>
                      {hund.nachsuchen.filter((n) => n.erfolgreich).length}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>Erfolgreich</p>
                  </div>
                </div>
              </Card>

              <div className="flex gap-1 p-1 rounded-lg" style={{ background: 'var(--muted-bg)' }}>
                {(['overview', 'pruefungen', 'nachsuchen', 'gesundheit'] as const).map((t) => (
                  <button key={t} className={`flex-1 py-1.5 px-3 rounded-md text-sm font-medium transition-colors ${tab === t ? 'bg-white shadow-sm' : ''}`} onClick={() => setTab(t)}>
                    {t === 'overview' ? 'Training' : t === 'pruefungen' ? 'Prüfungen' : t === 'nachsuchen' ? 'Nachsuchen' : 'Gesundheit'}
                  </button>
                ))}
              </div>

              {tab === 'pruefungen' && (
                <>
                  <div className="flex justify-end">
                    <Button size="sm" onClick={() => setShowAddPruefung(true)}>+ Prüfung</Button>
                  </div>
                  {hund.pruefungen.length > 0 ? (
                    <DataTable
                      headers={['Prüfung', 'Datum', 'Ergebnis', 'Ort', '']}
                      rows={hund.pruefungen.map((p, i) => [
                        p.art,
                        formatDate(p.datum),
                        <Badge key="e" variant={p.ergebnis.toLowerCase().includes('bestanden') ? 'success' : 'default'}>{p.ergebnis}</Badge>,
                        p.ort,
                        <button key="d" className="text-xs" style={{ color: 'var(--danger)' }} onClick={() => {
                          updateHund(hund.id, { pruefungen: hund.pruefungen.filter((_, j) => j !== i) });
                        }}>✕</button>,
                      ])}
                    />
                  ) : (
                    <EmptyState icon="📋" message="Keine Prüfungen eingetragen" />
                  )}
                </>
              )}

              {tab === 'nachsuchen' && (
                <>
                  <div className="flex justify-end">
                    <Button size="sm" onClick={() => setShowAddNachsuche(true)}>+ Nachsuche</Button>
                  </div>
                  {hund.nachsuchen.length > 0 ? (
                    <div className="space-y-2">
                      {hund.nachsuchen.sort((a, b) => b.datum.localeCompare(a.datum)).map((n) => (
                        <Card key={n.id} className="!p-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="flex items-center gap-2">
                                <Badge variant={n.erfolgreich ? 'success' : 'danger'}>
                                  {n.erfolgreich ? 'Erfolgreich' : 'Ohne Erfolg'}
                                </Badge>
                                <span className="text-sm font-medium">{formatDate(n.datum)}</span>
                              </div>
                              <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                                {n.wildart} · {n.ort} · {n.dauer} Min.
                                {n.fuerAndere && ` · Für: ${n.auftraggeber}`}
                              </p>
                            </div>
                            <button className="text-xs" style={{ color: 'var(--danger)' }} onClick={() => {
                              updateHund(hund.id, { nachsuchen: hund.nachsuchen.filter((nn) => nn.id !== n.id) });
                            }}>✕</button>
                          </div>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <EmptyState icon="🐕" message="Keine Nachsuchen eingetragen" />
                  )}
                </>
              )}

              {tab === 'gesundheit' && (
                <>
                  <div className="flex justify-end">
                    <Button size="sm" onClick={() => setShowAddImpfung(true)}>+ Impfung</Button>
                  </div>
                  <Card>
                    <h4 className="font-semibold text-sm mb-2">Impfungen</h4>
                    {hund.impfungen.length > 0 ? (
                      <DataTable
                        headers={['Impfung', 'Datum', 'Nächste', 'Tierarzt', '']}
                        rows={hund.impfungen.map((i, idx) => {
                          const days = daysUntil(i.naechsteImpfung);
                          return [
                            i.name,
                            formatDate(i.datum),
                            <span key="n">
                              {formatDate(i.naechsteImpfung)}
                              {days <= 14 && days > 0 && <Badge variant="warning"> {days}d</Badge>}
                            </span>,
                            i.tierarzt,
                            <button key="d" className="text-xs" style={{ color: 'var(--danger)' }} onClick={() => {
                              updateHund(hund.id, { impfungen: hund.impfungen.filter((_, j) => j !== idx) });
                            }}>✕</button>,
                          ];
                        })}
                      />
                    ) : (
                      <EmptyState icon="💉" message="Keine Impfungen eingetragen" />
                    )}
                  </Card>
                  <Card>
                    <h4 className="font-semibold text-sm mb-2">Gewichtsverlauf</h4>
                    {hund.gewichtLog.length > 0 ? (
                      <div className="space-y-1">
                        {hund.gewichtLog.sort((a, b) => b.datum.localeCompare(a.datum)).map((g, i) => (
                          <div key={i} className="flex justify-between text-sm py-1 border-b last:border-0" style={{ borderColor: 'var(--card-border)' }}>
                            <span>{formatDate(g.datum)}</span>
                            <span className="font-medium">{g.gewicht} kg</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm" style={{ color: 'var(--muted)' }}>Keine Gewichtseinträge</p>
                    )}
                    <div className="flex gap-2 mt-3 items-end">
                      <input type="number" step="0.1" placeholder="kg" className="w-24" id="gewicht-input" />
                      <Button size="sm" variant="secondary" onClick={() => {
                        const input = document.getElementById('gewicht-input') as HTMLInputElement;
                        const val = parseFloat(input.value);
                        if (val > 0) {
                          updateHund(hund.id, {
                            gewichtLog: [...hund.gewichtLog, { datum: new Date().toISOString().split('T')[0], gewicht: val }],
                          });
                          input.value = '';
                        }
                      }}>+ Gewicht</Button>
                    </div>
                  </Card>
                </>
              )}

              {tab === 'overview' && (
                <Card>
                  <h4 className="font-semibold text-sm mb-2">Trainingsnotizen</h4>
                  <textarea
                    className="w-full"
                    rows={4}
                    value={hund.notizen || ''}
                    onChange={(e) => updateHund(hund.id, { notizen: e.target.value })}
                    placeholder="Trainingsfortschritte, Übungen, Beobachtungen..."
                  />
                </Card>
              )}

              <AddPruefungModal open={showAddPruefung} onClose={() => setShowAddPruefung(false)} onAdd={(p) => {
                updateHund(hund.id, { pruefungen: [...hund.pruefungen, p] });
                setShowAddPruefung(false);
              }} />
              <AddNachsucheModal open={showAddNachsuche} onClose={() => setShowAddNachsuche(false)} onAdd={(n) => {
                updateHund(hund.id, { nachsuchen: [...hund.nachsuchen, n] });
                setShowAddNachsuche(false);
              }} />
              <AddImpfungModal open={showAddImpfung} onClose={() => setShowAddImpfung(false)} onAdd={(i) => {
                updateHund(hund.id, { impfungen: [...hund.impfungen, i] });
                setShowAddImpfung(false);
              }} />
            </>
          )}
        </>
      ) : (
        <EmptyState icon="🐕" message="Noch kein Jagdhund registriert" action={
          <Button onClick={() => setShowAddHund(true)}>Hund hinzufügen</Button>
        } />
      )}

      <AddHundModal open={showAddHund} onClose={() => setShowAddHund(false)} onAdd={(h) => {
        onChange({ ...data, hunde: [...data.hunde, h] });
        setSelectedHund(h.id);
        setShowAddHund(false);
      }} />
    </div>
  );
}

function AddHundModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (h: Hund) => void }) {
  const [form, setForm] = useState({ name: '', rasse: '', geburtsdatum: '', chipNummer: '' });
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="Hund hinzufügen">
      <div className="space-y-3">
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Name</span>
          <input type="text" className="w-full mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Rasse</span>
          <input type="text" className="w-full mt-1" value={form.rasse} onChange={(e) => setForm({ ...form, rasse: e.target.value })} placeholder="z.B. Deutsch Drahthaar" /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Geburtsdatum</span>
          <input type="date" className="w-full mt-1" value={form.geburtsdatum} onChange={(e) => setForm({ ...form, geburtsdatum: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Chipnummer</span>
          <input type="text" className="w-full mt-1" value={form.chipNummer} onChange={(e) => setForm({ ...form, chipNummer: e.target.value })} /></label>
        <Button onClick={() => { if (form.name) onAdd({ id: generateId(), ...form, pruefungen: [], impfungen: [], nachsuchen: [], gewichtLog: [] }); }}>Speichern</Button>
      </div>
    </Modal>
  );
}

function AddPruefungModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (p: HundePruefung) => void }) {
  const [form, setForm] = useState({ art: PRUEFUNGEN[0], datum: '', ergebnis: 'Bestanden', ort: '' });
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="Prüfung eintragen">
      <div className="space-y-3">
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Art</span>
          <select className="w-full mt-1" value={form.art} onChange={(e) => setForm({ ...form, art: e.target.value })}>
            {PRUEFUNGEN.map((p) => <option key={p}>{p}</option>)}
          </select></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Datum</span>
          <input type="date" className="w-full mt-1" value={form.datum} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Ergebnis</span>
          <input type="text" className="w-full mt-1" value={form.ergebnis} onChange={(e) => setForm({ ...form, ergebnis: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Ort</span>
          <input type="text" className="w-full mt-1" value={form.ort} onChange={(e) => setForm({ ...form, ort: e.target.value })} /></label>
        <Button onClick={() => { if (form.art && form.datum) onAdd(form); }}>Speichern</Button>
      </div>
    </Modal>
  );
}

function AddNachsucheModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (n: Nachsuche) => void }) {
  const [form, setForm] = useState({ datum: '', ort: '', wildart: 'Rehwild', erfolgreich: true, dauer: 30, fuerAndere: false, auftraggeber: '', notizen: '' });
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="Nachsuche eintragen">
      <div className="space-y-3">
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Datum</span>
          <input type="date" className="w-full mt-1" value={form.datum} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Wildart</span>
          <input type="text" className="w-full mt-1" value={form.wildart} onChange={(e) => setForm({ ...form, wildart: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Ort</span>
          <input type="text" className="w-full mt-1" value={form.ort} onChange={(e) => setForm({ ...form, ort: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Dauer (Min.)</span>
          <input type="number" className="w-full mt-1" value={form.dauer} onChange={(e) => setForm({ ...form, dauer: parseInt(e.target.value) || 0 })} /></label>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.erfolgreich} onChange={(e) => setForm({ ...form, erfolgreich: e.target.checked })} /> Erfolgreich
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.fuerAndere} onChange={(e) => setForm({ ...form, fuerAndere: e.target.checked })} /> Für andere
          </label>
        </div>
        {form.fuerAndere && (
          <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Auftraggeber</span>
            <input type="text" className="w-full mt-1" value={form.auftraggeber} onChange={(e) => setForm({ ...form, auftraggeber: e.target.value })} /></label>
        )}
        <Button onClick={() => { if (form.datum) onAdd({ id: generateId(), ...form }); }}>Speichern</Button>
      </div>
    </Modal>
  );
}

function AddImpfungModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (i: Impfung) => void }) {
  const [form, setForm] = useState({ name: 'Tollwut', datum: '', naechsteImpfung: '', tierarzt: '' });
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="Impfung eintragen">
      <div className="space-y-3">
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Impfung</span>
          <input type="text" className="w-full mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Datum</span>
          <input type="date" className="w-full mt-1" value={form.datum} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Nächste Impfung</span>
          <input type="date" className="w-full mt-1" value={form.naechsteImpfung} onChange={(e) => setForm({ ...form, naechsteImpfung: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Tierarzt</span>
          <input type="text" className="w-full mt-1" value={form.tierarzt} onChange={(e) => setForm({ ...form, tierarzt: e.target.value })} /></label>
        <Button onClick={() => { if (form.name && form.datum) onAdd(form); }}>Speichern</Button>
      </div>
    </Modal>
  );
}
