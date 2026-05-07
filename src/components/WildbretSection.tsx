'use client';

import React, { useState } from 'react';
import { DashboardData, WildbretEintrag, WildbretTeil, Kunde } from '@/lib/types';
import { generateId, formatDate, daysUntil } from '@/lib/store';
import { Card, Badge, Button, SectionHeader, Modal, DataTable, EmptyState } from './UI';

interface Props {
  data: DashboardData;
  onChange: (data: DashboardData) => void;
}

const WILDBRET_TEILE = [
  'Rücken', 'Keule (links)', 'Keule (rechts)', 'Schulter (links)', 'Schulter (rechts)',
  'Filet', 'Bauch', 'Hals', 'Gulasch', 'Hackfleisch', 'Knochen', 'Leber', 'Herz', 'Nieren',
];

export default function WildbretSection({ data, onChange }: Props) {
  const [showAddWildbret, setShowAddWildbret] = useState(false);
  const [showAddKunde, setShowAddKunde] = useState(false);
  const [tab, setTab] = useState<'workflow' | 'freezer' | 'kunden'>('workflow');

  const freezerItems = data.wildbret.flatMap((w) =>
    w.teile.filter((t) => t.imFreezer && !t.verkauft).map((t) => ({ ...t, wildart: w.wildart, datum: w.datum, wildbretId: w.id }))
  );

  const pendingTrichinen = data.wildbret.filter(
    (w) => w.trichinenprobeErgebnis === 'ausstehend'
  );

  const reifend = data.wildbret.filter(
    (w) => w.reifezeitBis && daysUntil(w.reifezeitBis) > 0
  );

  return (
    <div className="fade-in space-y-6">
      <SectionHeader
        title="Wildbret & Verarbeitung"
        subtitle="Von der Strecke bis auf den Teller"
        action={
          <div className="flex gap-2">
            <Button size="sm" onClick={() => setShowAddWildbret(true)}>+ Wildbret</Button>
            <Button size="sm" variant="secondary" onClick={() => setShowAddKunde(true)}>+ Kunde</Button>
          </div>
        }
      />

      {/* Status alerts */}
      {(pendingTrichinen.length > 0 || reifend.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {pendingTrichinen.length > 0 && (
            <Card className="!p-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">🔬</span>
                <div>
                  <p className="text-sm font-medium">Trichinenprobe ausstehend</p>
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>{pendingTrichinen.length} Probe(n)</p>
                </div>
              </div>
            </Card>
          )}
          {reifend.length > 0 && (
            <Card className="!p-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">⏳</span>
                <div>
                  <p className="text-sm font-medium">In Reifung</p>
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>
                    {reifend.map((r) => `${r.wildart} (${daysUntil(r.reifezeitBis!)}d)`).join(', ')}
                  </p>
                </div>
              </div>
            </Card>
          )}
        </div>
      )}

      <div className="flex gap-1 p-1 rounded-lg" style={{ background: 'var(--muted-bg)' }}>
        {(['workflow', 'freezer', 'kunden'] as const).map((t) => (
          <button
            key={t}
            className={`flex-1 py-1.5 px-3 rounded-md text-sm font-medium transition-colors ${tab === t ? 'bg-white shadow-sm' : ''}`}
            onClick={() => setTab(t)}
          >
            {t === 'workflow' ? 'Verarbeitung' : t === 'freezer' ? `Gefriertruhe (${freezerItems.length})` : `Kunden (${data.kunden.length})`}
          </button>
        ))}
      </div>

      {tab === 'workflow' && (
        <>
          {data.wildbret.length > 0 ? (
            <div className="space-y-3">
              {data.wildbret.sort((a, b) => b.datum.localeCompare(a.datum)).map((w) => (
                <Card key={w.id}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{w.wildart}</span>
                        <Badge>{formatDate(w.datum)}</Badge>
                      </div>
                      <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                        {w.verwendung === 'verkauf' ? '🏪 Verkauf' : '🏠 Eigenverbrauch'}
                        {w.kaeufer && ` an ${w.kaeufer}`}
                        {w.verkaufspreis && ` · ${w.verkaufspreis.toFixed(2)} €`}
                      </p>
                    </div>
                    <button
                      className="text-xs hover:opacity-70"
                      style={{ color: 'var(--danger)' }}
                      onClick={() => onChange({ ...data, wildbret: data.wildbret.filter((ww) => ww.id !== w.id) })}
                    >
                      Löschen
                    </button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs mt-2">
                    <div>
                      <span style={{ color: 'var(--muted)' }}>Aufbruch</span>
                      <p className="font-medium">{w.aufbruchZeit || '–'}</p>
                    </div>
                    <div>
                      <span style={{ color: 'var(--muted)' }}>Trichinenprobe</span>
                      <p>
                        {w.trichinenprobeErgebnis === 'ausstehend' && <Badge variant="warning">Ausstehend</Badge>}
                        {w.trichinenprobeErgebnis === 'negativ' && <Badge variant="success">Negativ ✓</Badge>}
                        {w.trichinenprobeErgebnis === 'positiv' && <Badge variant="danger">Positiv!</Badge>}
                        {!w.trichinenprobeErgebnis && '–'}
                      </p>
                    </div>
                    <div>
                      <span style={{ color: 'var(--muted)' }}>Reifezeit bis</span>
                      <p className="font-medium">{w.reifezeitBis ? formatDate(w.reifezeitBis) : '–'}</p>
                    </div>
                    <div>
                      <span style={{ color: 'var(--muted)' }}>Zerwirkt</span>
                      <p className="font-medium">{w.zerwirkDatum ? formatDate(w.zerwirkDatum) : '–'}</p>
                    </div>
                  </div>
                  {w.teile.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {w.teile.map((t, i) => (
                        <Badge key={i} variant={t.verkauft ? 'success' : t.imFreezer ? 'accent' : 'default'}>
                          {t.teil} ({t.gewicht}kg)
                        </Badge>
                      ))}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState icon="🥩" message="Kein Wildbret eingetragen" />
          )}
        </>
      )}

      {tab === 'freezer' && (
        <>
          {freezerItems.length > 0 ? (
            <DataTable
              headers={['Teil', 'Wildart', 'Gewicht', 'Eingelagert']}
              rows={freezerItems.map((f) => [
                f.teil,
                f.wildart,
                `${f.gewicht} kg`,
                formatDate(f.datum),
              ])}
            />
          ) : (
            <EmptyState icon="❄️" message="Gefriertruhe ist leer" />
          )}
        </>
      )}

      {tab === 'kunden' && (
        <>
          {data.kunden.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {data.kunden.map((k) => (
                <Card key={k.id}>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-sm">{k.name}</p>
                      <p className="text-xs" style={{ color: 'var(--muted)' }}>📞 {k.telefon}</p>
                      {k.email && <p className="text-xs" style={{ color: 'var(--muted)' }}>✉️ {k.email}</p>}
                    </div>
                    <button
                      className="text-xs hover:opacity-70"
                      style={{ color: 'var(--danger)' }}
                      onClick={() => onChange({ ...data, kunden: data.kunden.filter((kk) => kk.id !== k.id) })}
                    >
                      ✕
                    </button>
                  </div>
                  {k.bevorzugteTeile.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {k.bevorzugteTeile.map((t, i) => <Badge key={i}>{t}</Badge>)}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState icon="👥" message="Keine Kunden" />
          )}
        </>
      )}

      <AddWildbretModal
        open={showAddWildbret}
        onClose={() => setShowAddWildbret(false)}
        strecke={data.strecke}
        kunden={data.kunden}
        onAdd={(w) => {
          onChange({ ...data, wildbret: [...data.wildbret, w] });
          setShowAddWildbret(false);
        }}
      />
      <AddKundeModal
        open={showAddKunde}
        onClose={() => setShowAddKunde(false)}
        onAdd={(k) => {
          onChange({ ...data, kunden: [...data.kunden, k] });
          setShowAddKunde(false);
        }}
      />
    </div>
  );
}

function AddWildbretModal({ open, onClose, strecke, kunden, onAdd }: {
  open: boolean; onClose: () => void;
  strecke: DashboardData['strecke'];
  kunden: Kunde[];
  onAdd: (w: WildbretEintrag) => void;
}) {
  const [form, setForm] = useState<Partial<WildbretEintrag>>({
    datum: new Date().toISOString().split('T')[0],
    wildart: '',
    verwendung: 'privat',
    trichinenprobeErgebnis: undefined,
  });
  const [teile, setTeile] = useState<WildbretTeil[]>([]);
  const [newTeil, setNewTeil] = useState({ teil: 'Rücken', gewicht: 1 });

  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="Wildbret eintragen">
      <div className="space-y-3 max-h-[60vh] overflow-y-auto">
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Wildart</span>
          <input type="text" className="w-full mt-1" value={form.wildart || ''} onChange={(e) => setForm({ ...form, wildart: e.target.value })} placeholder="z.B. Rehwild" /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Datum</span>
          <input type="date" className="w-full mt-1" value={form.datum} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Aufbruchzeit</span>
          <input type="time" className="w-full mt-1" value={form.aufbruchZeit || ''} onChange={(e) => setForm({ ...form, aufbruchZeit: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Trichinenprobe</span>
          <select className="w-full mt-1" value={form.trichinenprobeErgebnis || ''} onChange={(e) => setForm({ ...form, trichinenprobeErgebnis: (e.target.value || undefined) as WildbretEintrag['trichinenprobeErgebnis'] })}>
            <option value="">Nicht erforderlich</option>
            <option value="ausstehend">Gesendet, ausstehend</option>
            <option value="negativ">Negativ</option>
            <option value="positiv">Positiv</option>
          </select></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Reifezeit bis</span>
          <input type="date" className="w-full mt-1" value={form.reifezeitBis || ''} onChange={(e) => setForm({ ...form, reifezeitBis: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Zerwirkdatum</span>
          <input type="date" className="w-full mt-1" value={form.zerwirkDatum || ''} onChange={(e) => setForm({ ...form, zerwirkDatum: e.target.value })} /></label>

        <div className="border-t pt-3" style={{ borderColor: 'var(--card-border)' }}>
          <p className="text-xs font-medium mb-2">Teile</p>
          {teile.map((t, i) => (
            <div key={i} className="flex items-center gap-2 text-sm mb-1">
              <Badge>{t.teil} ({t.gewicht}kg)</Badge>
              <button className="text-xs" style={{ color: 'var(--danger)' }} onClick={() => setTeile(teile.filter((_, j) => j !== i))}>✕</button>
            </div>
          ))}
          <div className="flex gap-2 items-end mt-2">
            <select className="flex-1 text-sm" value={newTeil.teil} onChange={(e) => setNewTeil({ ...newTeil, teil: e.target.value })}>
              {WILDBRET_TEILE.map((t) => <option key={t}>{t}</option>)}
            </select>
            <input type="number" step="0.1" min={0} className="w-20 text-sm" value={newTeil.gewicht} onChange={(e) => setNewTeil({ ...newTeil, gewicht: parseFloat(e.target.value) || 0 })} />
            <Button size="sm" variant="secondary" onClick={() => {
              setTeile([...teile, { teil: newTeil.teil, gewicht: newTeil.gewicht, imFreezer: true, verkauft: false }]);
            }}>+</Button>
          </div>
        </div>

        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Verwendung</span>
          <select className="w-full mt-1" value={form.verwendung} onChange={(e) => setForm({ ...form, verwendung: e.target.value as 'privat' | 'verkauf' })}>
            <option value="privat">Eigenverbrauch</option>
            <option value="verkauf">Verkauf</option>
          </select></label>
        {form.verwendung === 'verkauf' && (
          <>
            <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Käufer</span>
              <select className="w-full mt-1" value={form.kaeufer || ''} onChange={(e) => setForm({ ...form, kaeufer: e.target.value })}>
                <option value="">Wählen...</option>
                {kunden.map((k) => <option key={k.id} value={k.name}>{k.name}</option>)}
              </select></label>
            <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Verkaufspreis (€)</span>
              <input type="number" step="0.01" className="w-full mt-1" value={form.verkaufspreis || ''} onChange={(e) => setForm({ ...form, verkaufspreis: parseFloat(e.target.value) || undefined })} /></label>
          </>
        )}
        <Button onClick={() => {
          if (form.wildart && form.datum) {
            onAdd({
              id: generateId(),
              streckenId: '',
              wildart: form.wildart!,
              datum: form.datum!,
              aufbruchZeit: form.aufbruchZeit,
              trichinenprobeErgebnis: form.trichinenprobeErgebnis,
              reifezeitBis: form.reifezeitBis,
              zerwirkDatum: form.zerwirkDatum,
              teile,
              verwendung: form.verwendung as 'privat' | 'verkauf',
              kaeufer: form.kaeufer,
              verkaufspreis: form.verkaufspreis,
            });
          }
        }}>Speichern</Button>
      </div>
    </Modal>
  );
}

function AddKundeModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (k: Kunde) => void }) {
  const [form, setForm] = useState({ name: '', telefon: '', email: '', bevorzugt: '', notizen: '' });
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="Kunde hinzufügen">
      <div className="space-y-3">
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Name</span>
          <input type="text" className="w-full mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Telefon</span>
          <input type="text" className="w-full mt-1" value={form.telefon} onChange={(e) => setForm({ ...form, telefon: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>E-Mail</span>
          <input type="text" className="w-full mt-1" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Bevorzugte Teile (kommagetrennt)</span>
          <input type="text" className="w-full mt-1" value={form.bevorzugt} onChange={(e) => setForm({ ...form, bevorzugt: e.target.value })} placeholder="Rücken, Keule, Filet" /></label>
        <Button onClick={() => {
          if (form.name) onAdd({
            id: generateId(),
            name: form.name,
            telefon: form.telefon,
            email: form.email || undefined,
            bevorzugteTeile: form.bevorzugt.split(',').map((s) => s.trim()).filter(Boolean),
          });
        }}>Speichern</Button>
      </div>
    </Modal>
  );
}
