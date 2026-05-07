'use client';

import React, { useState } from 'react';
import { DashboardData, AbschussplanEintrag, StreckenEintrag } from '@/lib/types';
import { generateId, formatDate, WILDARTEN } from '@/lib/store';
import { Card, Badge, Button, SectionHeader, Modal, ProgressBar, DataTable, EmptyState } from './UI';

interface Props {
  data: DashboardData;
  onChange: (data: DashboardData) => void;
}

const GESCHLECHT_KLASSEN: Record<string, Record<string, string[]>> = {
  Rehwild: {
    männlich: ['Bock AK I (reif)', 'Bock AK II (mittel)', 'Bock AK III (jung)'],
    weiblich: ['Ricke', 'Schmalreh'],
    Kitz: ['Bockkitz', 'Rehkitz'],
  },
  Schwarzwild: {
    männlich: ['Keiler', 'Überläuferkeiler', 'Frischling (m)'],
    weiblich: ['Bache', 'Überläuferbache', 'Frischling (w)'],
  },
  Rotwild: {
    männlich: ['Hirsch AK I', 'Hirsch AK II', 'Hirsch AK III', 'Schmaltier'],
    weiblich: ['Alttier', 'Schmaltier', 'Kalb'],
  },
  Damwild: {
    männlich: ['Schaufler', 'Spießer', 'Kalb'],
    weiblich: ['Alttier', 'Schmaltier', 'Kalb'],
  },
};

