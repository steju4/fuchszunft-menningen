import { useState } from 'react';
import { Calendar, Check, Copy, ExternalLink, Smartphone } from 'lucide-react';
import { CALENDAR_URL } from '../utils/calendar.js';

const appleCalendarUrl = CALENDAR_URL.replace(/^https:/, 'webcal:');
const googleCalendarUrl = 'https://calendar.google.com/calendar/u/0/r/settings/addbyurl';

const CalendarSubscription = () => {
  const [copyStatus, setCopyStatus] = useState('');

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(CALENDAR_URL);
      setCopyStatus('Kalenderlink kopiert!');
    } catch {
      setCopyStatus('Bitte markiere und kopiere den Link im Feld.');
    }
  };

  return (
    <section id="kalenderabo" aria-labelledby="kalenderabo-heading" className="scroll-mt-28 mt-12 rounded-2xl border border-orange-200 dark:border-orange-800 bg-white dark:bg-stone-800 p-6 sm:p-8 shadow-xs">
      <div className="flex items-start gap-4 mb-5">
        <div className="shrink-0 rounded-xl bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400 p-3">
          <Calendar size={26} aria-hidden="true" />
        </div>
        <div>
          <h3 id="kalenderabo-heading" className="text-xl sm:text-2xl font-bold text-stone-800 dark:text-stone-100">Fuchszunft-Kalender abonnieren</h3>
          <p className="mt-1 text-stone-600 dark:text-stone-300">Einmal hinzufügen und unsere Termine automatisch im eigenen Kalender sehen – kostenlos und auch über den Jahreswechsel hinweg.</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <a href={appleCalendarUrl} className="flex items-center justify-center gap-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white px-4 py-3 font-semibold transition-colors">
          <Smartphone size={19} aria-hidden="true" /> Apple Kalender öffnen
        </a>
        <a href={googleCalendarUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white px-4 py-3 font-semibold transition-colors">
          Google Kalender öffnen <ExternalLink size={16} aria-hidden="true" />
        </a>
      </div>

      <label htmlFor="kalenderabo-url" className="block mt-6 mb-2 text-sm font-semibold text-stone-700 dark:text-stone-200">Kalenderlink (auch für Outlook und andere Apps)</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input id="kalenderabo-url" type="text" readOnly value={CALENDAR_URL} onFocus={event => event.currentTarget.select()} className="min-w-0 flex-1 rounded-lg border border-stone-200 dark:border-stone-600 bg-stone-50 dark:bg-stone-900 px-3 py-2.5 text-sm text-stone-700 dark:text-stone-200" />
        <button type="button" onClick={copyLink} className="flex items-center justify-center gap-2 rounded-lg border border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 hover:bg-orange-100 dark:hover:bg-orange-900/50 px-4 py-2.5 text-sm font-semibold transition-colors">
          {copyStatus === 'Kalenderlink kopiert!' ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />} Link kopieren
        </button>
      </div>
      <p role="status" className="text-sm text-stone-600 dark:text-stone-300 mt-2">{copyStatus}</p>

      <details className="mt-5 border-t border-stone-200 dark:border-stone-700 pt-4 text-sm text-stone-600 dark:text-stone-300">
        <summary className="cursor-pointer font-semibold text-stone-800 dark:text-stone-100">So richtest du das Kalenderabo ein</summary>
        <div className="mt-4 grid sm:grid-cols-2 gap-5 leading-relaxed">
          <div>
            <h4 className="font-bold text-stone-800 dark:text-stone-100 mb-1">Apple Kalender (iPhone, iPad, Mac)</h4>
            <p>Öffne den Apple-Kalender über den Button und bestätige das Abo. Alternativ kannst du den Kalenderlink in der Kalender-App unter „Kalenderabonnement hinzufügen“ einfügen (am Mac unter „Ablage“ → „Neues Kalenderabonnement“).</p>
          </div>
          <div>
            <h4 className="font-bold text-stone-800 dark:text-stone-100 mb-1">Google Kalender (Android und Samsung)</h4>
            <p>Kopiere den Link und öffne Google Kalender am Computer. Wähle unter „Weitere Kalender“ die Option „Per URL“, füge den Link ein und bestätige. Das Abo erscheint anschließend auch in deiner Kalender-App.</p>
            <p className="mt-2">Wenn du Samsung Kalender nutzt, kannst du das Abo ebenfalls über dein Google-Konto anzeigen lassen. Aktiviere dazu die Kalendersynchronisierung des Google-Kontos und wähle den Fuchszunft-Kalender in der Samsung Kalender-App aus, sofern er dort verfügbar ist.</p>
          </div>
          <div className="sm:col-span-2">
            <h4 className="font-bold text-stone-800 dark:text-stone-100 mb-1">Outlook und andere Kalender</h4>
            <p>Füge den kopierten Link als Internetkalender bzw. Kalenderabonnement hinzu.</p>
          </div>
        </div>
      </details>
      <p className="mt-5 text-xs leading-relaxed text-stone-500 dark:text-stone-400">Das Abo umfasst alle kommenden Termine und die vergangenen 12 Monate. Deine Kalender-App aktualisiert es regelmäßig. Je nach Anbieter können Änderungen erst nach einigen Stunden oder am nächsten Tag sichtbar sein.</p>
    </section>
  );
};

export default CalendarSubscription;
