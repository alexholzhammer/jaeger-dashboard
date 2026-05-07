'use client';

import React, { useState } from 'react';
import { DashboardData, Dokument, Versicherung, Mitgliedschaft, WBKEintrag } from '@/lib/types';
import { formatDate, daysUntil, generateId } from '@/lib/store';
import { Card, Badge, Button, SectionHeader, Modal, DataTable, EmptyState } from './UI';

interface Props {
  data: DashboardData;
  onChange: (data: DashboardData) => void;
}

export default function LegalSection({ data, onChange }: Props) {
  const [editJagdschein, setEditJagdschein] = useState(false);
  const [showAddDoc, setShowAddDoc] = useState(false);
  const [showAddVers, setShowAddVers] = useState(false);
  const [showAddWBK, setShowAddWBK] = useState(false);
  const [showAddMitgl, setShowAddMitgl] = useState(false);

  const jagdscheinDays = daysUntil(data.jagdschein.gueltigBis);

  function updateJagdschein(field: string, value: string) {
    onChange({
      ...data,
      jagdschein: { ...data.jagdschein, [field]: value },
    });
  }

  return (
    <div className="fade-in space-y-6">
      <SectionHeader
        title="Recht & Verwaltung"
        subtitle="Jagdschein, WBK, Versicherungen, Mitgliedschaften und Dokumente"
      />

      {/* Jagdschein */}
      <Card>
        <div className="flex items-start justify-between mb-3">
          <h3 className="font-semibold">Jagdschein</h3>
          <Button size="sm" variant="ghost" onClick={() => setEditJagdschein(!editJagdschein)}>
            {editJagdschein ? 'Fertig' : 'Bearbeiten'}
          </Button>
        </div>
        {editJagdschein ? (
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs" style={{ color: 'var(--muted)' }}>Nummer</span>
              <input type="text" className="w-full mt-1" value={data.jagdschein.nummer} onChange={(e) => updateJagdschein('nummer', e.target.value)} />
            </label>
            <label className="block">
              <span className="text-xs" style={{ color: 'var(--muted)' }}>Typ</span>
              <select className="w-full mt-1" value={data.jagdschein.jagdscheinTyp} onChange={(e) => updateJagdschein('jagdscheinTyp', e.target.value)}>
                <option>Jahresjagdschein</option>
                <option>Tagesjagdschein</option>
                <option>Jugendjagdschein</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs" style={{ color: 'var(--muted)' }}>Ausstellungsdatum</span>
              <input type="date" className="w-full mt-1" value={data.jagdschein.ausstellungsdatum} onChange={(e) => updateJagdschein('ausstellungsdatum', e.target.value)} />
            </label>
            <label className="block">
              <span className="text-xs" style={{ color: 'var(--muted)' }}>Gültig bis</span>
              <input type="date" className="w-full mt-1" value={data.jagdschein.gueltigBis} onChange={(e) => updateJagdschein('gueltigBis', e.target.value)} />
            </label>
            <label className="block col-span-2">
              <span className="text-xs" style={{ color: 'var(--muted)' }}>Ausstellende Behörde</span>
              <input type="text" className="w-full mt-1" value={data.jagdschein.ausstellendeBehoerde} onChange={(e) => updateJagdschein('ausstellendeBehoerde', e.target.value)} />
            </label>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-xs block" style={{ color: 'var(--muted)' }}>Nummer</span>
              <span className="font-medium">{data.jagdschein.nummer || '–'}</span>
            </div>
            <div>
              <span className="text-xs block" style={{ color: 'var(--muted)' }}>Typ</span>
              <span className="font-medium">{data.jagdschein.jagdscheinTyp}</span>
            </div>
            <div>
              <span className="text-xs block" style={{ color: 'var(--muted)' }}>Gültig bis</span>
              <span className="font-medium">{formatDate(data.jagdschein.gueltigBis)}</span>
              {jagdscheinDays <= 60 && jagdscheinDays > 0 && (
                <Badge variant="warning"> {jagdscheinDays} Tage</Badge>
              )}
              {jagdscheinDays <= 0 && data.jagdschein.gueltigBis && (
                <Badge variant="danger">Abgelaufen</Badge>
              )}
            </div>
            <div>
              <span className="text-xs block" style={{ color: 'var(--muted)' }}>Behörde</span>
              <span className="font-medium">{data.jagdschein.ausstellendeBehoerde || '–'}</span>
            </div>
          </div>
        )}
      </Card>

      {/* WBK */}
      <Card>
        <div className="flex items-start justify-between mb-3">
          <h3 className="font-semibold">Waffenbesitzkarte (WBK)</h3>
          <Button size="sm" onClick={() => setShowAddWBK(true)}>+ Eintrag</Button>
        </div>
        {data.wbkEintraege.length > 0 ? (
          <DataTable
            headers={['Waffe', 'Kaliber', 'Hersteller', 'Eingetragen', '']}
            rows={data.wbkEintraege.map((w, i) => [
              <span key="n" className="font-medium">{w.waffenart}</span>,
              w.kaliber,
              w.hersteller,
              formatDate(w.eintragsdatum),
              <button
                key="d"
                className="text-xs hover:opacity-70"
                style={{ color: 'var(--danger)' }}
                onClick={() =>
                  onChange({ ...data, wbkEintraege: data.wbkEintraege.filter((_, j) => j !== i) })
                }
              >
                Löschen
              </button>,
            ])}
          />
        ) : (
          <EmptyState icon="🔫" message="Keine WBK-Einträge" />
        )}
      </Card>

      {/* Versicherungen */}
      <Card>
        <div className="flex items-start justify-between mb-3">
          <h3 className="font-semibold">Versicherungen</h3>
          <Button size="sm" onClick={() => setShowAddVers(true)}>+ Versicherung</Button>
        </div>
        {data.versicherungen.length > 0 ? (
          <DataTable
            headers={['Art', 'Versicherer', 'Gültig bis', 'Beitrag', '']}
            rows={data.versicherungen.map((v, i) => {
              const days = daysUntil(v.gueltigBis);
              return [
                <Badge key="a" variant={v.art === 'Jagdhaftpflicht' ? 'accent' : 'default'}>{v.art}</Badge>,
                v.versicherer,
                <span key="d">
                  {formatDate(v.gueltigBis)}
                  {days <= 30 && days > 0 && <Badge variant="warning"> {days}d</Badge>}
                </span>,
                `${v.jahresbeitrag.toFixed(2)} €`,
                <button
                  key="del"
                  className="text-xs hover:opacity-70"
                  style={{ color: 'var(--danger)' }}
                  onClick={() => onChange({ ...data, versicherungen: data.versicherungen.filter((_, j) => j !== i) })}
                >
                  Löschen
                </button>,
              ];
            })}
          />
        ) : (
          <EmptyState icon="🛡️" message="Keine Versicherungen eingetragen" />
        )}
      </Card>

      {/* Mitgliedschaften */}
      <Card>
        <div className="flex items-start justify-between mb-3">
          <h3 className="font-semibold">Mitgliedschaften</h3>
          <Button size="sm" onClick={() => setShowAddMitgl(true)}>+ Mitgliedschaft</Button>
        </div>
        {data.mitgliedschaften.length > 0 ? (
          <DataTable
            headers={['Verband', 'Nr.', 'Gültig bis', 'Beitrag', '']}
            rows={data.mitgliedschaften.map((m, i) => [
              m.verband,
              m.mitgliedsNummer,
              formatDate(m.gueltigBis),
              `${m.jahresbeitrag.toFixed(2)} €`,
              <button
                key="d"
                className="text-xs hover:opacity-70"
                style={{ color: 'var(--danger)' }}
                onClick={() => onChange({ ...data, mitgliedschaften: data.mitgliedschaften.filter((_, j) => j !== i) })}
              >
                Löschen
              </button>,
            ])}
          />
        ) : (
          <EmptyState icon="🏅" message="Keine Mitgliedschaften" />
        )}
      </Card>

      {/* Dokumentenablage */}
      <Card>
        <div className="flex items-start justify-between mb-3">
          <h3 className="font-semibold">Dokumentenablage</h3>
          <Button size="sm" onClick={() => setShowAddDoc(true)}>+ Dokument</Button>
        </div>
        {data.dokumente.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {data.dokumente.map((doc) => (
              <div
                key={doc.id}
                className="border rounded-lg p-3 text-sm"
                style={{ borderColor: 'var(--card-border)' }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">📄</span>
                    <div>
                      <p className="font-medium">{doc.name}</p>
                      <Badge>{doc.typ}</Badge>
                    </div>
                  </div>
                  <button
                    className="text-xs hover:opacity-70"
                    style={{ color: 'var(--danger)' }}
                    onClick={() => onChange({ ...data, dokumente: data.dokumente.filter((d) => d.id !== doc.id) })}
                  >
                    ✕
                  </button>
                </div>
                {doc.gueltigBis && (
                  <p className="mt-2 text-xs" style={{ color: 'var(--muted)' }}>
                    Gültig bis: {formatDate(doc.gueltigBis)}
                  </p>
                )}
                {doc.notizen && (
                  <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>{doc.notizen}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon="📁" message="Keine Dokumente hochgeladen" />
        )}
      </Card>

      {/* Modals */}
      <AddWBKModal open={showAddWBK} onClose={() => setShowAddWBK(false)} onAdd={(w) => {
        onChange({ ...data, wbkEintraege: [...data.wbkEintraege, w] });
        setShowAddWBK(false);
      }} />
      <AddVersicherungModal open={showAddVers} onClose={() => setShowAddVers(false)} onAdd={(v) => {
        onChange({ ...data, versicherungen: [...data.versicherungen, v] });
        setShowAddVers(false);
      }} />
      <AddMitgliedschaftModal open={showAddMitgl} onClose={() => setShowAddMitgl(false)} onAdd={(m) => {
        onChange({ ...data, mitgliedschaften: [...data.mitgliedschaften, m] });
        setShowAddMitgl(false);
      }} />
      <AddDokumentModal open={showAddDoc} onClose={() => setShowAddDoc(false)} onAdd={(d) => {
        onChange({ ...data, dokumente: [...data.dokumente, d] });
        setShowAddDoc(false);
      }} />
    </div>
  );
}

function AddWBKModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (w: WBKEintrag) => void }) {
  const [form, setForm] = useState<WBKEintrag>({ waffenNummer: '', waffenart: '', kaliber: '', hersteller: '', eintragsdatum: '' });
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="WBK-Eintrag hinzufügen">
      <div className="space-y-3">
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Waffenart</span>
          <input type="text" className="w-full mt-1" value={form.waffenart} onChange={(e) => setForm({ ...form, waffenart: e.target.value })} placeholder="z.B. Repetierbüchse" /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Kaliber</span>
          <input type="text" className="w-full mt-1" value={form.kaliber} onChange={(e) => setForm({ ...form, kaliber: e.target.value })} placeholder="z.B. .308 Win" /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Hersteller</span>
          <input type="text" className="w-full mt-1" value={form.hersteller} onChange={(e) => setForm({ ...form, hersteller: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Waffennummer</span>
          <input type="text" className="w-full mt-1" value={form.waffenNummer} onChange={(e) => setForm({ ...form, waffenNummer: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Eintragsdatum</span>
          <input type="date" className="w-full mt-1" value={form.eintragsdatum} onChange={(e) => setForm({ ...form, eintragsdatum: e.target.value })} /></label>
        <Button onClick={() => { if (form.waffenart) onAdd(form); }}>Speichern</Button>
      </div>
    </Modal>
  );
}

function AddVersicherungModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (v: Versicherung) => void }) {
  const [form, setForm] = useState<Versicherung>({ art: 'Jagdhaftpflicht', versicherer: '', policenNummer: '', gueltigBis: '', jahresbeitrag: 0 });
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="Versicherung hinzufügen">
      <div className="space-y-3">
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Art</span>
          <select className="w-full mt-1" value={form.art} onChange={(e) => setForm({ ...form, art: e.target.value as Versicherung['art'] })}>
            <option>Jagdhaftpflicht</option><option>Jagdunfall</option><option>Sonstige</option>
          </select></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Versicherer</span>
          <input type="text" className="w-full mt-1" value={form.versicherer} onChange={(e) => setForm({ ...form, versicherer: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Policen-Nr.</span>
          <input type="text" className="w-full mt-1" value={form.policenNummer} onChange={(e) => setForm({ ...form, policenNummer: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Gültig bis</span>
          <input type="date" className="w-full mt-1" value={form.gueltigBis} onChange={(e) => setForm({ ...form, gueltigBis: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Jahresbeitrag (€)</span>
          <input type="number" className="w-full mt-1" value={form.jahresbeitrag} onChange={(e) => setForm({ ...form, jahresbeitrag: parseFloat(e.target.value) || 0 })} /></label>
        <Button onClick={() => { if (form.versicherer) onAdd(form); }}>Speichern</Button>
      </div>
    </Modal>
  );
}

function AddMitgliedschaftModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (m: Mitgliedschaft) => void }) {
  const [form, setForm] = useState<Mitgliedschaft>({ verband: '', mitgliedsNummer: '', gueltigBis: '', jahresbeitrag: 0 });
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="Mitgliedschaft hinzufügen">
      <div className="space-y-3">
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Verband</span>
          <input type="text" className="w-full mt-1" value={form.verband} onChange={(e) => setForm({ ...form, verband: e.target.value })} placeholder="z.B. BJV, DJV" /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Mitgliedsnummer</span>
          <input type="text" className="w-full mt-1" value={form.mitgliedsNummer} onChange={(e) => setForm({ ...form, mitgliedsNummer: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Gültig bis</span>
          <input type="date" className="w-full mt-1" value={form.gueltigBis} onChange={(e) => setForm({ ...form, gueltigBis: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Jahresbeitrag (€)</span>
          <input type="number" className="w-full mt-1" value={form.jahresbeitrag} onChange={(e) => setForm({ ...form, jahresbeitrag: parseFloat(e.target.value) || 0 })} /></label>
        <Button onClick={() => { if (form.verband) onAdd(form); }}>Speichern</Button>
      </div>
    </Modal>
  );
}

function AddDokumentModal({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (d: Dokument) => void }) {
  const [form, setForm] = useState<Partial<Dokument>>({ name: '', typ: 'Sonstiges', notizen: '', gueltigBis: '' });
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="Dokument hinzufügen">
      <div className="space-y-3">
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Name</span>
          <input type="text" className="w-full mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="z.B. Jagdpachtvertrag Revier Nord" /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Typ</span>
          <select className="w-full mt-1" value={form.typ} onChange={(e) => setForm({ ...form, typ: e.target.value as Dokument['typ'] })}>
            <option>Jagdpachtvertrag</option><option>Versicherungspolice</option><option>Begehungsschein</option>
            <option>Schießnachweis</option><option>Sachkundenachweis</option><option>Sonstiges</option>
          </select></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Gültig bis (optional)</span>
          <input type="date" className="w-full mt-1" value={form.gueltigBis} onChange={(e) => setForm({ ...form, gueltigBis: e.target.value })} /></label>
        <label className="block"><span className="text-xs" style={{ color: 'var(--muted)' }}>Notizen</span>
          <textarea className="w-full mt-1" rows={2} value={form.notizen} onChange={(e) => setForm({ ...form, notizen: e.target.value })} /></label>
        <Button onClick={() => {
          if (form.name) onAdd({
            id: generateId(),
            name: form.name!,
            typ: form.typ as Dokument['typ'],
            dateiname: '',
            hochgeladenAm: new Date().toISOString().split('T')[0],
            gueltigBis: form.gueltigBis,
            notizen: form.notizen,
          });
        }}>Speichern</Button>
      </div>
    </Modal>
  );
}
