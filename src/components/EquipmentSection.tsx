'use client';

import React, { useState } from 'react';
import { DashboardData, Waffe, MunitionsBestand, Ausruestung } from '@/lib/types';
import { generateId, formatDate, daysUntil } from '@/lib/store';
import { Card, Badge, Button, SectionHeader, Modal, DataTable, EmptyState } from './UI';

interface Props {
  data: DashboardData;
  onChange: (data: DashboardData) => void;
}

export default function EquipmentSection({ data, onChange }: Props) {
  const [tab, setTab] = useState<'waffen' | 'munition' | 'ausruestung'>('waffen');
  const [showAddWaffe, setShowAddWaffe] = useState(false);
  const [showAddMunition, setShowAddMunition] = useState(false);
  const [showAddAusruestung, setShowAddAusruestung] = useState(false);
  const [selectedWaffe, setSelectedWaffe] = useState<Waffe | null>(null);

  const lowMunition = data.munition.filter((m) => m.mindestbestand && m.anzahl <= m.mindestbestand);

  return (
    <div className="fade-in space-y-6">
      <SectionHeader
        title="Ausrüstung"
        subtitle="Waffen, Munition und Zubehör"
        action={
          <div className="flex gap-2">
            {tab === 'waffen' && <Button size="sm" onClick={() => setShowAddWaffe(true)}>+ Waffe</Button>}
            {tab === 'munition' && <Button size="sm" onClick={() => setShowAddMunition(true)}>+ Munition</Button>}
            {tab === 'ausruestung' && <Button size="sm" onClick={() => setShowAddAusruestung(true)}>+ Ausrüstung</Button>}
          </div>
        }
      />

      {lowMunition.length > 0 && (
        <Card className="!p-3" style={{ background: 'var(--warning-bg)' } as React.CSSProperties}>
          <p className="text-sm font-medium" style={{ color: 'var(--warning)' }}>
            ⚠️ Munitionsbestand niedrig: {lowMunition.map((m) => `${m.kaliber} (${m.anzahl} Schuss)`).join(', ')}
          </p>
        </Card>
      )}

      <div className="flex gap-1 p-1 rounded-lg" style={{ background: 'var(--muted-bg)' }}>
        {(['waffen', 'munition', 'ausruestung'] as const).map((t) => (
          <button key={t} className={`flex-1 py-1.5 px-3 rounded-md text-sm font-medium transition-colors ${tab === t ? 'bg-white shadow-sm' : ''}`} onClick={() => setTab(t)}>
            {t === 'waffen' ? `Waffen (${data.waffen.length})` : t === 'munition' ? `Munition (${data.munition.length})` : `Ausrüstung (${data.ausruestung.length})`}
          </button>
        ))}
      </div>

      {tab === 'waffen' && (
        <>
          {data.waffen.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {data.waffen.map((w) => (
                <Card key={w.id} hover>
                  <button className="w-full text-left" onClick={() => setSelectedWaffe(selectedWaffe?.id === w.id ? null : w)}>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-sm">{w.bezeichnung}</p>
                        <div className="flex gap-1 mt-1">
                          <Badge variant="accent">{w.kaliber}</Badge>
                          <Badge>{w.typ}</Badge>
                        </div>
                      </div>
                      <button
                        className="text-xs hover:opacity-70"
                        style={{ color: 'var(--danger)' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onChange({ ...data, waffen: data.waffen.filter((ww) => ww.id !== w.id) });
                        }}
                      >
                        ✕
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs mt-2" style={{ color: 'var(--muted)' }}>
                      <div>Hersteller: <span className="font-medium text-foreground">{w.hersteller}</span></div>
                      <div>Letzte Reinigung: <span className="font-medium text-foreground">{w.letzteReinigung ? formatDate(w.letzteReinigung) : '–'}</span></div>
                      <div>Letzter Schuss: <span className="font-medium text-foreground">{w.letzterSchuss ? formatDate(w.letzterSchuss) : '–'}</span></div>
                    </div>
                    {w.optik && <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>🔭 {w.optik}</p>}

                    {selectedWaffe?.id === w.id && (
                      <div className="mt-3 pt-3 border-t space-y-2" style={{ borderColor: 'var(--card-border)' }}>
                        <div className="grid grid-cols-2 gap-3">
                          <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Letzte Reinigung</span>
                            <input type="date" className="w-full mt-1" value={w.letzteReinigung || ''} onClick={(e) => e.stopPropagation()} onChange={(e) => {
                              onChange({ ...data, waffen: data.waffen.map((ww) => ww.id === w.id ? { ...ww, letzteReinigung: e.target.value } : ww) });
                              setSelectedWaffe({ ...w, letzteReinigung: e.target.value });
                            }} /></label>
                          <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Letzter Schuss</span>
                            <input type="date" className="w-full mt-1" value={w.letzterSchuss || ''} onClick={(e) => e.stopPropagation()} onChange={(e) => {
                              onChange({ ...data, waffen: data.waffen.map((ww) => ww.id === w.id ? { ...ww, letzterSchuss: e.target.value } : ww) });
                              setSelectedWaffe({ ...w, letzterSchuss: e.target.value });
                            }} /></label>
                        </div>
                        <p className="text-xs" style={{ color: 'var(--muted)' }}>S/N: {w.seriennummer}</p>
                        {w.ballistikDaten && <p className="text-xs" style={{ color: 'var(--muted)' }}>📊 {w.ballistikDaten}</p>}
                      </div>
                    )}
                  </button>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState icon="🔫" message="Keine Waffen eingetragen" />
          )}
        </>
      )}

      {tab === 'munition' && (
        <>
          {data.munition.length > 0 ? (
            <DataTable
              headers={['Kaliber', 'Hersteller', 'Geschoss', 'Bestand', 'Min.', '']}
              rows={data.munition.map((m) => [
                <span key="k" className="font-medium">{m.kaliber}</span>,
                m.hersteller,
                `${m.geschosstyp} (${m.gewicht})`,
                <span key="b" style={{ color: m.mindestbestand && m.anzahl <= m.mindestbestand ? 'var(--danger)' : undefined, fontWeight: 600 }}>
                  {m.anzahl}
                </span>,
                m.mindestbestand || '–',
                <div key="a" className="flex gap-2">
                  <button className="text-xs" style={{ color: 'var(--primary)' }} onClick={() => {
                    onChange({ ...data, munition: data.munition.map((mm) => mm.id === m.id ? { ...mm, anzahl: mm.anzahl + 20 } : mm) });
                  }}>+20</button>
                  <button className="text-xs" style={{ color: 'var(--warning)' }} onClick={() => {
                    onChange({ ...data, munition: data.munition.map((mm) => mm.id === m.id ? { ...mm, anzahl: Math.max(0, mm.anzahl - 1) } : mm) });
                  }}>-1</button>
                  <button className="text-xs" style={{ color: 'var(--danger)' }} onClick={() => {
                    onChange({ ...data, munition: data.munition.filter((mm) => mm.id !== m.id) });
                  }}>✕</button>
                </div>,
              ])}
            />
          ) : (
            <EmptyState icon="🎯" message="Keine Munition eingetragen" />
          )}
        </>
      )}

      {tab === 'ausruestung' && (
        <>
          {data.ausruestung.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {data.ausruestung.map((a) => (
                <Card key={a.id}>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-sm">{a.bezeichnung}</p>
                      <Badge>{a.kategorie}</Badge>
                    </div>
                    <button className="text-xs hover:opacity-70" style={{ color: 'var(--danger)' }}
                      onClick={() => onChange({ ...data, ausruestung: data.ausruestung.filter((aa) => aa.id !== a.id) })}>✕</button>
                  </div>
                  {a.hersteller && <p className="text-xs mt-2" style={{ color: 'var(--muted)' }}>{a.hersteller}</p>}
                  {a.batterieStatus && <p className="text-xs" style={{ color: 'var(--muted)' }}>🔋 {a.batterieStatus}</p>}
                  {a.naechsteWartung && (
                    <p className="text-xs" style={{ color: daysUntil(a.naechsteWartung) <= 7 ? 'var(--warning)' : 'var(--muted)' }}>
                      🔧 Wartung: {formatDate(a.naechsteWartung)}
                    </p>
                  )}
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState icon="🎒" message="Keine Ausrüstung eingetragen" />
          )}
        </>
      )}

      <AddWaffeModal open={showAddWaffe} onClose={() => setShowAddWaffe(false)} onAdd={(w) => { onChange({ ...data, waffen: [...data.waffen, w] }); setShowAddWaffe(false); }} />
      <AddMunitionModal open={showAddMunition} onClose={() => setShowAddMunition(false)} onAdd={(m) => { onChange({ ...data, munition: [...data.munition, m] }); setShowAddMunition(false); }} />
      <AddAusruestungModal open={showAddAusruestung} onClose={() => setShowAddAusruestung(false)} onAdd={(a) => { onChange({ ...data, ausruestung: [...data.ausruestung, a] }); setShowAddAusruestung(false); }} />
    </div>
  );
}

function AddWaffeModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (w: Waffe) => void }) {
  const [form, setForm] = useState<Partial<Waffe>>({ typ: 'Büchse', bezeichnung: '', kaliber: '', hersteller: '', seriennummer: '' });
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="Waffe hinzufügen">
      <div className="space-y-3">
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Bezeichnung</span>
          <input type="text" className="w-full mt-1" value={form.bezeichnung} onChange={(e) => setForm({ ...form, bezeichnung: e.target.value })} placeholder="z.B. R8 Professional Success" /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Typ</span>
          <select className="w-full mt-1" value={form.typ} onChange={(e) => setForm({ ...form, typ: e.target.value as Waffe['typ'] })}>
            <option>Büchse</option><option>Flinte</option><option>Kurzwaffe</option><option>Kombi</option>
          </select></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Kaliber</span>
          <input type="text" className="w-full mt-1" value={form.kaliber} onChange={(e) => setForm({ ...form, kaliber: e.target.value })} placeholder="z.B. .308 Win, 12/76" /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Hersteller</span>
          <input type="text" className="w-full mt-1" value={form.hersteller} onChange={(e) => setForm({ ...form, hersteller: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Seriennummer</span>
          <input type="text" className="w-full mt-1" value={form.seriennummer} onChange={(e) => setForm({ ...form, seriennummer: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Optik</span>
          <input type="text" className="w-full mt-1" value={form.optik || ''} onChange={(e) => setForm({ ...form, optik: e.target.value })} placeholder="z.B. Zeiss V8 1.8-14x50" /></label>
        <Button onClick={() => { if (form.bezeichnung) onAdd({ id: generateId(), ...form } as Waffe); }}>Speichern</Button>
      </div>
    </Modal>
  );
}

function AddMunitionModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (m: MunitionsBestand) => void }) {
  const [form, setForm] = useState({ kaliber: '', hersteller: '', geschosstyp: '', gewicht: '', anzahl: 20, mindestbestand: 20 });
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="Munition hinzufügen">
      <div className="space-y-3">
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Kaliber</span>
          <input type="text" className="w-full mt-1" value={form.kaliber} onChange={(e) => setForm({ ...form, kaliber: e.target.value })} placeholder=".308 Win" /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Hersteller</span>
          <input type="text" className="w-full mt-1" value={form.hersteller} onChange={(e) => setForm({ ...form, hersteller: e.target.value })} placeholder="RWS, Norma, etc." /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Geschosstyp</span>
          <input type="text" className="w-full mt-1" value={form.geschosstyp} onChange={(e) => setForm({ ...form, geschosstyp: e.target.value })} placeholder="EVO Green, TM, etc." /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Geschossgewicht</span>
          <input type="text" className="w-full mt-1" value={form.gewicht} onChange={(e) => setForm({ ...form, gewicht: e.target.value })} placeholder="150 grs / 9,7g" /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Bestand</span>
            <input type="number" className="w-full mt-1" value={form.anzahl} onChange={(e) => setForm({ ...form, anzahl: parseInt(e.target.value) || 0 })} /></label>
          <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Mindestbestand</span>
            <input type="number" className="w-full mt-1" value={form.mindestbestand} onChange={(e) => setForm({ ...form, mindestbestand: parseInt(e.target.value) || 0 })} /></label>
        </div>
        <Button onClick={() => { if (form.kaliber) onAdd({ id: generateId(), ...form }); }}>Speichern</Button>
      </div>
    </Modal>
  );
}

function AddAusruestungModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (a: Ausruestung) => void }) {
  const [form, setForm] = useState<Partial<Ausruestung>>({ kategorie: 'Optik', bezeichnung: '' });
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="Ausrüstung hinzufügen">
      <div className="space-y-3">
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Bezeichnung</span>
          <input type="text" className="w-full mt-1" value={form.bezeichnung} onChange={(e) => setForm({ ...form, bezeichnung: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Kategorie</span>
          <select className="w-full mt-1" value={form.kategorie} onChange={(e) => setForm({ ...form, kategorie: e.target.value as Ausruestung['kategorie'] })}>
            <option>Optik</option><option>Messer</option><option>Kleidung</option><option>Wärmebildgerät</option><option>Nachtsicht</option><option>Sonstiges</option>
          </select></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Hersteller</span>
          <input type="text" className="w-full mt-1" value={form.hersteller || ''} onChange={(e) => setForm({ ...form, hersteller: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Batteriestatus</span>
          <input type="text" className="w-full mt-1" value={form.batterieStatus || ''} onChange={(e) => setForm({ ...form, batterieStatus: e.target.value })} placeholder="z.B. 80%, geladen, etc." /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Nächste Wartung</span>
          <input type="date" className="w-full mt-1" value={form.naechsteWartung || ''} onChange={(e) => setForm({ ...form, naechsteWartung: e.target.value })} /></label>
        <Button onClick={() => { if (form.bezeichnung) onAdd({ id: generateId(), ...form } as Ausruestung); }}>Speichern</Button>
      </div>
    </Modal>
  );
}
