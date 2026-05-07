'use client';

import React, { useState } from 'react';
import { DashboardData, FinanzEintrag } from '@/lib/types';
import { generateId, formatDate } from '@/lib/store';
import { Card, Badge, Button, SectionHeader, Modal, DataTable, EmptyState, StatCard } from './UI';

interface Props {
  data: DashboardData;
  onChange: (data: DashboardData) => void;
}

const KATEGORIEN_AUSGABE = ['Pacht', 'Versicherung', 'Munition', 'Ausrüstung', 'Drückjagd', 'Sonstiges'] as const;
const KATEGORIEN_EINNAHME = ['Wildbretverkauf', 'Drückjagd', 'Sonstiges'] as const;

export default function FinanzenSection({ data, onChange }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [filterKat, setFilterKat] = useState('');

  const ausgaben = data.finanzen.filter((f) => f.typ === 'Ausgabe');
  const einnahmen = data.finanzen.filter((f) => f.typ === 'Einnahme');
  const totalAusgaben = ausgaben.reduce((s, f) => s + f.betrag, 0);
  const totalEinnahmen = einnahmen.reduce((s, f) => s + f.betrag, 0);
  const saldo = totalEinnahmen - totalAusgaben;

  const byKategorie: Record<string, number> = {};
  ausgaben.forEach((f) => { byKategorie[f.kategorie] = (byKategorie[f.kategorie] || 0) + f.betrag; });

  const filtered = data.finanzen
    .filter((f) => !filterKat || f.kategorie === filterKat)
    .sort((a, b) => b.datum.localeCompare(a.datum));

  return (
    <div className="fade-in space-y-6">
      <SectionHeader
        title="Finanzen"
        subtitle={`Jagdjahr ${data.jagdjahr}`}
        action={<Button onClick={() => setShowAdd(true)}>+ Buchung</Button>}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard label="Ausgaben" value={totalAusgaben.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })} icon="📉" variant="danger" />
        <StatCard label="Einnahmen" value={totalEinnahmen.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })} icon="📈" variant="success" />
        <StatCard label="Saldo" value={saldo.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })} icon="💰" variant={saldo >= 0 ? 'success' : 'danger'} />
      </div>

      {Object.keys(byKategorie).length > 0 && (
        <Card>
          <h3 className="font-semibold text-sm mb-3">Ausgaben nach Kategorie</h3>
          <div className="space-y-2">
            {Object.entries(byKategorie)
              .sort(([, a], [, b]) => b - a)
              .map(([kat, betrag]) => {
                const pct = totalAusgaben > 0 ? (betrag / totalAusgaben) * 100 : 0;
                return (
                  <div key={kat}>
                    <div className="flex justify-between text-sm mb-1">
                      <button
                        className="hover:underline"
                        style={{ color: filterKat === kat ? 'var(--primary)' : undefined }}
                        onClick={() => setFilterKat(filterKat === kat ? '' : kat)}
                      >
                        {kat}
                      </button>
                      <span className="font-medium">{betrag.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}</span>
                    </div>
                    <div className="w-full h-2 rounded-full" style={{ background: 'var(--muted-bg)' }}>
                      <div className="h-2 rounded-full" style={{ width: `${pct}%`, background: 'var(--primary)' }} />
                    </div>
                  </div>
                );
              })}
          </div>
        </Card>
      )}

      {filterKat && (
        <div className="flex items-center gap-2">
          <Badge variant="accent">Filter: {filterKat}</Badge>
          <button className="text-xs" style={{ color: 'var(--primary)' }} onClick={() => setFilterKat('')}>Zurücksetzen</button>
        </div>
      )}

      {filtered.length > 0 ? (
        <DataTable
          headers={['Datum', 'Typ', 'Kategorie', 'Beschreibung', 'Betrag', '']}
          rows={filtered.map((f) => [
            formatDate(f.datum),
            <Badge key="t" variant={f.typ === 'Einnahme' ? 'success' : 'danger'}>{f.typ}</Badge>,
            f.kategorie,
            f.beschreibung,
            <span key="b" className="font-medium" style={{ color: f.typ === 'Einnahme' ? 'var(--success)' : 'var(--danger)' }}>
              {f.typ === 'Einnahme' ? '+' : '-'}{f.betrag.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
            </span>,
            <button key="d" className="text-xs hover:opacity-70" style={{ color: 'var(--danger)' }}
              onClick={() => onChange({ ...data, finanzen: data.finanzen.filter((ff) => ff.id !== f.id) })}>✕</button>,
          ])}
        />
      ) : (
        <EmptyState icon="💶" message="Keine Buchungen vorhanden" />
      )}

      <AddFinanzModal open={showAdd} onClose={() => setShowAdd(false)} onAdd={(f) => {
        onChange({ ...data, finanzen: [...data.finanzen, f] });
        setShowAdd(false);
      }} />
    </div>
  );
}

function AddFinanzModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (f: FinanzEintrag) => void }) {
  const [typ, setTyp] = useState<'Ausgabe' | 'Einnahme'>('Ausgabe');
  const [form, setForm] = useState({ datum: new Date().toISOString().split('T')[0], kategorie: 'Pacht', beschreibung: '', betrag: 0 });
  const kategorien = typ === 'Ausgabe' ? KATEGORIEN_AUSGABE : KATEGORIEN_EINNAHME;

  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="Buchung hinzufügen">
      <div className="space-y-3">
        <div className="flex gap-1 p-1 rounded-lg" style={{ background: 'var(--muted-bg)' }}>
          <button className={`flex-1 py-1.5 rounded-md text-sm font-medium ${typ === 'Ausgabe' ? 'bg-white shadow-sm' : ''}`} onClick={() => { setTyp('Ausgabe'); setForm({ ...form, kategorie: 'Pacht' }); }}>Ausgabe</button>
          <button className={`flex-1 py-1.5 rounded-md text-sm font-medium ${typ === 'Einnahme' ? 'bg-white shadow-sm' : ''}`} onClick={() => { setTyp('Einnahme'); setForm({ ...form, kategorie: 'Wildbretverkauf' }); }}>Einnahme</button>
        </div>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Datum</span>
          <input type="date" className="w-full mt-1" value={form.datum} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Kategorie</span>
          <select className="w-full mt-1" value={form.kategorie} onChange={(e) => setForm({ ...form, kategorie: e.target.value })}>
            {kategorien.map((k) => <option key={k}>{k}</option>)}
          </select></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Beschreibung</span>
          <input type="text" className="w-full mt-1" value={form.beschreibung} onChange={(e) => setForm({ ...form, beschreibung: e.target.value })} placeholder="z.B. Jahrespacht Q1" /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Betrag (€)</span>
          <input type="number" step="0.01" className="w-full mt-1" value={form.betrag} onChange={(e) => setForm({ ...form, betrag: parseFloat(e.target.value) || 0 })} /></label>
        <Button onClick={() => { if (form.beschreibung && form.betrag > 0) onAdd({ id: generateId(), typ, ...form, kategorie: form.kategorie as FinanzEintrag['kategorie'] }); }}>Speichern</Button>
      </div>
    </Modal>
  );
}
