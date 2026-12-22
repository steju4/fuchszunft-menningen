import React, { useState, useEffect } from 'react';
import { Clock, MapPin, Download, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { termine } from '../data/termineData';
import { buildTermineEventsJsonLd } from '../utils/eventSchema';
import { generateICS } from '../utils/calendar.js';
import CalendarSubscription from '../components/CalendarSubscription';

const AktuellesSection = () => {
  const [showAllPast, setShowAllPast] = useState(false);
  const [showAllFuture, setShowAllFuture] = useState(false);

  // Event-Structured-Data (schema.org), damit Google die Termine als
  // Rich Results (Datum, Ort) anzeigen kann.
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(buildTermineEventsJsonLd(termine));
    document.head.appendChild(script);
    return () => script.remove();
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Termine parsen und prüfen, ob sie in der Vergangenheit liegen
  const processedTermine = termine.map(termin => {
    const [tag, monat] = termin.datum.split('.');
    const date = new Date(parseInt(termin.jahr), parseInt(monat) - 1, parseInt(tag), 23, 59, 59);
    return { ...termin, isPast: date < today, dateObj: date };
  });

  const pastCount = processedTermine.filter(t => t.isPast).length;
  // Wir zeigen standardmäßig die letzten 2 vergangenen Termine an
  const pastToShow = 2;
  const hiddenPastCount = Math.max(0, pastCount - pastToShow);
  const futureCount = processedTermine.filter(t => !t.isPast).length;
  const futureToShow = 4;
  const hiddenFutureCount = Math.max(0, futureCount - futureToShow);

  const downloadICS = (content, filename) => {
      const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const exportAllToCalendar = () => {
    const content = generateICS(termine);
    downloadICS(content, 'Fuchszunft-Termine.ics');
  };

  const exportSingleToCalendar = (termin) => {
    const content = generateICS([termin]);
    downloadICS(content, `Termin_${termin.titel.replace(/\s+/g, '_')}.ics`);
  };

  const exportToPDF = async () => {
    const jsPDF = (await import('jspdf')).default;
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.text('Fuchszunft Menningen e.V.', 20, 20);
    doc.setFontSize(16);
    doc.text('Termine', 20, 35);
    doc.setFontSize(10);
    doc.text('Die wichtigsten Termine der Fuchszunft', 20, 45);
    
    // Linie
    doc.line(20, 50, 190, 50);
    
    let yPos = 65;
    
    termine.forEach((termin) => {
      doc.setFont(undefined, 'normal');
      doc.setFontSize(9);
      const descriptionLines = termin.desc ? doc.splitTextToSize(`Details: ${termin.desc}`, 170) : [];
      const entryHeight = descriptionLines.length ? 45 + (descriptionLines.length - 1) * 4 : 35;
      // Prüfen ob neue Seite nötig
      if (yPos + entryHeight > 280) {
        doc.addPage();
        yPos = 20;
      }
      
      // Datum und Wochentag
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text(`${termin.datum}${termin.jahr} (${termin.wtag})`, 20, yPos);
      
      // Titel
      doc.setFontSize(11);
      doc.setFont(undefined, 'bold');
      doc.text(termin.titel, 20, yPos + 8);
      
      // Zeit und Ort
      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      doc.text(`Zeit: ${termin.zeit || 'Uhrzeit folgt'}`, 20, yPos + 16);
      doc.text(`Ort: ${termin.ort}`, 20, yPos + 24);
      
      // Beschreibung falls vorhanden
      if (descriptionLines.length) {
        doc.setFontSize(9);
        doc.text(descriptionLines, 20, yPos + 32);
      }
      yPos += entryHeight;
      
      // Trennlinie
      doc.line(20, yPos - 5, 190, yPos - 5);
      yPos += 5;
    });
    
    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.text(`Fuchszunft Menningen e.V. | Seite ${i} von ${pageCount}`, 20, 290);
      doc.text('www.fuchszunft-menningen.de', 150, 290);
    }
    
    // PDF herunterladen
    doc.save('Fuchszunft-Termine.pdf');
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl animate-fadeIn">
      <div className="text-center mb-8">
        <h2 className="text-4xl font-bold text-stone-800 dark:text-stone-100 mb-4">Termine</h2>
        <p className="text-stone-600 dark:text-stone-300 text-lg">Die wichtigsten Termine auf einen Blick.</p>
      </div>

      <aside className="mb-12 rounded-2xl border border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/20 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex items-start gap-4 grow">
          <div className="shrink-0 rounded-xl bg-orange-100 dark:bg-orange-900/50 text-orange-600 dark:text-orange-400 p-3">
            <Calendar size={24} aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center flex-wrap gap-2 mb-1">
              <span className="inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold bg-orange-600 text-white">Neu</span>
              <h3 className="text-lg font-bold text-stone-800 dark:text-stone-100">Deine Fuchszunft-Termine im eigenen Kalender</h3>
            </div>
            <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-300">Abonniere unseren Kalender einmalig und erhalte neue Termine und Änderungen automatisch in deiner Kalender-App (Apple Kalender, Google Kalender, Samsung Kalender usw.).</p>
          </div>
        </div>
        <a href="#kalenderabo" className="shrink-0 inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white px-4 py-3 font-semibold transition-colors">
          Kalender abonnieren <ChevronDown size={18} aria-hidden="true" />
        </a>
      </aside>

      <div className="relative border-l-4 border-stone-200 dark:border-stone-700 ml-4 md:ml-8 space-y-8">
        {hiddenPastCount > 0 && !showAllPast && (
          <div className="relative pl-8 md:pl-12 group cursor-pointer" onClick={() => setShowAllPast(true)}>
            <div className="absolute left-[-16px] -translate-y-1/2 top-1/2 w-7 h-7 rounded-full border-4 border-white dark:border-stone-900 bg-stone-200 dark:bg-stone-700 flex items-center justify-center group-hover:bg-stone-300 dark:group-hover:bg-stone-600 transition-colors">
              <ChevronDown size={14} className="text-stone-500 dark:text-stone-400" />
            </div>
            <div className="bg-stone-50 dark:bg-stone-800/50 p-3 rounded-xl border border-dashed border-stone-200 dark:border-stone-700 text-center text-sm font-medium text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors">
              {hiddenPastCount} vergangene Termine anzeigen
            </div>
          </div>
        )}
        
        {processedTermine.map((termin, idx) => {
          const futureIndex = termin.isPast ? null : processedTermine.slice(0, idx + 1).filter(t => !t.isPast).length - 1;
          if (!showAllFuture && !termin.isPast && futureIndex >= futureToShow) {
             return null;
          }
          // Falls wir nicht alle vergangenen zeigen, blenden wir die ältesten aus
          if (!showAllPast && termin.isPast && idx < hiddenPastCount) {
             return null;
          }

          return (
          <div key={idx} className={`relative pl-8 md:pl-12 ${termin.isPast ? 'opacity-60 saturate-50' : ''}`}>
            {/* Dot */}
            <div className={`absolute left-[-14px] top-0 -mt-px w-6 h-6 rounded-full border-4 border-white dark:border-stone-900 ${termin.highlight && !termin.isPast ? 'bg-orange-600' : 'bg-stone-400 dark:bg-stone-600'}`}></div>
            
            <div className={`bg-white dark:bg-stone-800 rounded-xl border transition-all ${termin.isPast ? 'p-4 border-stone-100 dark:border-stone-700/50 shadow-none hover:bg-stone-50 dark:hover:bg-stone-800' : 'p-6 shadow-xs hover:shadow-md'} ${termin.highlight && !termin.isPast ? 'border-orange-200 dark:border-orange-800 bg-orange-50/30 dark:bg-orange-900/20' : 'border-stone-100 dark:border-stone-700'}`}>
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-2">
                <div className="grow">
                  <div className="flex items-baseline gap-2">
                    <span className={`font-bold ${termin.isPast ? 'text-xl' : 'text-2xl'} ${termin.highlight && !termin.isPast ? 'text-orange-600 dark:text-orange-500' : 'text-stone-700 dark:text-stone-300'}`}>
                      {termin.datum}
                    </span>
                    <span className="text-sm font-bold bg-stone-100 dark:bg-stone-700 px-2 py-0.5 rounded-sm text-stone-600 dark:text-stone-300">{termin.wtag}</span>
                    <span className="text-lg text-stone-400 dark:text-stone-500 font-normal hidden sm:inline">{termin.jahr}</span>
                  </div>
                  <h3 className={`font-bold text-stone-800 dark:text-stone-100 mt-1 ${termin.isPast ? 'text-lg text-stone-600 dark:text-stone-300' : 'text-xl'}`}>{termin.titel}</h3>
                </div>
                
                <div className="flex items-center gap-2 self-start md:self-start">
                  <div className={`flex items-center gap-2 text-stone-500 dark:text-stone-400 bg-white/50 dark:bg-stone-900/50 rounded-full whitespace-nowrap border border-stone-100 dark:border-stone-700 ${termin.isPast ? 'px-2 py-0.5 text-sm' : 'px-3 py-1'}`}>
                    <Clock size={termin.isPast ? 12 : 14} /> {termin.zeit || 'Uhrzeit folgt'}
                  </div>
                   {!termin.isPast && (
                     <button 
                      onClick={() => exportSingleToCalendar(termin)}
                      title="Diesen Termin in Kalender speichern"
                      className="p-2 rounded-full hover:bg-stone-100 dark:hover:bg-stone-700 text-stone-400 hover:text-green-600 dark:text-stone-500 dark:hover:text-green-400 transition-colors"
                     >
                      <Calendar size={20} />
                     </button>
                   )}
                </div>
              </div>
              
              <div className={`flex items-center gap-2 font-medium mt-2 ${termin.isPast ? 'text-stone-400 dark:text-stone-500 text-sm' : 'text-stone-600 dark:text-stone-300'}`}>
                <MapPin size={termin.isPast ? 14 : 16} className={termin.isPast ? "text-stone-400" : "text-orange-500"} /> {termin.ort}
              </div>
              
              {termin.desc && (
                <p className={`mt-3 italic border-t border-stone-200/50 dark:border-stone-700/50 pt-2 ${termin.isPast ? 'text-stone-400 dark:text-stone-500 text-xs' : 'text-stone-500 dark:text-stone-400 text-sm'}`}>
                  {termin.desc}
                </p>
              )}

              {termin.details?.items?.length > 0 && (
                <div className={`mt-3 border-t border-stone-200/50 dark:border-stone-700/50 pt-3 ${termin.isPast ? 'text-stone-500 dark:text-stone-500' : 'text-stone-700 dark:text-stone-300'}`}>
                  {termin.details.heading && (
                    <h4 className={`font-semibold mb-2 ${termin.isPast ? 'text-xs' : 'text-sm'}`}>
                      {termin.details.heading}
                    </h4>
                  )}
                  <ol className={`list-decimal pl-5 space-y-1 ${termin.isPast ? 'text-xs' : 'text-sm'}`}>
                    {termin.details.items.map((item, itemIndex) => (
                      <li key={`${termin.titel}-detail-${itemIndex}`}>{item}</li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </div>
        )})}

        {hiddenFutureCount > 0 && !showAllFuture && (
          <div className="relative pl-8 md:pl-12 group cursor-pointer" onClick={() => setShowAllFuture(true)}>
            <div className="absolute left-[-16px] -translate-y-1/2 top-1/2 w-7 h-7 rounded-full border-4 border-white dark:border-stone-900 bg-stone-200 dark:bg-stone-700 flex items-center justify-center group-hover:bg-stone-300 dark:group-hover:bg-stone-600 transition-colors">
              <ChevronDown size={14} className="text-stone-500 dark:text-stone-400" />
            </div>
            <div className="bg-stone-50 dark:bg-stone-800/50 p-3 rounded-xl border border-dashed border-stone-200 dark:border-stone-700 text-center text-sm font-medium text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors">
              {hiddenFutureCount} weitere kommende Termine anzeigen
            </div>
          </div>
        )}
        
        {hiddenPastCount > 0 && showAllPast && (
          <div className="relative pl-8 md:pl-12 group cursor-pointer" onClick={() => setShowAllPast(false)}>
            <div className="absolute left-[-16px] -translate-y-1/2 top-1/2 w-7 h-7 rounded-full border-4 border-white dark:border-stone-900 bg-stone-200 dark:bg-stone-700 flex items-center justify-center group-hover:bg-stone-300 dark:group-hover:bg-stone-600 transition-colors">
              <ChevronUp size={14} className="text-stone-500 dark:text-stone-400" />
            </div>
            <div className="bg-stone-50 dark:bg-stone-800/50 p-3 rounded-xl border border-dashed border-stone-200 dark:border-stone-700 text-center text-sm font-medium text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors">
              Ältere Termine einklappen
            </div>
          </div>
        )}

        {hiddenFutureCount > 0 && showAllFuture && (
          <div className="relative pl-8 md:pl-12 group cursor-pointer" onClick={() => setShowAllFuture(false)}>
            <div className="absolute left-[-16px] -translate-y-1/2 top-1/2 w-7 h-7 rounded-full border-4 border-white dark:border-stone-900 bg-stone-200 dark:bg-stone-700 flex items-center justify-center group-hover:bg-stone-300 dark:group-hover:bg-stone-600 transition-colors">
              <ChevronUp size={14} className="text-stone-500 dark:text-stone-400" />
            </div>
            <div className="bg-stone-50 dark:bg-stone-800/50 p-3 rounded-xl border border-dashed border-stone-200 dark:border-stone-700 text-center text-sm font-medium text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors">
              Kommende Termine einklappen
            </div>
          </div>
        )}
      </div>

      <CalendarSubscription />

      <div className="mt-6 text-center bg-stone-100 dark:bg-stone-800 p-8 rounded-xl">
        <h3 className="font-bold text-stone-800 dark:text-stone-100 mb-4">Termine herunterladen</h3>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            onClick={exportToPDF}
            className="text-orange-600 dark:text-orange-400 font-bold hover:underline flex items-center justify-center gap-2 transition-colors hover:text-orange-800 dark:hover:text-orange-300 bg-white dark:bg-stone-700 px-4 py-2 rounded-lg border border-orange-200 dark:border-orange-800 hover:bg-orange-50 dark:hover:bg-orange-900/30 shadow-xs"
          >
            <Download size={18} /> Als PDF herunterladen
          </button>
          <button 
            onClick={exportAllToCalendar}
            className="text-green-600 dark:text-green-400 font-bold hover:underline flex items-center justify-center gap-2 transition-colors hover:text-green-800 dark:hover:text-green-300 bg-white dark:bg-stone-700 px-4 py-2 rounded-lg border border-green-200 dark:border-green-800 hover:bg-green-50 dark:hover:bg-green-900/30 shadow-xs"
          >
            <Calendar size={18} /> Einmaliger Kalenderimport
          </button>
        </div>
        <p className="text-xs text-stone-500 dark:text-stone-400 mt-3">
          Der einmalige Import wird bei späteren Terminänderungen nicht automatisch aktualisiert.
        </p>
      </div>
    </div>
  );
};

export default AktuellesSection;
