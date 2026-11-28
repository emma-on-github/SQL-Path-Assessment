import React, { useRef, useState } from 'react';
import { CheckCircle2, HelpCircle, Play, RotateCcw, XCircle } from 'lucide-react';
import { QueryResult, ValidationResult } from '../types/sql';
import { ResultTable } from './ResultTable';

interface SqlSandboxProps {
  query: string;
  onQueryChange: (value: string) => void;
  onRun: () => void;
  onReset: () => void;
  isRunning: boolean;
  engineReady: boolean;
  userResult: QueryResult | null;
  expectedResult?: QueryResult | null;
  validation?: ValidationResult | null;
  hint?: string;
  showExpectedOutput?: boolean;
  runLabel?: string;
}

export function SqlSandbox({
  query,
  onQueryChange,
  onRun,
  onReset,
  isRunning,
  engineReady,
  userResult,
  expectedResult = null,
  validation = null,
  hint,
  showExpectedOutput = true,
  runLabel = 'Run SQL Query',
}: SqlSandboxProps) {
  const [hintOpen, setHintOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (engineReady && !isRunning) {
        onRun();
      }
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = `${query.slice(0, start)}  ${query.slice(end)}`;
      onQueryChange(updated);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + 2;
          textareaRef.current.selectionEnd = start + 2;
        }
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Editor Card */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-900">
        <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono font-medium text-slate-200">query.sql</span>
            <span className="text-xs text-slate-400 hidden sm:inline">
              Tab to indent · Ctrl/Cmd + Enter to run
            </span>
          </div>

          <div className="flex items-center gap-2">
            {hint && (
              <button
                type="button"
                onClick={() => setHintOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {hintOpen ? 'Hide Hint' : 'Show Hint'}
              </button>
            )}
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Query
            </button>
            <button
              type="button"
              disabled={!engineReady || isRunning}
              onClick={onRun}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              {isRunning ? 'Running…' : runLabel}
            </button>
          </div>
        </div>

        <textarea
          ref={textareaRef}
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          aria-label="SQL query editor"
          rows={9}
          className="sql-editor w-full p-4 bg-slate-900 text-slate-100 text-sm leading-relaxed focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 resize-y"
          placeholder="Write your SQL query here..."
        />
      </div>

      {/* Optional Hint Disclosure */}
      {hint && hintOpen && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-sm leading-relaxed">
          <span className="font-semibold block text-xs uppercase tracking-wide text-amber-800 mb-1">
            Hint
          </span>
          {hint}
        </div>
      )}

      {/* Validation Feedback Banner */}
      {validation && (
        <div
          className={`p-3.5 rounded-xl border flex items-start gap-2.5 text-sm ${
            validation.passed
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-rose-50 border-rose-200 text-rose-950'
          }`}
        >
          {validation.passed ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
          )}
          <div>
            <span className="font-semibold mr-1.5">
              {validation.passed ? 'Output Verified:' : 'Not Quite Yet:'}
            </span>
            <span>{validation.reason}</span>
          </div>
        </div>
      )}

      {/* Result Tables */}
      <div
        className={`grid gap-4 ${
          showExpectedOutput ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        <ResultTable
          title="Query Results"
          result={userResult}
          isLoading={isRunning}
          emptyMessage="Click Run SQL Query (or press Ctrl/Cmd + Enter) to execute locally."
        />
        {showExpectedOutput && (
          <ResultTable
            title="Expected Output"
            result={expectedResult}
            emptyMessage="Loading expected output…"
          />
        )}
      </div>
    </div>
  );
}
