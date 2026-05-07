'use client';

import { DashboardData } from './types';

const STORAGE_KEY = 'jaeger-dashboard-data';

export function getDefaultData(): DashboardData {
  return {
    bundesland: 'Bayern',
    jagdjahr: '2025/2026',
    jagdschein: {
      nummer: '',
      ausstellungsdatum: '',
      gueltigBis: '',
      ausstellendeBehoerde: '',
      jagdscheinTyp: 'Jahresjagdschein',
    },
    wbkEintraege: [],
    versicherungen: [],
    mitgliedschaften: [],
    dokumente: [],
    hochsitze: [],
    pacht: {
      revierName: '',
      flaeche: 0,
      pachtbeginn: '',
      pachtende: '',
      jahreskosten: 0,
      mitpaechter: [],
      jagdgenossenschaftKontakt: '',
    },
    abschussplan: [],
    strecke: [],
    ansitze: [],
    wildbret: [],
    kunden: [],
    waffen: [],
    munition: [],
    ausruestung: [],
    hunde: [],
    finanzen: [],
    kontakte: [],
    schonzeiten: getDefaultSchonzeiten('Bayern'),
    kalender: [],
  };
}

export function loadData(): DashboardData {
  if (typeof window === 'undefined') return getDefaultData();
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return { ...getDefaultData(), ...JSON.parse(stored) };
    }
  } catch {}
  return getDefaultData();
}

export function saveData(data: DashboardData): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function getDefaultSchonzeiten(bundesland: string) {
  const schonzeiten = {
    Bayern: [
      { wildart: 'Rehbock', von: '10-16', bis: '04-30', bundesland: 'Bayern' },
      { wildart: 'Rehwild (Schmalreh, Ricke)', von: '01-16', bis: '04-30', bundesland: 'Bayern' },
      { wildart: 'Rehkitz', von: '03-01', bis: '08-31', bundesland: 'Bayern' },
      { wildart: 'Rotwild (Hirsch)', von: '02-01', bis: '05-31', bundesland: 'Bayern' },
      { wildart: 'Rotwild (Kalb, Schmaltier, Alttier)', von: '02-01', bis: '05-31', bundesland: 'Bayern' },
      { wildart: 'Schwarzwild (Keiler)', von: 'ganzjährig', bis: 'ganzjährig', bundesland: 'Bayern', notizen: 'Keine Schonzeit' },
      { wildart: 'Schwarzwild (Bache)', von: '02-01', bis: '06-15', bundesland: 'Bayern', notizen: 'Führende Bachen geschont' },
      { wildart: 'Schwarzwild (Frischling)', von: 'ganzjährig', bis: 'ganzjährig', bundesland: 'Bayern', notizen: 'Keine Schonzeit' },
      { wildart: 'Feldhase', von: '01-16', bis: '10-15', bundesland: 'Bayern' },
      { wildart: 'Fasan (Hahn)', von: '01-16', bis: '10-15', bundesland: 'Bayern' },
      { wildart: 'Stockente', von: '01-16', bis: '09-14', bundesland: 'Bayern' },
      { wildart: 'Fuchs', von: 'ganzjährig', bis: 'ganzjährig', bundesland: 'Bayern', notizen: 'Keine Schonzeit, aber Elterntiere geschont' },
      { wildart: 'Dachs', von: '01-16', bis: '07-31', bundesland: 'Bayern' },
      { wildart: 'Gamswild', von: '12-16', bis: '07-31', bundesland: 'Bayern' },
    ],
    'Niedersachsen': [
      { wildart: 'Rehbock', von: '10-16', bis: '04-30', bundesland: 'Niedersachsen' },
      { wildart: 'Rehwild (weiblich)', von: '01-16', bis: '08-31', bundesland: 'Niedersachsen' },
      { wildart: 'Schwarzwild', von: 'ganzjährig', bis: 'ganzjährig', bundesland: 'Niedersachsen', notizen: 'Keine Schonzeit' },
    ],
    'Baden-Württemberg': [
      { wildart: 'Rehbock', von: '02-01', bis: '04-30', bundesland: 'Baden-Württemberg' },
      { wildart: 'Rehwild (weiblich)', von: '01-16', bis: '04-30', bundesland: 'Baden-Württemberg' },
      { wildart: 'Schwarzwild', von: 'ganzjährig', bis: 'ganzjährig', bundesland: 'Baden-Württemberg', notizen: 'Keine Schonzeit' },
    ],
  };
  return schonzeiten[bundesland as keyof typeof schonzeiten] || schonzeiten.Bayern;
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '–';
  try {
    return new Date(dateStr).toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export function daysUntil(dateStr: string): number {
  if (!dateStr) return Infinity;
  const target = new Date(dateStr);
  const now = new Date();
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function getMondphase(date: Date): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const c = Math.floor(365.25 * (year + 4716));
  const e = Math.floor(30.6001 * (month + 1));
  const jd = c + e + day - 1524.5;
  const daysSinceNew = (jd - 2451549.5) % 29.53058867;
  const normalised = daysSinceNew / 29.53058867;
  if (normalised < 0.0625) return '🌑 Neumond';
  if (normalised < 0.1875) return '🌒 Zunehmend';
  if (normalised < 0.3125) return '🌓 Erstes Viertel';
  if (normalised < 0.4375) return '🌔 Zunehmend';
  if (normalised < 0.5625) return '🌕 Vollmond';
  if (normalised < 0.6875) return '🌖 Abnehmend';
  if (normalised < 0.8125) return '🌗 Letztes Viertel';
  if (normalised < 0.9375) return '🌘 Abnehmend';
  return '🌑 Neumond';
}

export const WINDRICHTUNGEN = ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'] as const;

export const WILDARTEN = [
  'Rehwild', 'Schwarzwild', 'Rotwild', 'Damwild', 'Gamswild', 'Muffelwild',
  'Feldhase', 'Wildkaninchen', 'Fuchs', 'Dachs', 'Marder', 'Waschbär',
  'Fasan', 'Stockente', 'Wildgans', 'Wildtaube', 'Rabenkrähe',
] as const;

export const REHWILD_KLASSEN = {
  Bock: ['AK I (reif)', 'AK II (mittel)', 'AK III (jung)'],
  weiblich: ['Ricke', 'Schmalreh'],
  Kitz: ['Bockkitz', 'Rehkitz'],
};

export const SCHWARZWILD_KLASSEN = {
  maennlich: ['Keiler', 'Überläuferkeiler', 'Frischling'],
  weiblich: ['Bache', 'Überläuferbache', 'Frischling'],
};

export const BUNDESLAENDER = [
  'Baden-Württemberg', 'Bayern', 'Berlin', 'Brandenburg', 'Bremen',
  'Hamburg', 'Hessen', 'Mecklenburg-Vorpommern', 'Niedersachsen',
  'Nordrhein-Westfalen', 'Rheinland-Pfalz', 'Saarland', 'Sachsen',
  'Sachsen-Anhalt', 'Schleswig-Holstein', 'Thüringen',
] as const;
