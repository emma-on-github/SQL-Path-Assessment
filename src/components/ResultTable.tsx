import { QueryResult } from '../types/sql';

interface ResultTableProps {
  title: string;
  result: QueryResult | null;
  emptyMessage?: string;
  isLoading?: boolean;
}

export function ResultTable({
  title,
  result,
  emptyMessage = 'Run your SQL query to inspect the output table.',
  isLoading = false,
}: ResultTableProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
        <span className="text-xs font-semibold text-slate-800 whitespace-nowrap">{title}</span>
        {result && !result.error && (
          <span className="text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
            {result.rows.length} {result.rows.length === 1 ? 'row' : 'rows'} ·{' '}
            {result.columns.length} {result.columns.length === 1 ? 'col' : 'cols'} ·{' '}
            {result.executionTimeMs} ms
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="p-6 text-xs text-slate-500">Executing query in SQLite WebAssembly…</div>
      ) : !result ? (
        <div className="p-6 text-xs text-slate-500">{emptyMessage}</div>
      ) : result.error ? (
        <div className="p-4 bg-rose-50/70 text-rose-800 text-xs font-mono leading-relaxed">
          <span className="font-semibold font-sans block mb-1 text-rose-900">SQL Error</span>
          {result.error}
        </div>
      ) : result.columns.length === 0 ? (
        <div className="p-6 text-xs text-slate-500">
          Statement executed with no tabular rows returned.
        </div>
      ) : (
        <div className="overflow-x-auto max-h-72">
          <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
            <thead className="bg-slate-50 sticky top-0 border-b border-slate-200">
              <tr>
                {result.columns.map((col, idx) => (
                  <th
                    key={`${col}-${idx}`}
                    className="px-3 py-2 font-semibold text-slate-700 whitespace-nowrap border-r border-slate-100 last:border-r-0"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={result.columns.length}
                    className="px-3 py-4 text-slate-500 font-sans text-center"
                  >
                    0 rows matched this query.
                  </td>
                </tr>
              ) : (
                result.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/80 transition-colors">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className="px-3 py-2 text-slate-800 whitespace-nowrap border-r border-slate-100 last:border-r-0"
                      >
                        {cell === null ? (
                          <span className="text-slate-400 italic">NULL</span>
                        ) : (
                          String(cell)
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
