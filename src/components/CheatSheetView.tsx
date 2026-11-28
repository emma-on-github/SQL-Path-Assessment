import { useState } from 'react';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { CHEAT_SHEET_ENTRIES, SQL_EXECUTION_ORDER } from '../data/cheatSheet';
import { SkillLevel } from '../types/sql';

const TIERS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export function CheatSheetView() {
  const [activeTier, setActiveTier] = useState<SkillLevel>('Beginner');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const entries = CHEAT_SHEET_ENTRIES.filter((entry) => entry.level === activeTier);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 1800);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Execution Order Diagram */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            SQL Reference &amp; Tiered Cheat Sheet
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Copy-ready SQLite syntax patterns organised by skill tier, alongside the logical order
            in which SQL engines evaluate query clauses.
          </p>
        </div>

        {/* SQL Clause Execution Order */}
        <div className="pt-2 space-y-3">
          <div className="text-xs font-semibold text-slate-800">
            SQL Clause Execution Order (Logical Evaluation Pipeline)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {SQL_EXECUTION_ORDER.map((item, idx) => (
              <div
                key={item.clause}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-blue-700 tabular-nums">
                    0{item.step}. {item.clause}
                  </span>
                  {idx < SQL_EXECUTION_ORDER.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 hidden lg:inline" />
                  )}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{item.purpose}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tiered Tabs + Snippets */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Cheat sheet skill tiers"
            className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl"
          >
            {TIERS.map((tier) => {
              const isSelected = activeTier === tier;
              return (
                <button
                  key={tier}
                  role="tab"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => setActiveTier(tier)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tier} SQL
                </button>
              );
            })}
          </div>
          <div className="text-xs text-slate-500">
            Showing {entries.length} {activeTier.toLowerCase()} patterns
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {entries.map((entry) => {
            const isCopied = copiedId === entry.id;
            return (
              <article
                key={entry.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-medium text-blue-700">{entry.level}</div>
                      <h2 className="text-base font-bold text-slate-900 mt-0.5">{entry.title}</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(entry.id, entry.example)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy Example
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {entry.summary}
                  </p>

                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-slate-700">Syntax Template</div>
                    <pre className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-xs font-mono overflow-x-auto leading-relaxed">
                      <code>{entry.syntax}</code>
                    </pre>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-slate-700">Bookshop Example</div>
                    <pre className="p-3 rounded-lg bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                      <code>{entry.example}</code>
                    </pre>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
