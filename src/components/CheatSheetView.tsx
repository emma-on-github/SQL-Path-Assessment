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
    <div className="space-y-10">
      {/* Header & Execution Order Diagram */}
      <section className="bg-white border border-stone-200 rounded-lg p-7 sm:p-8 space-y-6">
        <div className="space-y-2 pb-5 border-b border-stone-200">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900 tracking-tight">
            SQL Reference &amp; Tiered Cheat Sheet
          </h1>
          <p className="text-base text-stone-600 max-w-2xl leading-relaxed">
            Copy-ready SQLite syntax patterns organised by skill tier, alongside the logical order
            in which SQL engines evaluate query clauses.
          </p>
        </div>

        {/* SQL Clause Execution Order */}
        <div className="space-y-3.5">
          <div className="text-sm font-semibold text-stone-800">
            SQL Clause Execution Order (Logical Evaluation Pipeline)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {SQL_EXECUTION_ORDER.map((item, idx) => (
              <div
                key={item.clause}
                className="p-4 rounded-md bg-[#FBF9F5] border border-stone-200 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-mono font-semibold text-blue-900 tabular-nums">
                    0{item.step}. {item.clause}
                  </span>
                  {idx < SQL_EXECUTION_ORDER.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-stone-400 hidden lg:inline" />
                  )}
                </div>
                <p className="text-sm text-stone-600 leading-relaxed">{item.purpose}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tiered Tabs + Snippets */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Cheat sheet skill tiers"
            className="inline-flex items-center gap-1 p-1 bg-[#EFECE5] border border-stone-200 rounded-lg"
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
                  className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {tier} SQL
                </button>
              );
            })}
          </div>
          <div className="text-sm text-stone-500">
            Showing {entries.length} {activeTier.toLowerCase()} patterns
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {entries.map((entry) => {
            const isCopied = copiedId === entry.id;
            return (
              <article
                key={entry.id}
                className="bg-white border border-stone-200 rounded-lg p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[13px] font-semibold text-blue-900">{entry.level}</div>
                      <h2 className="font-serif text-lg font-semibold text-stone-900 mt-0.5">
                        {entry.title}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(entry.id, entry.example)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] font-medium text-stone-700 bg-[#F5F2EB] hover:bg-stone-200 border border-stone-200 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Example</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-[15px] text-stone-600 leading-relaxed">{entry.summary}</p>

                  <div className="space-y-1.5">
                    <div className="text-[13px] font-semibold text-stone-700">Syntax Template</div>
                    <pre className="p-3.5 rounded-md bg-[#FBF9F5] border border-stone-200 text-stone-800 text-[13px] font-mono overflow-x-auto leading-relaxed">
                      <code>{entry.syntax}</code>
                    </pre>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[13px] font-semibold text-stone-700">
                      Bookshop Example
                    </div>
                    <pre className="p-3.5 rounded-md bg-stone-900 text-stone-100 text-[13px] font-mono overflow-x-auto leading-relaxed">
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
