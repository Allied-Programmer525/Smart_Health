/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DoctorAttendance, HealthCentre } from '../types';
import { useLanguage } from './LanguageContext';
import { Stethoscope, Check, X, ShieldAlert, Sparkles, UserCheck } from 'lucide-react';

interface StaffingTrackerProps {
  attendance: DoctorAttendance[];
  healthCentres: HealthCentre[];
  onToggleAttendance: (id: string, status: 'Present' | 'Absent' | 'On Leave') => void;
  activeCentreId: string;
}

export const StaffingTracker: React.FC<StaffingTrackerProps> = ({
  attendance,
  healthCentres,
  onToggleAttendance,
  activeCentreId
}) => {
  const { t } = useLanguage();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Filter attendance based on active centre
  const filteredAttendance = attendance.filter(a => activeCentreId === 'hc-all' || a.healthCentreId === activeCentreId);

  const activeCentre = healthCentres.find(hc => hc.id === activeCentreId);
  const activeCentreName = activeCentre ? activeCentre.name : 'Kalyanpur District Hub';

  const handleStatusChange = (id: string, newStatus: 'Present' | 'Absent' | 'On Leave') => {
    setUpdatingId(id);
    setTimeout(() => {
      onToggleAttendance(id, newStatus);
      setUpdatingId(null);
    }, 400);
  };

  const getStatusStyle = (status: 'Present' | 'Absent' | 'On Leave') => {
    if (status === 'Present') return 'bg-emerald-50 text-emerald-600 border border-emerald-100 font-semibold';
    if (status === 'Absent') return 'bg-rose-50 text-rose-600 border border-rose-100 font-semibold';
    return 'bg-amber-50 text-amber-600 border border-amber-100 font-semibold';
  };

  return (
    <div id="staffing-attendance-tracker" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-6">
      
      {/* Header */}
      <div>
        <h3 className="font-sans font-semibold text-slate-800 text-sm tracking-tight">
          Doctor Attendance Registry - {activeCentreName}
        </h3>
        <p className="text-xs text-slate-500 font-sans mt-0.5">
          Tracks active medical officer check-ins, leaves, and predictive attendance tomorrow based on historic shift patterns.
        </p>
      </div>

      {/* Roster Table */}
      <div className="overflow-x-auto border border-slate-100 rounded-xl">
        <table className="w-full text-left border-collapse text-xs font-sans">
          <thead>
            <tr className="bg-slate-50 text-slate-400 font-semibold border-b border-slate-100">
              <th className="py-3 px-4">Doctor Name</th>
              <th className="py-3 px-4">Specialty</th>
              <th className="py-3 px-4">Facility</th>
              <th className="py-3 px-4">Check-In Time</th>
              <th className="py-3 px-4">Current Status</th>
              <th className="py-3 px-4">Predictive Roster (Tomorrow)</th>
              <th className="py-3 px-4 text-center">Update Attendance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-slate-600">
            {filteredAttendance.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400">
                  No active medical officer rosters configured for this facility.
                </td>
              </tr>
            ) : (
              filteredAttendance.map((doc) => {
                const docCentreName = healthCentres.find(hc => hc.id === doc.healthCentreId)?.name || 'Unknown';

                return (
                  <tr key={doc.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      <div className="flex items-center gap-1.5">
                        <Stethoscope className="h-4 w-4 text-slate-400 shrink-0" />
                        <span>Dr. {doc.doctorName}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-500">{doc.specialty}</td>
                    <td className="py-3 px-4 text-slate-500">{docCentreName}</td>
                    <td className="py-3 px-4 font-mono text-slate-500">{doc.checkIn || '--:--'}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] ${getStatusStyle(doc.status)}`}>
                        {doc.status}
                      </span>
                    </td>
                    
                    {/* ML Predictive model for tomorrow */}
                    <td className="py-3 px-4">
                      {doc.predictedAttendance ? (
                        <span className="text-emerald-600 font-semibold flex items-center gap-1">
                          <Check className="h-3.5 w-3.5" />
                          <span>Predicted Present</span>
                          <span className="text-[9px] bg-emerald-50 text-emerald-600 font-bold px-1 rounded">
                            XGB
                          </span>
                        </span>
                      ) : (
                        <span className="text-rose-500 font-semibold flex items-center gap-1">
                          <X className="h-3.5 w-3.5" />
                          <span>Predicted Absent</span>
                          <span className="text-[9px] bg-rose-50 text-rose-500 font-bold px-1 rounded">
                            XGB
                          </span>
                        </span>
                      )}
                    </td>

                    {/* Check In / Out buttons */}
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleStatusChange(doc.id, 'Present')}
                          disabled={updatingId === doc.id || doc.status === 'Present'}
                          className={`text-[10px] font-medium py-1 px-2 rounded-lg transition-all ${
                            doc.status === 'Present'
                              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                              : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-600'
                          }`}
                        >
                          Check In
                        </button>
                        <button
                          onClick={() => handleStatusChange(doc.id, 'On Leave')}
                          disabled={updatingId === doc.id || doc.status === 'On Leave'}
                          className={`text-[10px] font-medium py-1 px-2 rounded-lg transition-all ${
                            doc.status === 'On Leave'
                              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                              : 'bg-amber-50 hover:bg-amber-100 text-amber-600'
                          }`}
                        >
                          On Leave
                        </button>
                        <button
                          onClick={() => handleStatusChange(doc.id, 'Absent')}
                          disabled={updatingId === doc.id || doc.status === 'Absent'}
                          className={`text-[10px] font-medium py-1 px-2 rounded-lg transition-all ${
                            doc.status === 'Absent'
                              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                              : 'bg-rose-50 hover:bg-rose-100 text-rose-600'
                          }`}
                        >
                          Absent
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Staffing outage warning widget if present count = 0 */}
      {activeCentre && activeCentre.doctorPresent === 0 && (
        <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex items-start gap-2.5 text-xs text-red-800 font-sans leading-relaxed">
          <ShieldAlert className="h-4.5 w-4.5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <strong>Critical Staffing Alert:</strong> {activeCentre.name} has <strong>0 doctors on duty today</strong>. The system has automatically generated a doctor redeployment proposal in <strong>AI Recommendations</strong>.
          </div>
        </div>
      )}

    </div>
  );
};