export default function AbschussSection({ data, onChange }: Props) {
  const [showAddPlan, setShowAddPlan] = useState(false);
  const [showAddStrecke, setShowAddStrecke] = useState(false);
  const [tab, setTab] = useState<'plan' | 'strecke'>('plan');

  function addToStrecke(eintrag: StreckenEintrag) {
    const newStrecke = [...data.strecke, eintrag];
    const newPlan = data.abschussplan.map((p) => {
      if (p.wildart === eintrag.wildart && p.geschlecht === eintrag.geschlecht && p.altersklasse === eintrag.altersklasse) {
        return { ...p, ist: p.ist + 1 };
      }
      return p;
    });
    onChange({ ...data, strecke: newStrecke, abschussplan: newPlan });
    setShowAddStrecke(false);
  }

  const wildartGroups = data.abschussplan.reduce((acc, p) => {
    if (!acc[p.wildart]) acc[p.wildart] = [];
    acc[p.wildart].push(p);
    return acc;
  }, {} as Record<string, AbschussplanEintrag[]>);

  return (
    <div className="fade-in space-y-6">
      <SectionHeader
        title="Wild & Abschussplan"
        subtitle={`Jagdjahr ${data.jagdjahr}`}
        action={
          <div className="flex gap-2">
            <Button size="sm" onClick={() => setShowAddPlan(true)}>+ Planposition</Button>
            <Button size="sm" variant="secondary" onClick={() => setShowAddStrecke(true)}>+ Strecke</Button>
          </div>
        }
      />

      <div className="flex gap-1 p-1 rounded-lg" style={{ background: 'var(--muted-bg)' }}>
        <button
          className={`flex-1 py-1.5 px-3 rounded-md text-sm font-medium transition-colors ${tab === 'plan' ? 'bg-white shadow-sm' : ''}`}
          onClick={() => setTab('plan')}
        >
          Abschussplan
        </button>
        <button
          className={`flex-1 py-1.5 px-3 rounded-md text-sm font-medium transition-colors ${tab === 'strecke' ? 'bg-white shadow-sm' : ''}`}
          onClick={() => setTab('strecke')}
        >
          Streckenliste ({data.strecke.length})
        </button>
      </div>

      {tab === 'plan' ? (
        <>
          {Object.keys(wildartGroups).length > 0 ? (
            <div className="space-y-4">
              {Object.entries(wildartGroups).map(([wildart, eintraege]) => {
                const totalSoll = eintraege.reduce((s, e) => s + e.soll, 0);
                const totalIst = eintraege.reduce((s, e) => s + e.ist, 0);
                return (
                  <Card key={wildart}>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold">{wildart}</h3>
                      <Badge variant={totalIst >= totalSoll ? 'success' : 'accent'}>
                        {totalIst}/{totalSoll}
                      </Badge>
                    </div>
                    <ProgressBar value={totalIst} max={totalSoll} className="mb-3" />
                    <div className="space-y-2">
                      {eintraege.map((e) => (
                        <div key={e.id} className="flex items-center justify-between text-sm py-1 border-b last:border-0" style={{ borderColor: 'var(--card-border)' }}>
                          <span>{e.geschlecht} · {e.altersklasse}</span>
                          <div className="flex items-center gap-3">
                            <ProgressBar value={e.ist} max={e.soll} className="w-24" />
                            <span className="text-xs font-medium w-12 text-right">{e.ist}/{e.soll}</span>
                            <button
                              className="text-xs hover:opacity-70"
                              style={{ color: 'var(--danger)' }}
                              onClick={() => onChange({ ...data, abschussplan: data.abschussplan.filter((p) => p.id !== e.id) })}
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <EmptyState icon="🎯" message="Noch kein Abschussplan angelegt" action={
              <Button onClick={() => setShowAddPlan(true)}>Erste Planposition anlegen</Button>
            } />
          )}
        </>
      ) : (
        <>
          {data.strecke.length > 0 ? (
            <DataTable
              headers={['Datum', 'Wildart', 'Geschl./Klasse', 'Ort', 'Gewicht', 'Waffe', 'Entf.', '']}
              rows={data.strecke
                .sort((a, b) => b.datum.localeCompare(a.datum))
                .map((s) => [
                  formatDate(s.datum),
                  <Badge key="w" variant="accent">{s.wildart}</Badge>,
                  `${s.geschlecht} ${s.altersklasse}`,
                  s.ort,
                  s.gewicht ? `${s.gewicht} kg` : '–',
                  s.waffe,
                  s.schussentfernung ? `${s.schussentfernung}m` : '–',
                  <button
                    key="d"
                    className="text-xs hover:opacity-70"
                    style={{ color: 'var(--danger)' }}
                    onClick={() => onChange({ ...data, strecke: data.strecke.filter((st) => st.id !== s.id) })}
                  >
                    Löschen
                  </button>,
                ])}
            />
          ) : (
            <EmptyState icon="📋" message="Keine Strecke eingetragen" />
          )}
        </>
      )}

      <AddPlanModal open={showAddPlan} onClose={() => setShowAddPlan(false)} onAdd={(p) => {
        onChange({ ...data, abschussplan: [...data.abschussplan, p] });
        setShowAddPlan(false);
      }} jagdjahr={data.jagdjahr} />

      <AddStreckeModal
        open={showAddStrecke}
        onClose={() => setShowAddStrecke(false)}
        onAdd={addToStrecke}
        waffen={data.waffen}
        hochsitze={data.hochsitze}
      />
    </div>
  );
}

function AddPlanModal({ open, onClose, onAdd, jagdjahr }: { open: boolean; onClose: () => void; onAdd: (p: AbschussplanEintrag) => void; jagdjahr: string }) {
  const [wildart, setWildart] = useState('Rehwild');
  const [geschlecht, setGeschlecht] = useState('');
  const [altersklasse, setAltersklasse] = useState('');
  const [soll, setSoll] = useState(1);

  const klassen = GESCHLECHT_KLASSEN[wildart] || {};
  const geschlechter = Object.keys(klassen);
  const altersklassen = klassen[geschlecht] || [];

  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="Abschussplan-Position">
      <div className="space-y-3">
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Wildart</span>
          <select className="w-full mt-1" value={wildart} onChange={(e) => { setWildart(e.target.value); setGeschlecht(''); setAltersklasse(''); }}>
            {Object.keys(GESCHLECHT_KLASSEN).map((w) => <option key={w}>{w}</option>)}
          </select></label>
        {geschlechter.length > 0 && (
          <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Geschlecht</span>
            <select className="w-full mt-1" value={geschlecht} onChange={(e) => { setGeschlecht(e.target.value); setAltersklasse(''); }}>
              <option value="">Wählen...</option>
              {geschlechter.map((g) => <option key={g}>{g}</option>)}
            </select></label>
        )}
        {altersklassen.length > 0 && (
          <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Altersklasse</span>
            <select className="w-full mt-1" value={altersklasse} onChange={(e) => setAltersklasse(e.target.value)}>
              <option value="">Wählen...</option>
              {altersklassen.map((a) => <option key={a}>{a}</option>)}
            </select></label>
        )}
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Soll (Anzahl)</span>
          <input type="number" min={0} className="w-full mt-1" value={soll} onChange={(e) => setSoll(parseInt(e.target.value) || 0)} /></label>
        <Button onClick={() => {
          if (wildart && geschlecht && altersklasse) {
            onAdd({ id: generateId(), wildart, geschlecht, altersklasse, soll, ist: 0, jagdjahr });
          }
        }}>Speichern</Button>
      </div>
    </Modal>
  );
}

function AddStreckeModal({ open, onClose, onAdd, waffen, hochsitze }: {
  open: boolean; onClose: () => void;
  onAdd: (s: StreckenEintrag) => void;
  waffen: DashboardData['waffen'];
  hochsitze: DashboardData['hochsitze'];
}) {
  const [form, setForm] = useState<Partial<StreckenEintrag>>({
    datum: new Date().toISOString().split('T')[0],
    wildart: 'Rehwild',
    geschlecht: '',
    altersklasse: '',
    ort: '',
    waffe: '',
  });

  const klassen = GESCHLECHT_KLASSEN[form.wildart || ''] || {};
  const geschlechter = Object.keys(klassen);
  const altersklassen = klassen[form.geschlecht || ''] || [];

  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="Strecke eintragen">
      <div className="space-y-3 max-h-[60vh] overflow-y-auto">
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Datum</span>
          <input type="date" className="w-full mt-1" value={form.datum} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Wildart</span>
          <select className="w-full mt-1" value={form.wildart} onChange={(e) => setForm({ ...form, wildart: e.target.value, geschlecht: '', altersklasse: '' })}>
            {WILDARTEN.map((w) => <option key={w}>{w}</option>)}
          </select></label>
        {geschlechter.length > 0 && (
          <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Geschlecht</span>
            <select className="w-full mt-1" value={form.geschlecht} onChange={(e) => setForm({ ...form, geschlecht: e.target.value, altersklasse: '' })}>
              <option value="">Wählen...</option>
              {geschlechter.map((g) => <option key={g}>{g}</option>)}
            </select></label>
        )}
        {altersklassen.length > 0 && (
          <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Altersklasse</span>
            <select className="w-full mt-1" value={form.altersklasse} onChange={(e) => setForm({ ...form, altersklasse: e.target.value })}>
              <option value="">Wählen...</option>
              {altersklassen.map((a) => <option key={a}>{a}</option>)}
            </select></label>
        )}
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Ort / Hochsitz</span>
          <select className="w-full mt-1" value={form.ort} onChange={(e) => setForm({ ...form, ort: e.target.value })}>
            <option value="">Freitext oder Hochsitz wählen...</option>
            {hochsitze.map((h) => <option key={h.id} value={h.name}>{h.name}</option>)}
          </select></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Gewicht (kg)</span>
          <input type="number" step="0.1" className="w-full mt-1" value={form.gewicht || ''} onChange={(e) => setForm({ ...form, gewicht: parseFloat(e.target.value) || undefined })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Waffe</span>
          <select className="w-full mt-1" value={form.waffe} onChange={(e) => setForm({ ...form, waffe: e.target.value })}>
            <option value="">Wählen...</option>
            {waffen.map((w) => <option key={w.id} value={`${w.bezeichnung} (${w.kaliber})`}>{w.bezeichnung} ({w.kaliber})</option>)}
          </select></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Schussentfernung (m)</span>
          <input type="number" className="w-full mt-1" value={form.schussentfernung || ''} onChange={(e) => setForm({ ...form, schussentfernung: parseInt(e.target.value) || undefined })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Notizen</span>
          <textarea className="w-full mt-1" rows={2} value={form.notizen || ''} onChange={(e) => setForm({ ...form, notizen: e.target.value })} /></label>
        <Button onClick={() => {
          if (form.wildart && form.datum) {
            onAdd({
              id: generateId(),
              datum: form.datum!,
              wildart: form.wildart!,
              geschlecht: form.geschlecht || '',
              altersklasse: form.altersklasse || '',
              ort: form.ort || '',
              gewicht: form.gewicht,
              waffe: form.waffe || '',
              schussentfernung: form.schussentfernung,
              notizen: form.notizen,
            });
          }
        }}>Strecke eintragen</Button>
      </div>
    </Modal>
  );
}
