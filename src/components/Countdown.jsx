import React, { useState, useEffect, useMemo } from 'react';
import { termine } from '../data/termineData';

// Reine Funktion außerhalb der Komponente: wird nicht bei jedem Render neu
// erstellt und kann im Effect unten korrekt als Abhängigkeit geführt werden.
const calculateTimeLeft = (targetDate) => {
  const now = new Date().getTime();
  const distance = targetDate - now;

  if (distance < 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  return {
    days: Math.floor(distance / (1000 * 60 * 60 * 24)),
    hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((distance % (1000 * 60)) / 1000),
  };
};

const Countdown = () => {
  // Helfer-Funktion zum Parsen der Termine
  const parseDate = (t) => {
    const parts = t.datum.split('.');
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // Monate sind 0-basiert
    const year = parseInt(t.jahr, 10);
    const [hours, minutes] = t.zeit ? t.zeit.split(':').map(Number) : [0, 0];
    return new Date(year, month, day, hours, minutes);
  };

  const nextEvent = useMemo(() => {
    const now = new Date();
    const mapped = termine
      .map(t => ({ ...t, dateObj: parseDate(t) }))
      .filter(t => t.dateObj > now)
      .sort((a, b) => a.dateObj - b.dateObj);

    const nextHighlight = mapped.find(t => t.highlight);
    const nextZunftstube = mapped.find(
      t => t.titel === 'Zunftstube geöffnet' || t.ort === 'Zunftstube'
    );

    if (!nextHighlight && !nextZunftstube) {
      return mapped[0] || null;
    }

    if (nextHighlight && nextZunftstube) {
      return nextHighlight.dateObj <= nextZunftstube.dateObj ? nextHighlight : nextZunftstube;
    }

    return nextHighlight || nextZunftstube || null;
  }, []); // Nur beim Mounten berechnen (oder wenn sich termine ändern würde)

  // Wenn kein Termin mehr da ist dieses Jahr (Fallback)
  const targetDate = nextEvent
    ? nextEvent.dateObj.getTime()
    : new Date('2026-11-11T11:11:00').getTime(); // Fallback 11.11.

  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft(targetDate));

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetDate));
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  return (
    <div className="bg-stone-900/80 backdrop-blur-md text-white p-6 rounded-xl border border-orange-500/30 shadow-2xl max-w-2xl mx-auto mt-6 mb-0">
      <div className="text-center mb-3">
        <h3 className="text-orange-400 uppercase tracking-widest text-xs font-bold mb-1">
          {nextEvent ? 'Nächster Termin' : 'Vorschau'}
        </h3>
        <div className="text-xl md:text-2xl font-black text-stone-100 leading-tight">
          {nextEvent ? nextEvent.titel : 'Fasneteröffnung 11.11.'}
        </div>
        {nextEvent && (
          <div className="text-stone-400 text-sm mt-1">
             {nextEvent.datum}{nextEvent.jahr} &bull; {nextEvent.ort}{!nextEvent.zeit && ' • Uhrzeit folgt'}
          </div>
        )}
      </div>
      
      <div className="flex justify-center gap-4 md:gap-8 text-center">
        {[
          { label: 'Tage', value: timeLeft.days },
          { label: 'Std', value: timeLeft.hours },
          { label: 'Min', value: timeLeft.minutes },
          { label: 'Sek', value: timeLeft.seconds }
        ].map((item, idx) => (
          <div key={idx} className="flex flex-col">
            <span className="text-3xl md:text-5xl font-bold font-mono text-white">{item.value}</span>
            <span className="text-xs text-stone-400 uppercase mt-1">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Countdown;
