import React from 'react';
import { Download, FileText } from 'lucide-react';

const downloadFiles = import.meta.glob('../assets/downloads/*.{pdf,docx}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const documents = [
  {
    title: 'Mitgliedsantrag',
    description: 'Antrag auf Mitgliedschaft in der Fuchszunft Menningen e.V.',
    filename: 'Mitgliedsantrag',
  },
  {
    title: 'SEPA-Lastschriftmandat',
    description: 'Formular für den Einzug der Mitgliedsbeiträge per Lastschrift.',
    filename: 'Einzugermächtigung A5',
  },
];

const formats = [
  { extension: 'pdf', label: 'PDF' },
  { extension: 'docx', label: 'Word' },
];

const DownloadsSection = () => (
  <div className="container mx-auto px-4 py-12 max-w-5xl animate-fadeIn">
    <h1 className="text-4xl font-bold text-stone-800 dark:text-stone-100 mb-4 text-center">Downloads</h1>
    <p className="text-stone-600 dark:text-stone-300 text-center mb-12">
      Hier findest du Formulare und Dokumente rund um die Fuchszunft Menningen.
    </p>

    <div className="grid md:grid-cols-2 gap-6">
      {documents.map(document => {
        const availableFiles = formats.map(format => {
          const filename = `${document.filename}.${format.extension}`;
          return { ...format, filename, url: downloadFiles[`../assets/downloads/${filename}`] };
        }).filter(file => file.url);

        return (
          <article key={document.filename} className="flex flex-col bg-white dark:bg-stone-800 rounded-2xl p-6 sm:p-8 border border-stone-200 dark:border-stone-700 shadow-xs">
            <div className="flex items-start gap-4 mb-6">
              <div className="shrink-0 rounded-xl bg-orange-100 dark:bg-orange-900/30 p-3 text-orange-600 dark:text-orange-400">
                <FileText size={28} aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-stone-800 dark:text-stone-100 mb-2">{document.title}</h2>
                <p className="text-stone-600 dark:text-stone-300">{document.description}</p>
              </div>
            </div>

            <div className="mt-auto flex flex-wrap gap-3">
              {availableFiles.length > 0 ? (
                availableFiles.map(file => (
                  <a
                    key={file.filename}
                    href={file.url}
                    download={file.filename}
                    aria-label={`${document.title} als ${file.label} herunterladen`}
                    className="inline-flex items-center gap-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-medium px-5 py-3 transition-colors"
                  >
                    <Download size={18} aria-hidden="true" /> {file.label} (.{file.extension}) herunterladen
                  </a>
                ))
              ) : (
                <p className="text-sm font-medium text-stone-500 dark:text-stone-400">Dokument folgt in Kürze</p>
              )}
            </div>
          </article>
        );
      })}
    </div>
  </div>
);

export default DownloadsSection;
