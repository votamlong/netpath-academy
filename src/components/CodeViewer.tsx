import { useState } from 'react';
import { Check, Copy, FileCode2, Info } from 'lucide-react';
import type { CodeExampleTab } from '../types/curriculum';

interface CodeViewerProps {
  examples: CodeExampleTab[];
}

export function CodeViewer({ examples }: CodeViewerProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  if (!examples.length) return null;
  const active = examples[selectedIdx] || examples[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(active.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const lines = active.code.split('\n');

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 overflow-hidden shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-slate-100 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5">
          <FileCode2 className="w-4 h-4 text-sky-500 mr-1" />
          {examples.map((tab, idx) => (
            <button
              key={tab.language + tab.filename}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                idx === selectedIdx
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 hidden sm:inline">{active.filename}</span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-500 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Đã chép' : 'Copy code'}
          </button>
        </div>
      </div>

      <div className="bg-slate-950 text-slate-100 overflow-x-auto p-4 font-mono text-xs sm:text-sm leading-relaxed">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, i) => (
              <tr key={i} className="hover:bg-slate-900/70">
                <td className="select-none pr-4 text-right text-slate-500 w-8 align-top">{i + 1}</td>
                <td className="whitespace-pre text-sky-100">{line || ' '}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {active.lineNotes.length > 0 && (
        <div className="p-4 bg-slate-50 dark:bg-slate-900/70 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400 mb-2.5">
            <Info className="w-3.5 h-3.5" />
            Giải thích từng đoạn code
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {active.lineNotes.map((note, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800"
              >
                <span className="shrink-0 px-2 py-0.5 rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-300 font-mono text-xs font-semibold">
                  Dòng {note.lines}
                </span>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{note.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
