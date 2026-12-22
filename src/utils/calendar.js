import { BASE_URL } from '../data/seoData.js';

export const CALENDAR_PATH = '/kalender.ics';
export const CALENDAR_URL = `${BASE_URL}${CALENDAR_PATH}`;

const berlinDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' });
const berlinOffset = new Intl.DateTimeFormat('en', {
  timeZone: 'Europe/Berlin', timeZoneName: 'shortOffset',
});
const encoder = new TextEncoder();
const pad = (value) => String(value).padStart(2, '0');

function dateParts(termin) {
  const [day, month] = termin.datum.split('.').map(Number);
  return { year: Number(termin.jahr), month, day };
}

function dateKey({ year, month, day }) {
  return `${year}-${pad(month)}-${pad(day)}`;
}

// Die Startzeit bezieht sich auf Menningen, unabhängig vom Build-Server.
function startTime(termin) {
  const { year, month, day } = dateParts(termin);
  const match = termin.zeit.match(/^(\d{1,2})(?::?(\d{2}))?/);
  const hour = match ? Number(match[1]) : termin.zeit === 'Abends' ? 19 : 10;
  const minute = match?.[2] ? Number(match[2]) : 0;
  const wallTime = Date.UTC(year, month - 1, day, hour, minute);
  const offsetMinutes = (time) => {
    const offset = berlinOffset.formatToParts(time).find(part => part.type === 'timeZoneName').value;
    const parts = offset.match(/GMT([+-])(\d+)(?::(\d+))?$/);
    if (!parts) throw new Error(`Unbekannter Zeitzonenoffset: ${offset}`);
    return (parts[1] === '-' ? -1 : 1) * (Number(parts[2]) * 60 + Number(parts[3] || 0));
  };
  // Bei einer Zeitumstellung den Offset am tatsächlichen Termin bestimmen.
  let time = wallTime - offsetMinutes(wallTime) * 60_000;
  time = wallTime - offsetMinutes(time) * 60_000;
  return new Date(time);
}

function escapeText(value) {
  return String(value ?? '').replaceAll('\\', '\\\\').replace(/\r\n|\r|\n/g, '\\n')
    .replaceAll(';', '\\;').replaceAll(',', '\\,');
}

// iCalendar verlangt CRLF und maximal 75 UTF-8-Bytes pro Zeile.
function foldLine(line) {
  const lines = [];
  let part = '';
  let bytes = 0;
  for (const character of line) {
    const length = encoder.encode(character).length;
    if (bytes + length > 75) {
      lines.push(part);
      part = ' ';
      bytes = 1;
    }
    part += character;
    bytes += length;
  }
  lines.push(part);
  return lines.join('\r\n');
}

function utcStamp(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export function getSubscriptionEvents(termine, now = new Date()) {
  const [year, month, day] = berlinDate.format(now).split('-').map(Number);
  const lastDay = new Date(Date.UTC(year - 1, month, 0)).getUTCDate();
  const cutoff = dateKey({ year: year - 1, month, day: Math.min(day, lastDay) });
  return termine.filter(termin => dateKey(dateParts(termin)) >= cutoff);
}

export function generateICS(termine, { now = new Date() } = {}) {
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Fuchszunft Menningen//Website//DE',
    'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Fuchszunft Menningen',
    'X-WR-TIMEZONE:Europe/Berlin',
  ];
  const ids = new Set();
  for (const termin of termine) {
    if (!termin.id || ids.has(termin.id)) {
      throw new Error(`Fehlende oder doppelte Termin-ID: ${termin.titel} (${termin.id ?? 'ohne ID'})`);
    }
    ids.add(termin.id);
    let dateLines;
    if (termin.zeit) {
      const start = startTime(termin);
      const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
      dateLines = [`DTSTART:${utcStamp(start)}`, `DTEND:${utcStamp(end)}`];
    } else {
      const { year, month, day } = dateParts(termin);
      const nextDay = new Date(Date.UTC(year, month - 1, day + 1));
      dateLines = [
        `DTSTART;VALUE=DATE:${dateKey({ year, month, day }).replaceAll('-', '')}`,
        `DTEND;VALUE=DATE:${nextDay.toISOString().slice(0, 10).replaceAll('-', '')}`,
      ];
    }
    const details = termin.details?.items?.length
      ? [termin.details.heading, ...termin.details.items].filter(Boolean).join('\n')
      : '';
    const description = [termin.desc || termin.titel, details].filter(Boolean).join('\n\n');
    lines.push(
      'BEGIN:VEVENT',
      `UID:${escapeText(termin.id)}@fuchszunft-menningen.de`,
      `DTSTAMP:${utcStamp(now)}`,
      ...dateLines,
      `SEQUENCE:${termin.sequence ?? 0}`,
      `SUMMARY:${escapeText(termin.titel)}`,
      `DESCRIPTION:${escapeText(description)}`,
      `LOCATION:${escapeText(termin.ort)}`,
      `URL:${BASE_URL}/termine`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(foldLine).join('\r\n') + '\r\n';
}

export function generateCalendarFeed(termine, now = new Date()) {
  return generateICS(getSubscriptionEvents(termine, now), { now });
}
