'use client';

import React from 'react';
import { DashboardData } from '@/lib/types';
import { formatDate, daysUntil } from '@/lib/store';
import { Card, Badge, ProgressBar, StatCard } from './UI';
import type { SectionId } from './Sidebar';

interface Props {
  data: DashboardData;
  onNavigate: (section: SectionId) => void;
}

export default function OverviewSection({ data, onNavigate }: Props) {
  const jagdscheinDays = daysUntil(data.jagdschein.gueltigBis);
  const versicherungDays = Math.min(
    ...data.versicherungen.map((v) => daysUntil(v.gueltigBis)),
    Infinity
  );
  const totalSoll = data.abschussplan.reduce((s, a) => s + a.soll, 0);
  const totalIst = data.abschussplan.reduce((s, a) => s + a.ist, 0);
  const totalAnsitze = data.ansitze.length;
  const letzterAnsitz = data.ansitze.length > 0
    ? data.ansitze.sort((a, b) => b.datum.localeCompare(a.datum))[0]
    : null;

  const totalAusgaben = data.finanzen
    .filter((f) => f.typ === 'Ausgabe')
    .reduce((s, f) => s + f.betrag, 0);
  const totalEinnahmen = data.finanzen
    .filter((f) => f.typ === 'Einnahme')
    .reduce((s, f) => s + f.betrag, 0);

  const alerts: { text: string; variant: 'danger' | 'warning' | 'success'; section: SectionId }[] = [];

  if (jagdscheinDays <= 30 && jagdscheinDays > 0) {
    alerts.push({ text: `Jagdschein läuft in ${jagdscheinDays} Tagen ab`, variant: 'warning', section: 'legal' });
  } else if (jagdscheinDays <= 0 && data.jagdschein.gueltigBis) {
    alerts.push({ text: 'Jagdschein abgelaufen!', variant: 'danger', section: 'legal' });
  }

  if (versicherungDays <= 30 && versicherungDays > 0) {
    alerts.push({ text: `Versicherung läuft in ${versicherungDays} Tagen ab`, variant: 'warning', section: 'legal' });
  }

  data.munition.forEach((m) => {
    if (m.mindestbestand && m.anzahl <= m.mindestbestand) {
      alerts.push({ text: `${m.kaliber} ${m.geschosstyp}: nur noch ${m.anzahl} Schuss`, variant: 'warning', section: 'equipment' });
    }
  });

  data.hunde.forEach((h) => {
    h.impfungen.forEach((imp) => {
      const days = daysUntil(imp.naechsteImpfung);
      if (days <= 14 && days > 0) {
        alerts.push({ text: `${h.name}: ${imp.name} Impfung in ${days} Tagen`, variant: 'warning', section: 'hund' });
      }
    });
  });

  const wildartStrecke: Record<string, number> = {};
  data.strecke.forEach((s) => {
    wildartStrecke[s.wildart] = (wildartStrecke[s.wildart] || 0) + 1;
  });

  return (
    <div className="fade-in space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-1">Willkommen zurück, Waidmann!</h2>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          Jagdjahr {data.jagdjahr} · {data.bundesland} · {data.pacht.revierName || 'Kein Revier eingetragen'}
        </p>
      </div>

      {alerts.length > 0 && (
        <Card className="space-y-2">
          <h3 className="text-sm font-semibold mb-2">⚠️ Hinweise</h3>
          {alerts.map((a, i) => (
            <button
              key={i}
              onClick={() => onNavigate(a.section)}
              className="w-full flex items-center gap-2 text-left text-sm p-2 rounded-md hover:opacity-80 transition-opacity"
              style={{
                background: a.variant === 'danger' ? 'var(--danger-bg)' : 'var(--warning-bg)',
                color: a.variant === 'danger' ? 'var(--danger)' : 'var(--warning)',
              }}
            >
              <span>{a.variant === 'danger' ? '🔴' : '🟡'}</span>
              <span>{a.text}</span>
            </button>
          ))}
        </Card>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          label="Jagdschein gültig bis"
          value={data.jagdschein.gueltigBis ? formatDate(data.jagdschein.gueltigBis) : '–'}
          icon="📋"
          variant={jagdscheinDays <= 30 ? 'danger' : 'success'}
        />
        <StatCard
          label="Strecke gesamt"
          value={data.strecke.length}
          icon="🎯"
          variant="accent"
        />
        <StatCard
          label="Ansitze"
          value={totalAnsitze}
          icon="🌲"
        />
        <StatCard
          label="Hochsitze"
          value={data.hochsitze.filter((h) => h.typ === 'Hochsitz' || h.typ === 'Kanzel').length}
          icon="🏗️"
        />
      </div>

      {data.abschussplan.length > 0 && (
        <Card>
          <h3 className="text-sm font-semibold mb-3">Abschussplan Fortschritt</h3>
          <ProgressBar value={totalIst} max={totalSoll} label={`Gesamt: ${totalIst} von ${totalSoll} erlegt`} className="mb-3" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {Object.entries(
              data.abschussplan.reduce(
                (acc, a) => {
                  if (!acc[a.wildart]) acc[a.wildart] = { soll: 0, ist: 0 };
                  acc[a.wildart].soll += a.soll;
                  acc[a.wildart].ist += a.ist;
                  return acc;
                },
                {} as Record<string, { soll: number; ist: number }>
              )
            ).map(([wildart, { soll, ist }]) => (
              <ProgressBar key={wildart} value={ist} max={soll} label={wildart} />
            ))}
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <h3 className="text-sm font-semibold mb-3">Letzte Strecke</h3>
          {data.strecke.length > 0 ? (
            <div className="space-y-2">
              {data.strecke
                .sort((a, b) => b.datum.localeCompare(a.datum))
                .slice(0, 5)
                .map((s) => (
                  <div key={s.id} className="flex items-center justify-between text-sm py-1 border-b last:border-0" style={{ borderColor: 'var(--card-border)' }}>
                    <div className="flex items-center gap-2">
                      <span>{formatDate(s.datum)}</span>
                      <Badge variant="accent">{s.wildart}</Badge>
                    </div>
                    <span className="text-xs" style={{ color: 'var(--muted)' }}>
                      {s.geschlecht} {s.altersklasse}
                    </span>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-sm" style={{ color: 'var(--muted)' }}>Keine Strecke eingetragen</p>
          )}
        </Card>

        <Card>
          <h3 className="text-sm font-semibold mb-3">Finanzen Jagdjahr</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Ausgaben</span>
              <span className="font-semibold" style={{ color: 'var(--danger)' }}>
                {totalAusgaben.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Einnahmen</span>
              <span className="font-semibold" style={{ color: 'var(--success)' }}>
                {totalEinnahmen.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
              </span>
            </div>
            <div className="border-t pt-2 flex justify-between text-sm font-bold" style={{ borderColor: 'var(--card-border)' }}>
              <span>Saldo</span>
              <span style={{ color: totalEinnahmen - totalAusgaben >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                {(totalEinnahmen - totalAusgaben).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {letzterAnsitz && (
        <Card>
          <h3 className="text-sm font-semibold mb-2">Letzter Ansitz</h3>
          <div className="text-sm space-y-1">
            <p>
              <strong>{letzterAnsitz.hochsitzName}</strong> am {formatDate(letzterAnsitz.datum)}
            </p>
            <p style={{ color: 'var(--muted)' }}>
              {letzterAnsitz.zeitVon}–{letzterAnsitz.zeitBis} · {letzterAnsitz.wetter} · Wind: {letzterAnsitz.windrichtung}
            </p>
            {letzterAnsitz.sichtungen.length > 0 && (
              <p>
                Sichtungen:{' '}
                {letzterAnsitz.sichtungen.map((s, i) => (
                  <Badge key={i} variant="default">
                    {s.anzahl}× {s.wildart}
                  </Badge>
                ))}
              </p>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
