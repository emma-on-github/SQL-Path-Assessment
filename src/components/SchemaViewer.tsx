import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, Database, Table2 } from 'lucide-react';
import { TABLE_SCHEMAS } from '../data/database';
import { executeSqlQuery } from '../lib/sqlEngine';
import { QueryResult } from '../types/sql';

interface SchemaViewerProps {
  activeTables: string[];
  engineReady: boolean;
}

export function SchemaViewer({ activeTables, engineReady }: SchemaViewerProps) {
  const [showAllTables, setShowAllTables] = useState(false);
  const [selectedTable, setSelectedTable] = useState<string>(activeTables[0] ?? 'customers');
  const [sampleData, setSampleData] = useState<QueryResult | null>(null);
  const [showSampleRows, setShowSampleRows] = useState(true);

  useEffect(() => {
    if (activeTables.length > 0 && !activeTables.includes(selectedTable) && !showAllTables) {
      setSelectedTable(activeTables[0]);
    }
  }, [activeTables, selectedTable, showAllTables]);

  useEffect(() => {
    let cancelled = false;
    if (!engineReady || !selectedTable) {
      return;
    }

    executeSqlQuery(`SELECT * FROM ${selectedTable} LIMIT 5;`).then((res) => {
      if (!cancelled) {
        setSampleData(res);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [selectedTable, engineReady]);

  const visibleTables = showAllTables
    ? TABLE_SCHEMAS
    : TABLE_SCHEMAS.filter((t) => activeTables.includes(t.name));

  const currentSchema =
    TABLE_SCHEMAS.find((t) => t.name === selectedTable) ?? visibleTables[0] ?? TABLE_SCHEMAS[0];

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-blue-700 shrink-0" />
          <h3 className="text-sm font-semibold text-slate-900">Schema &amp; Sample Data</h3>
        </div>
        <button
          type="button"
          onClick={() => setShowAllTables((prev) => !prev)}
          className="text-xs font-medium text-blue-700 hover:text-blue-900 transition-colors cursor-pointer whitespace-nowrap"
        >
          {showAllTables ? 'Show Active Tables Only' : `View All ${TABLE_SCHEMAS.length} Tables`}
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Table selector tabs */}
        <div className="flex flex-wrap gap-1.5">
          {visibleTables.map((table) => {
            const isSelected = currentSchema.name === table.name;
            return (
              <button
                key={table.name}
                type="button"
                onClick={() => setSelectedTable(table.name)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Table2 className="w-3.5 h-3.5 shrink-0" />
                {table.name}
              </button>
            );
          })}
        </div>

        {/* Selected table column definitions */}
        <div>
          <p className="text-xs text-slate-600 mb-2.5">{currentSchema.description}</p>
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-3 py-1.5 font-semibold text-slate-700">Column</th>
                  <th className="px-3 py-1.5 font-semibold text-slate-700">Type</th>
                  <th className="px-3 py-1.5 font-semibold text-slate-700">Key</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {currentSchema.columns.map((col) => (
                  <tr key={col.name}>
                    <td className="px-3 py-1.5 text-slate-900 font-medium">{col.name}</td>
                    <td className="px-3 py-1.5 text-slate-500">{col.type}</td>
                    <td className="px-3 py-1.5 text-slate-600 font-sans">
                      {col.key === 'PK' && (
                        <span className="text-blue-700 font-medium">Primary Key</span>
                      )}
                      {col.key === 'FK' && (
                        <span className="text-slate-600">
                          FK <span className="font-mono text-slate-500">({col.references})</span>
                        </span>
                      )}
                      {!col.key && <span className="text-slate-400">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Collapsible sample rows */}
        <div>
          <button
            type="button"
            onClick={() => setShowSampleRows((prev) => !prev)}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
          >
            {showSampleRows ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
            Sample Rows ({currentSchema.name} · first 5 rows)
          </button>

          {showSampleRows && (
            <div className="mt-2 border border-slate-200 rounded-lg overflow-x-auto">
              {!engineReady || !sampleData ? (
                <div className="p-3 text-xs text-slate-500">Loading sample rows…</div>
              ) : (
                <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      {sampleData.columns.map((col) => (
                        <th
                          key={col}
                          className="px-2.5 py-1.5 font-semibold text-slate-700 whitespace-nowrap"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sampleData.rows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className="px-2.5 py-1.5 text-slate-700 whitespace-nowrap"
                          >
                            {cell === null ? (
                              <span className="text-slate-400 italic">NULL</span>
                            ) : (
                              String(cell)
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
