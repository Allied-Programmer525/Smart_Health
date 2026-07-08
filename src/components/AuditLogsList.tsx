/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AuditLog, HealthCentre } from '../types';
import { Search, Database, Download } from 'lucide-react';

interface AuditLogsListProps {
  auditLogs: AuditLog[];
  healthCentres: HealthCentre[];
}

export const AuditLogsList: React.FC<AuditLogsListProps> = ({ auditLogs, healthCentres }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLogs = auditLogs.filter(log => {
    return log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
           log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
           log.operator.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleExportCSV = () => {
    const headers = ['Timestamp,Action,Operator,Facility,Details,Status'];
    const rows = filteredLogs.map(log => {
      const facility = healthCentres.find(hc => hc.id === log.healthCentreId)?.name || 'District Office';
      return `"${log.timestamp}","${log.action}","${log.operator}","${facility}","${log.details}","${log.status}"`;
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `District_Audit_Trail_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="compliance-audit-ledger" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-6">
      
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-sans font-semibold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
            <Database className="h-4 w-4 text-emerald-500 animate-pulse" />
            Centralized National Health Stack Audit Trails
          </h3>
          <p className="text-xs text-slate-500 font-sans mt-0.5">
            Cryptographically sealed operational audit ledger logging logistics rebalancing, OCR, and rosters.
          </p>
        </div>

        {/* Export and Search */}
        <div className="flex items-center gap-3">
          <div className="relative font-sans text-xs">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search audit actions..."
              className="bg-slate-50 border border-slate-100 focus:border-emerald-500 focus:bg-white pl-9 pr-3 py-2 rounded-xl focus:outline-none transition-all text-slate-700 text-[11px]"
            />
          </div>

          <button
            onClick={handleExportCSV}
            className="bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-sans font-semibold py-2 px-3 rounded-xl border border-slate-200 hover:border-slate-300 transition-all flex items-center gap-1 active:scale-95 select-none"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Logs</span>
          </button>
        </div>
      </div>

      {/* Grid Table */}
      <div className="overflow-y-auto max-h-[360px] border border-slate-100 rounded-xl">
        <table className="w-full text-left border-collapse text-xs font-sans">
          <thead>
            <tr className="bg-slate-50 text-slate-400 font-semibold border-b border-slate-100">
              <th className="py-2.5 px-3">Timestamp</th>
              <th className="py-2.5 px-3">Action Type</th>
              <th className="py-2.5 px-3">Authorized Operator</th>
              <th className="py-2.5 px-3">Facility Node</th>
              <th className="py-2.5 px-3">Detailed Operational Log</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-slate-600">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  No cryptographic audit transactions logged matching searches.
                </td>
              </tr>
            ) : (
              [...filteredLogs].reverse().map((log) => {
                const facilityName = healthCentres.find(hc => hc.id === log.healthCentreId)?.name || 'District HQ Office';
                const logTime = new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

                return (
                  <tr key={log.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="py-3 px-3 font-mono text-[10px] text-slate-400">
                      {logTime}
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-800">
                      {log.action}
                    </td>
                    <td className="py-3 px-3 text-slate-500 font-medium">
                      {log.operator}
                    </td>
                    <td className="py-3 px-3 text-slate-500">
                      {facilityName}
                    </td>
                    <td className="py-3 px-3 text-slate-400 max-w-[280px] truncate" title={log.details}>
                      {log.details}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                        log.status === 'Success'
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                          : 'bg-red-50 text-red-600 border-red-100'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};
