/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Medicine, HealthCentre } from '../types';
import { useLanguage } from './LanguageContext';
import { Search, Plus, Minus, Download, ShieldAlert, AlertTriangle } from 'lucide-react';

interface InventoryManagerProps {
  medicines: Medicine[];
  healthCentres: HealthCentre[];
  onAdjustStock: (id: string, adjustment: number) => void;
  activeCentreId: string;
}

export const InventoryManager: React.FC<InventoryManagerProps> = ({
  medicines,
  healthCentres,
  onAdjustStock,
  activeCentreId
}) => {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [adjustmentId, setAdjustmentId] = useState<string | null>(null);
  const [adjustAmount, setAdjustAmount] = useState('100');

  // Filter medicines based on search, category, and health centre
  const filteredMedicines = medicines.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          m.category.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          m.batchNo.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || m.category === selectedCategory;
    const matchesCentre = activeCentreId === 'hc-all' || m.healthCentreId === activeCentreId;

    return matchesSearch && matchesCategory && matchesCentre;
  });

  const categories = ['All', ...new Set(medicines.map(m => m.category))];

  const handleExportCSV = () => {
    // Generate CSV content
    const headers = ['Medicine Name,Category,Batch No,Expiry Date,Current Stock,Safety Threshold,ML Forecasted Demand,Health Facility'];
    const rows = filteredMedicines.map(m => {
      const facility = healthCentres.find(hc => hc.id === m.healthCentreId)?.name || 'Unknown';
      return `"${m.name}","${m.category}","${m.batchNo}","${m.expiryDate}",${m.stock},${m.threshold},${m.predictedDemand},"${facility}"`;
    });
    
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Medicine_Inventory_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAdjustSubmit = (id: string, isAdd: boolean) => {
    const amount = parseInt(adjustAmount, 10);
    if (isNaN(amount) || amount <= 0) return;
    
    onAdjustStock(id, isAdd ? amount : -amount);
    setAdjustmentId(null);
    setAdjustAmount('100');
  };

  return (
    <div id="medicine-inventory-manager" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-6">
      
      {/* Search & Export header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-sans font-semibold text-slate-800 text-sm tracking-tight">
            Real-Time Pharmacy Ledger &amp; Expiry Monitor
          </h3>
          <p className="text-xs text-slate-500 font-sans mt-0.5">
            Displays stocks across facilities. Out of stock risks are highlighted based on local Random Forest predictions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-sans font-semibold py-2 px-3.5 rounded-xl border border-slate-200 hover:border-slate-300 transition-all flex items-center gap-1.5 active:scale-95 select-none"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter Controls row */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 font-sans">
        <div className="sm:col-span-8 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full bg-slate-50 border border-slate-100 focus:border-emerald-500 focus:bg-white text-xs pl-10 pr-4 py-2.5 rounded-xl focus:outline-none transition-all text-slate-700"
          />
        </div>

        <div className="sm:col-span-4">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-slate-50 border border-slate-100 focus:border-emerald-500 focus:bg-white text-xs py-2.5 px-3.5 rounded-xl focus:outline-none transition-all text-slate-700"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Drug Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid of items */}
      <div className="overflow-x-auto border border-slate-100 rounded-xl">
        <table className="w-full text-left border-collapse text-xs font-sans">
          <thead>
            <tr className="bg-slate-50 text-slate-400 font-semibold border-b border-slate-100">
              <th className="py-3 px-4">Medicine Item</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Batch No</th>
              <th className="py-3 px-4">Facility</th>
              <th className="py-3 px-4">Expiry Date</th>
              <th className="py-3 px-4 text-right">Current Stock</th>
              <th className="py-3 px-4 text-right">ML Forecasted (7d)</th>
              <th className="py-3 px-4 text-center">Stock Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-slate-600">
            {filteredMedicines.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400">
                  No medicine stock records found matching filters.
                </td>
              </tr>
            ) : (
              filteredMedicines.map((med) => {
                const isLowStock = med.stock <= med.threshold;
                const centreName = healthCentres.find(hc => hc.id === med.healthCentreId)?.name || 'Unknown';
                
                // Expiry warnings
                const expiryDate = new Date(med.expiryDate);
                const isNearExpiry = expiryDate.getTime() - Date.now() < (30 * 24 * 60 * 60 * 1000); // 30 days

                return (
                  <tr key={med.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      <div className="flex items-center gap-1.5">
                        <span>{med.name}</span>
                        {isLowStock && (
                          <span className="text-rose-500" title="Safety Stock Alert">
                            <AlertTriangle className="h-3.5 w-3.5" />
                          </span>
                        )}
                        {isNearExpiry && (
                          <span className="text-amber-500" title="Near Expiry Alert">
                            <ShieldAlert className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">{med.category}</td>
                    <td className="py-3.5 px-4 font-mono text-[10px] text-slate-400">{med.batchNo}</td>
                    <td className="py-3.5 px-4 text-slate-500 truncate max-w-[120px]" title={centreName}>
                      {centreName}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                        isNearExpiry ? 'bg-amber-50 text-amber-700 border border-amber-100 font-semibold' : 'text-slate-500'
                      }`}>
                        {med.expiryDate}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold">
                      <span className={isLowStock ? 'text-rose-600 font-bold' : 'text-slate-800'}>
                        {med.stock.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-slate-400 block font-normal">
                        Min: {med.threshold}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="text-emerald-600 font-semibold flex items-center justify-end gap-1">
                        {med.predictedDemand.toLocaleString()}
                        <span className="text-[9px] bg-emerald-50 text-emerald-600 font-bold px-1 rounded">
                          RF
                        </span>
                      </span>
                      <span className="text-[9px] text-slate-400 block">
                        Weekly projected
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {adjustmentId === med.id ? (
                        <div className="flex items-center justify-center gap-1.5">
                          <input
                            type="number"
                            value={adjustAmount}
                            onChange={(e) => setAdjustAmount(e.target.value)}
                            className="w-16 bg-slate-50 border border-slate-200 text-xs text-center py-1 rounded focus:outline-none text-slate-800"
                            min="1"
                          />
                          <button
                            onClick={() => handleAdjustSubmit(med.id, false)}
                            className="bg-red-50 hover:bg-red-100 text-red-600 p-1 rounded"
                            title="Subtract Stock"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => handleAdjustSubmit(med.id, true)}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 p-1 rounded"
                            title="Add Stock"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => setAdjustmentId(null)}
                            className="text-slate-400 hover:text-slate-600 text-[10px] ml-1"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setAdjustmentId(med.id)}
                          className="bg-slate-900 hover:bg-emerald-600 text-white text-[10px] font-sans font-medium py-1 px-2.5 rounded-lg transition-all active:scale-95"
                        >
                          {t('adjustStock')}
                        </button>
                      )}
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
