import React, { useState } from 'react';
import { Table, MousePointerClick } from 'lucide-react';

const ToggleableChartCard = ({ title, icon: Icon, data, columns, children, heightClass = "h-72" }) => {
  const [showData, setShowData] = useState(false);

  return (
    <div className="glass-panel rounded-xl p-6 relative group transition-all duration-300">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          {Icon && <Icon className="text-blue-400" size={20} />}
          {title}
        </h3>
        <button 
          onClick={() => setShowData(!showData)}
          className="p-1.5 rounded-md bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors flex items-center gap-2 border border-slate-700/50"
          title={showData ? "View Chart" : "View Raw Data"}
        >
          {showData ? <MousePointerClick size={16} /> : <Table size={16} />}
          <span className="text-xs font-medium pr-1 hidden sm:inline-block">
            {showData ? 'Show Graph' : 'Show Data'}
          </span>
        </button>
      </div>

      <div className={`${heightClass} transition-all duration-300`}>
        {showData ? (
          <div className="w-full h-full overflow-auto custom-scrollbar bg-slate-900/40 rounded-lg border border-slate-700/30">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="text-xs uppercase bg-slate-800/60 text-slate-400 sticky top-0 z-10 backdrop-blur-sm">
                <tr>
                  {columns.map((col, idx) => (
                    <th key={idx} className="px-4 py-3 font-semibold tracking-wider border-b border-slate-700/50">
                      {col.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((row, rowIdx) => (
                  <tr key={rowIdx} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                    {columns.map((col, colIdx) => (
                      <td key={colIdx} className="px-4 py-3 whitespace-nowrap">
                        {col.render ? col.render(row) : row[col.accessor]}
                      </td>
                    ))}
                  </tr>
                ))}
                {data.length === 0 && (
                  <tr>
                    <td colSpan={columns.length} className="px-4 py-8 text-center text-slate-500 italic">
                      No data available to display.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="w-full h-full animate-fade-in">
            {children}
          </div>
        )}
      </div>
    </div>
  );
};

export default ToggleableChartCard;
