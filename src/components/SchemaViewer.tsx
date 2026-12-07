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
    <section className="bg-white border border-stone-200 rounded-lg overflow-hidden">
      <div className="px-4 py-3.5 bg-[#F5F2EB] border-b border-stone-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-blue-900 shrink-0" />
          <h3 className="text-sm font-semibold text-stone-900">Schema &amp; Sample Data</h3>
        </div>
        <button
          type="button"
          onClick={() => setShowAllTables((prev) => !prev)}
          className="text-[13px] font-semibold text-blue-900 hover:text-blue-950 transition-colors cursor-pointer whitespace-nowrap"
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
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[13px] font-mono transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-stone-900 text-white'
                    : 'bg-[#F5F2EB] text-stone-700 hover:bg-stone-200'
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
          <p className="text-[13px] text-stone-600 mb-2.5 leading-relaxed">
            {currentSchema.description}
          </p>
          <div className="border border-stone-200 rounded-md overflow-hidden">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead className="bg-[#FBF9F5] border-b border-stone-200">
                <tr>
                  <th className="px-3 py-2 font-semibold text-stone-700">Column</th>
                  <th className="px-3 py-2 font-semibold text-stone-700">Type</th>
                  <th className="px-3 py-2 font-semibold text-stone-700">Key</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-mono">
                {currentSchema.columns.map((col) => (
                  <tr key={col.name}>
                    <td className="px-3 py-2 text-stone-900 font-medium">{col.name}</td>
                    <td className="px-3 py-2 text-stone-500">{col.type}</td>
                    <td className="px-3 py-2 text-stone-600 font-sans">
                      {col.key === 'PK' && (
                        <span className="text-blue-900 font-medium">Primary Key</span>
                      )}
                      {col.key === 'FK' && (
                        <span className="text-stone-600">
                          FK <span className="font-mono text-stone-500">({col.references})</span>
                        </span>
                      )}
                      {!col.key && <span className="text-stone-400">—</span>}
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
            className="flex items-center gap-1.5 text-[13px] font-semibold text-stone-700 hover:text-stone-900 cursor-pointer"
          >
            {showSampleRows ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
            <span>Sample Rows ({currentSchema.name} · first 5 rows)</span>
          </button>

          {showSampleRows && (
            <div className="mt-2.5 border border-stone-200 rounded-md overflow-x-auto">
              {!engineReady || !sampleData ? (
                <div className="p-3 text-[13px] text-stone-500">Loading sample rows…</div>
              ) : (
                <table className="w-full text-left border-collapse text-[13px] font-mono tabular-nums">
                  <thead className="bg-[#FBF9F5] border-b border-stone-200">
                    <tr>
                      {sampleData.columns.map((col) => (
                        <th
                          key={col}
                          className="px-2.5 py-2 font-semibold text-stone-700 whitespace-nowrap"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {sampleData.rows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-[#FBF9F5]">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className="px-2.5 py-1.5 text-stone-700 whitespace-nowrap"
                          >
                            {cell === null ? (
                              <span className="text-stone-400 italic">NULL</span>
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
