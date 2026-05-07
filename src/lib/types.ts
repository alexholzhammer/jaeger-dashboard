export interface JagdscheinInfo {
  nummer: string;
  ausstellungsdatum: string;
  gueltigBis: string;
  ausstellendeBehoerde: string;
  jagdscheinTyp: 'Jahresjagdschein' | 'Tagesjagdschein' | 'Jugendjagdschein';
}

export interface WBKEintrag {
  waffenNummer: string;
  waffenart: string;
  kaliber: string;
  hersteller: string;
  eintragsdatum: string;
}

export interface Versicherung {
  art: 'Jagdhaftpflicht' | 'Jagdunfall' | 'Sonstige';
  versicherer: string;
  policenNummer: string;
  gueltigBis: string;
  jahresbeitrag: number;
}

export interface Mitgliedschaft {
  verband: string;
  mitgliedsNummer: string;
  gueltigBis: string;
  jahresbeitrag: number;
}

export interface Dokument {
  id: string;
  name: string;
  typ: 'Jagdpachtvertrag' | 'Versicherungspolice' | 'Begehungsschein' | 'Schießnachweis' | 'Sachkundenachweis' | 'Sonstiges';
  dateiname: string;
  hochgeladenAm: string;
  gueltigBis?: string;
  notizen?: string;
}

export interface Hochsitz {
  id: string;
  name: string;
  typ: 'Hochsitz' | 'Kanzel' | 'Drückjagdbock' | 'Leiter' | 'Salzlecke' | 'Kirrung' | 'Suhle';
  lat: number;
  lng: number;
  letzteInspektion?: string;
  reparaturBedarf?: string;
  zuletztBesetzt?: string;
  notizen?: string;
}

export interface PachtDetail {
  revierName: string;
  flaeche: number;
  pachtbeginn: string;
  pachtende: string;
  jahreskosten: number;
  mitpaechter: string[];
  jagdgenossenschaftKontakt: string;
  notizen?: string;
}

export type WildartKlasse = {
  wildart: string;
  geschlecht: string;
  altersklasse: string;
};

export interface AbschussplanEintrag {
  id: string;
  wildart: string;
  geschlecht: string;
  altersklasse: string;
  soll: number;
  ist: number;
  jagdjahr: string;
}

export interface StreckenEintrag {
  id: string;
  datum: string;
  wildart: string;
  geschlecht: string;
  altersklasse: string;
  ort: string;
  gewicht?: number;
  altersschaetzung?: string;
  waffe: string;
  schussentfernung?: number;
  hochsitzId?: string;
  foto?: string;
  notizen?: string;
}

export interface AnsitzEintrag {
  id: string;
  datum: string;
  hochsitzId: string;
  hochsitzName: string;
  zeitVon: string;
  zeitBis: string;
  wetter: string;
  windrichtung: string;
  windstaerke?: string;
  mondphase: string;
  temperatur?: number;
  sichtungen: Sichtung[];
  erlegt: string[];
  notizen?: string;
}

export interface Sichtung {
  wildart: string;
  anzahl: number;
  geschlecht?: string;
  altersklasse?: string;
  verhalten?: string;
}

export interface WildbretEintrag {
  id: string;
  streckenId: string;
  wildart: string;
  datum: string;
  aufbruchZeit?: string;
  trichinenprobeGesendet?: string;
  trichinenprobeErgebnis?: 'ausstehend' | 'negativ' | 'positiv';
  reifezeitBis?: string;
  zerwirkDatum?: string;
  teile: WildbretTeil[];
  verwendung: 'privat' | 'verkauf';
  kaeufer?: string;
  verkaufspreis?: number;
}

export interface WildbretTeil {
  teil: string;
  gewicht: number;
  imFreezer: boolean;
  verkauft: boolean;
}

export interface Kunde {
  id: string;
  name: string;
  telefon: string;
  email?: string;
  bevorzugteTeile: string[];
  notizen?: string;
}

