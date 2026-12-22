import { describe, expect, it } from 'vitest';
import { generateCalendarFeed, generateICS, getSubscriptionEvents } from './calendar.js';
import { termine } from '../data/termineData.js';

const event = (id, datum, jahr, overrides = {}) => ({
  id, datum, jahr, zeit: '20:00', titel: 'Zunftstube', ort: 'Menningen', ...overrides,
});

describe('Kalenderabonnement', () => {
  it('enthält die vergangenen zwölf Monate inklusive Stichtag und alle zukünftigen Termine', () => {
    const old = event('old', '21.12.', '2025');
    const boundary = event('boundary', '22.12.', '2025');
    const future = event('future', '01.01.', '2028');
    const now = new Date('2026-12-22T00:00:00+01:00');
    expect(getSubscriptionEvents([old, boundary, future], now)).toEqual([boundary, future]);
    expect(generateCalendarFeed([old, boundary, future], now)).not.toContain('UID:old@');
    expect(generateICS([old, boundary, future], { now })).toContain('UID:old@');
  });

  it('behält die UID bei Verschiebungen und übernimmt die geänderte Uhrzeit', () => {
    const original = event('same', '10.01.', '2027');
    const changed = { ...original, datum: '11.01.', zeit: '18:30', sequence: 1 };
    expect(generateICS([original])).toContain('UID:same@fuchszunft-menningen.de');
    const ics = generateICS([changed]);
    expect(ics).toContain('UID:same@fuchszunft-menningen.de');
    expect(ics).toContain('DTSTART:20270111T173000Z');
    expect(ics).toContain('SEQUENCE:1');
  });

  it('berücksichtigt Sommerzeit und den Tageswechsel beim Terminende', () => {
    const ics = generateICS([event('summer', '18.07.', '2027', { zeit: '23:30' })]);
    expect(ics).toContain('DTSTART:20270718T213000Z');
    expect(ics).toContain('DTEND:20270719T003000Z');
  });

  it('exportiert Termine ohne bekannte Uhrzeit als ganztägige Termine', () => {
    const original = event('umzug', '31.01.', '2027', { zeit: null });
    const ics = generateICS([original]);
    expect(ics).toContain('DTSTART;VALUE=DATE:20270131');
    expect(ics).toContain('DTEND;VALUE=DATE:20270201');

    const updated = generateICS([{ ...original, zeit: '13:30', sequence: 1 }]);
    expect(updated).toContain('UID:umzug@fuchszunft-menningen.de');
    expect(updated).toContain('DTSTART:20270131T123000Z');
    expect(updated).not.toContain('VALUE=DATE');
  });

  it('maskiert Sonderzeichen und faltet lange UTF-8-Zeilen korrekt', () => {
    const desc = 'Ä'.repeat(60) + ', Ort; Uhrzeit\\Pfad\nNeue Zeile';
    const ics = generateICS([event('text', '01.01.', '2027', { desc })]);
    expect(ics).toContain('\r\n ');
    expect(ics.replace(/\r\n /g, '')).toContain(`DESCRIPTION:${'Ä'.repeat(60)}\\, Ort\\; Uhrzeit\\\\Pfad\\nNeue Zeile`);
    expect(ics.split('\r\n').every(line => new TextEncoder().encode(line).length <= 75)).toBe(true);
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
  });

  it('verhindert doppelte oder fehlende IDs und exportiert die realen Termine', () => {
    expect(() => generateICS([event('duplicate', '01.01.', '2027'), event('duplicate', '02.01.', '2027')])).toThrow('doppelte Termin-ID');
    expect(() => generateICS([event('', '01.01.', '2027')])).toThrow('Termin-ID');
    const ics = generateICS(termine);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(termine.length);
  });
});
