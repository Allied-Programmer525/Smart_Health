/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Bed, HealthCentre } from '../types';
import { useLanguage } from './LanguageContext';
import { BedDouble, Check, LogOut, Loader2, Sparkles } from 'lucide-react';

interface BedDashboardProps {
  beds: Bed[];
  healthCentres: HealthCentre[];
  onDischargePatient: (id: string) => void;
  activeCentreId: string;
}

export const BedDashboard: React.FC<BedDashboardProps> = ({
  beds,
  healthCentres,
  onDischargePatient,
  activeCentreId
}) => {
  const { t } = useLanguage();
  const [dischargingId, setDischargingId] = useState<string | null>(null);

  // Filter beds based on active hospital centre
  const filteredBeds = beds.filter(b => activeCentreId === 'hc-all' || b.healthCentreId === activeCentreId);

  const activeCentreName = healthCentres.find(hc => hc.id === activeCentreId)?.name || 'Kalyanpur District Hub';

  const handleDischarge = async (id: string) => {
    setDischargingId(id);
    // Simulate tiny clinical logging wait
    setTimeout(() => {
      onDischargePatient(id);
      setDischargingId(null);
    }, 600);
  };

  const getWardColor = (type: 'General' | 'ICU' | 'Maternity' | 'Pediatric') => {
    if (type === 'ICU') return 'bg-red-50 text-red-600 border-red-100';
    if (type === 'Maternity') return 'bg-pink-50 text-pink-600 border-pink-100';
    if (type === 'Pediatric') return 'bg-cyan-50 text-cyan-600 border-cyan-100';
    return 'bg-emerald-50 text-emerald-600 border-emerald-100';
  };

  const totalCapacity = filteredBeds.length;
  const occupiedCount = filteredBeds.filter(b => b.occupied).length;
  const availableCount = totalCapacity - occupiedCount;

  return (
    <div id="bed-allocation-dashboard" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-6">
      
      {/* Header and Aggregate Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-sans font-semibold text-slate-800 text-sm tracking-tight">
            Bed Availability grid - {activeCentreName}
          </h3>
          <p className="text-xs text-slate-500 font-sans mt-0.5">
            Real-time visual map of inpatient beds (General Ward, ICU, Maternity, Pediatrics).
          </p>
        </div>

        {/* Aggregates */}
        <div className="flex items-center gap-5 text-xs font-sans text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block border border-white"></span>
            <span>{availableCount} Available</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block border border-white"></span>
            <span>{occupiedCount} Occupied</span>
          </div>
          <div className="bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100 font-semibold text-slate-800">
            Total Capacity: {totalCapacity} beds
          </div>
        </div>
      </div>

      {/* Grid of beds */}
      {filteredBeds.length === 0 ? (
        <div className="text-center py-10 text-slate-400 text-xs font-sans">
          No inpatient beds configured for this specific district location.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredBeds.map((bed) => (
            <div
              key={bed.id}
              className={`border rounded-2xl p-4.5 flex flex-col justify-between gap-4 transition-all ${
                bed.occupied
                  ? 'bg-slate-50/50 border-slate-200'
                  : 'bg-white border-slate-100 hover:border-slate-200 hover:shadow-sm'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-[10px] text-slate-400 block">BED NO</span>
                  <span className="font-sans font-bold text-slate-800 text-sm">{bed.number}</span>
                </div>

                <span className={`text-[9px] font-sans font-bold px-2 py-0.5 rounded border uppercase tracking-wide ${getWardColor(bed.type)}`}>
                  {bed.type}
                </span>
              </div>

              {/* Patient Occupancy details */}
              {bed.occupied ? (
                <div className="space-y-1.5 font-sans">
                  <span className="text-[9px] text-slate-400 block font-semibold uppercase tracking-wider">Admitted Patient</span>
                  <span className="text-xs font-semibold text-slate-800 block">{bed.patientName}</span>
                  
                  {/* Discharge trigger */}
                  <button
                    onClick={() => handleDischarge(bed.id)}
                    disabled={dischargingId === bed.id}
                    className="mt-2.5 w-full bg-white hover:bg-red-50 text-slate-700 hover:text-red-600 border border-slate-200 hover:border-red-200 text-[10px] font-medium py-1.5 px-3 rounded-xl transition-all flex items-center justify-center gap-1 active:scale-95"
                  >
                    {dischargingId === bed.id ? (
                      <Loader2 className="h-3 w-3 animate-spin text-red-500" />
                    ) : (
                      <LogOut className="h-3 w-3" />
                    )}
                    <span>Discharge Patient</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-1 font-sans">
                  <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">Bed Status</span>
                  <span className="text-emerald-600 text-xs font-semibold flex items-center gap-1">
                    <Check className="h-4 w-4" />
                    <span>Ready for Admission</span>
                  </span>
                  
                  {/* Subtle empty state spacing placeholder */}
                  <div className="h-[29px]" />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Summer/Monsoon overcrowding notification */}
      {occupiedCount / totalCapacity >= 0.8 && (
        <div className="bg-amber-50 border border-amber-100 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-amber-800 font-sans leading-relaxed">
          <Sparkles className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <strong>Summer High-Occupancy Warning (&ge;80%):</strong> Bed capacity is reaching limits. Standard operating procedures dictate coordinating patient discharges for stabilized OPD follow-ups or routing non-critical admissions to nearest hub using <strong>AI Recommendations</strong>.
          </div>
        </div>
      )}

    </div>
  );
};