export interface Waffe {
  id: string;
  bezeichnung: string;
  typ: 'Büchse' | 'Flinte' | 'Kurzwaffe' | 'Kombi';
  kaliber: string;
  hersteller: string;
  seriennummer: string;
  optik?: string;
  letzteReinigung?: string;
  letzterSchuss?: string;
  ballistikDaten?: string;
  notizen?: string;
}

export interface MunitionsBestand {
  id: string;
  kaliber: string;
  hersteller: string;
  geschosstyp: string;
  gewicht: string;
  anzahl: number;
  mindestbestand?: number;
}

export interface Ausruestung {
  id: string;
  bezeichnung: string;
  kategorie: 'Optik' | 'Messer' | 'Kleidung' | 'Wärmebildgerät' | 'Nachtsicht' | 'Sonstiges';
  hersteller?: string;
  kaufdatum?: string;
  naechsteWartung?: string;
  batterieStatus?: string;
  notizen?: string;
}

export interface Hund {
  id: string;
  name: string;
  rasse: string;
  geburtsdatum: string;
  chipNummer?: string;
  pruefungen: HundePruefung[];
  impfungen: Impfung[];
  nachsuchen: Nachsuche[];
  gewichtLog: GewichtEintrag[];
  notizen?: string;
}

export interface HundePruefung {
  art: string;
  datum: string;
  ergebnis: string;
  ort: string;
}

export interface Impfung {
  name: string;
  datum: string;
  naechsteImpfung: string;
  tierarzt: string;
}

export interface Nachsuche {
  id: string;
  datum: string;
  ort: string;
  wildart: string;
  erfolgreich: boolean;
  dauer: number;
  fuerAndere: boolean;
  auftraggeber?: string;
  notizen?: string;
}

export interface GewichtEintrag {
  datum: string;
  gewicht: number;
}

export interface FinanzEintrag {
  id: string;
  datum: string;
  kategorie: 'Pacht' | 'Versicherung' | 'Munition' | 'Ausrüstung' | 'Wildbretverkauf' | 'Drückjagd' | 'Sonstiges';
  typ: 'Einnahme' | 'Ausgabe';
  betrag: number;
  beschreibung: string;
  beleg?: string;
}

export interface Kontakt {
  id: string;
  name: string;
  rolle: 'Mitpächter' | 'Jagdgenosse' | 'Nachsuchenführer' | 'Berufsjäger' | 'Wildbrethändler' | 'Tierarzt' | 'Forstamt' | 'Veterinäramt' | 'Sonstige';
  telefon: string;
  email?: string;
  adresse?: string;
  notizen?: string;
  favorit?: boolean;
}

export interface SchonzeitEintrag {
  wildart: string;
  von: string;
  bis: string;
  bundesland: string;
  notizen?: string;
}

export interface KalenderEintrag {
  id: string;
  titel: string;
  datum: string;
  typ: 'Drückjagd' | 'Hegeschau' | 'Schießstand' | 'Jagdhornblasen' | 'Versammlung' | 'Sonstiges';
  ort?: string;
  notizen?: string;
}

export interface DashboardData {
  jagdschein: JagdscheinInfo;
  wbkEintraege: WBKEintrag[];
  versicherungen: Versicherung[];
  mitgliedschaften: Mitgliedschaft[];
  dokumente: Dokument[];
  hochsitze: Hochsitz[];
  pacht: PachtDetail;
  abschussplan: AbschussplanEintrag[];
  strecke: StreckenEintrag[];
  ansitze: AnsitzEintrag[];
  wildbret: WildbretEintrag[];
  kunden: Kunde[];
  waffen: Waffe[];
  munition: MunitionsBestand[];
  ausruestung: Ausruestung[];
  hunde: Hund[];
  finanzen: FinanzEintrag[];
  kontakte: Kontakt[];
  schonzeiten: SchonzeitEintrag[];
  kalender: KalenderEintrag[];
  bundesland: string;
  jagdjahr: string;
}
