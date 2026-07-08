/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LabTest, HealthCentre } from '../types';
import { useLanguage } from './LanguageContext';
import { Beaker, ShieldCheck, ShieldAlert, HeartPulse } from 'lucide-react';

interface LabStatusProps {
  labTests: LabTest[];
  healthCentres: HealthCentre[];
  onToggleTest: (id: string) => void;
  activeCentreId: string;
}

export const LabStatus: React.FC<LabStatusProps> = ({
  labTests,
  healthCentres,
  onToggleTest,
  activeCentreId
}) => {
  const { t } = useLanguage();
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Filter lab tests based on active centre
  const filteredTests = labTests.filter(t => activeCentreId === 'hc-all' || t.healthCentreId === activeCentreId);

  const activeCentreName = healthCentres.find(hc => hc.id === activeCentreId)?.name || 'Kalyanpur District Hub';

  const handleToggle = (id: string) => {
    setTogglingId(id);
    setTimeout(() => {
      onToggleTest(id);
      setTogglingId(null);
    }, 400);
  };

  return (
    <div id="laboratory-diagnostics-ledger" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-6">
      
      {/* Header */}
      <div>
        <h3 className="font-sans font-semibold text-slate-800 text-sm tracking-tight">
          Laboratory Diagnostics Catalogue - {activeCentreName}
        </h3>
        <p className="text-xs text-slate-500 font-sans mt-0.5">
          Lists clinical diagnostic testing, government pricing schedules, turn-around times, and live auto-analyzer calibration availability.
        </p>
      </div>

      {/* Grid List */}
      {filteredTests.length === 0 ? (
        <div className="text-center py-10 text-slate-400 text-xs font-sans">
          No diagnostic testing capabilities configured for this specific district location.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTests.map((test) => (
            <div
              key={test.id}
              className={`border p-4.5 rounded-2xl flex items-start justify-between gap-4 transition-all ${
                test.available
                  ? 'bg-white border-slate-100 hover:border-slate-200 hover:shadow-sm'
                  : 'bg-red-50/25 border-red-100/60'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2.5 rounded-xl shrink-0 ${
                  test.available ? 'bg-emerald-50 text-emerald-600' : 'bg-red-100 text-red-600'
                }`}>
                  <Beaker className="h-4 w-4" />
                </div>

                <div className="space-y-1 font-sans">
                  <h4 className="font-semibold text-slate-800 text-xs leading-snug">
                    {test.name}
                  </h4>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-slate-400">
                    <span>{test.category}</span>
                    <span>&bull;</span>
                    <span>TAT: {test.turnAroundTimeHours} hrs</span>
                    <span>&bull;</span>
                    <span className="font-semibold text-slate-700">
                      {test.cost === 0 ? 'FREE (Govt)' : `₹${test.cost}`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Toggle (For Lab Staff or Admin) */}
              <div className="flex flex-col items-end justify-between h-full gap-3 font-sans shrink-0">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide border ${
                  test.available
                    ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                    : 'bg-red-100 text-red-600 border-red-200'
                }`}>
                  {test.available ? 'Active' : 'Offline'}
                </span>

                <button
                  onClick={() => handleToggle(test.id)}
                  disabled={togglingId === test.id}
                  className="bg-slate-900 hover:bg-emerald-600 disabled:bg-slate-200 text-white text-[9px] font-sans font-medium py-1 px-2.5 rounded-lg transition-all active:scale-95"
                >
                  {test.available ? 'Mark Down' : 'Calibrate Online'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lab Safety Compliance info bar */}
      <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 flex items-center justify-between text-[10px] font-sans text-slate-400 mt-2">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 text-emerald-500" />
          <span>Diagnostic machinery inter-facility cluster routing protocol active</span>
        </div>
        <span>NABL Accredited Standard</span>
      </div>

    </div>
  );
};
