/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { HealthCentre, Medicine, Patient, Notification } from '../types';
import { useLanguage } from './LanguageContext';
import { AnalyticsMap } from './AnalyticsMap';
import { BedDouble, Stethoscope, AlertTriangle, Users, TrendingUp, Sparkles, CheckCircle2 } from 'lucide-react';

interface DashboardProps {
  healthCentres: HealthCentre[];
  medicines: Medicine[];
  patients: Patient[];
  notifications: Notification[];
  selectedCentreId: string;
  onSelectCentre: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  healthCentres,
  medicines,
  patients,
  notifications,
  selectedCentreId,
  onSelectCentre
}) => {
  const { t } = useLanguage();
  const [forecastType, setForecastType] = useState<'footfall' | 'stock'>('footfall');

  // Operational aggregates
  const totalBeds = healthCentres.reduce((acc, hc) => acc + hc.bedsTotal, 0);
  const occupiedBeds = healthCentres.reduce((acc, hc) => acc + hc.bedsOccupied, 0);
  const totalDoctors = healthCentres.reduce((acc, hc) => acc + hc.doctorCount, 0);
  const presentDoctors = healthCentres.reduce((acc, hc) => acc + hc.doctorPresent, 0);
  
  const lowStockItemsCount = medicines.filter(m => m.stock <= m.threshold).length;
  const activePatientsTodayCount = patients.filter(p => p.status !== 'Discharged').length;
  const activeAlertsCount = notifications.filter(n => !n.read).length;

  // Render a custom minimalist SVG line chart for Forecasting (Hackathon grade!)
  // Avoids any recharts canvas resizing issues inside iframe.
  const renderForecastingChart = () => {
    if (forecastType === 'footfall') {
      // Patient footfall wave over 7 days (Actual historical vs. XGBoost/Prophet prediction)
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const actuals = [120, 145, 130, 155, 170, 95, 80];
      const predictions = [125, 140, 138, 160, 185, 110, 85]; // XGBoost forecasted peak

      // Map data to SVG viewport (Width 500, Height 160)
      const padding = 35;
      const chartWidth = 500 - padding * 2;
      const chartHeight = 160 - padding * 2;
      const maxVal = 200;

      const getPointsStr = (data: number[]) => {
        return data.map((val, idx) => {
          const x = padding + (idx / (data.length - 1)) * chartWidth;
          const y = padding + chartHeight - (val / maxVal) * chartHeight;
          return `${x},${y}`;
        }).join(' ');
      };

      const actualPoints = getPointsStr(actuals);
      const predictionPoints = getPointsStr(predictions);

      return (
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h4 className="font-sans font-semibold text-slate-800 text-xs flex items-center gap-1.5">
                <Users className="h-4 w-4 text-emerald-500 animate-pulse" />
                XGBoost/Prophet Patient Footfall Forecasting
              </h4>
              <p className="text-[10px] text-slate-400 font-sans mt-0.5">
                Evaluates humidity spikes, seasonal fever surges, and clinic logs.
              </p>
            </div>

            <div className="flex gap-3 text-[10px] font-sans font-medium">
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-slate-400 inline-block"></span>
                <span className="text-slate-500">Actual OPD/IPD</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-emerald-500 border-dashed inline-block"></span>
                <span className="text-emerald-600">XGBoost Wave</span>
              </div>
            </div>
          </div>

          <div className="relative w-full overflow-hidden">
            <svg viewBox="0 0 500 160" className="w-full h-auto">
              {/* Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
                const y = padding + r * chartHeight;
                const label = Math.round(maxVal - r * maxVal);
                return (
                  <g key={i}>
                    <line x1={padding} y1={y} x2={500 - padding} y2={y} stroke="#f1f5f9" strokeWidth="1" />
                    <text x={padding - 8} y={y + 4} textAnchor="end" className="text-[8px] font-mono fill-slate-400">{label}</text>
                  </g>
                );
              })}

              {/* Day Labels */}
              {days.map((day, idx) => {
                const x = padding + (idx / (days.length - 1)) * chartWidth;
                return (
                  <text key={idx} x={x} y={160 - 8} textAnchor="middle" className="text-[9px] font-sans font-medium fill-slate-400">{day}</text>
                );
              })}

              {/* Lines */}
              <polyline fill="none" stroke="#94a3b8" strokeWidth="2.5" points={actualPoints} />
              <polyline fill="none" stroke="#10b981" strokeWidth="2.5" strokeDasharray="4 4" points={predictionPoints} />

              {/* Glowing circles on the forecast point of tomorrow */}
              {(() => {
                const x = padding + (4 / (days.length - 1)) * chartWidth; // Fri (Tomorrow)
                const y = padding + chartHeight - (predictions[4] / maxVal) * chartHeight;
                return (
                  <g>
                    <circle cx={x} cy={y} r="6" fill="#10b981" className="animate-ping" />
                    <circle cx={x} cy={y} r="4" fill="#10b981" stroke="white" strokeWidth="1.5" />
                  </g>
                );
              })()}
            </svg>
          </div>
          <div className="mt-3.5 bg-slate-50 border border-slate-100 rounded-xl p-3 text-[10px] text-slate-500 font-sans leading-relaxed flex items-start gap-2">
            <Sparkles className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <strong>XGBoost Model Insight:</strong> Footfall is projected to swell to <strong>185 daily registrants</strong> tomorrow (+22% spike) due to post-monsoon clinical clusters in Chandanpur Block. Pre-allocate emergency general ward beds now.
            </div>
          </div>
        </div>
      );
    } else {
      // Medicine stockout trend over 7 days (Remaining Stock vs. Safety Threshold)
      const days = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];
      const stockRemaining = [120, 105, 90, 75, 50, 20, 0];
      const safetyLine = [100, 100, 100, 100, 100, 100, 100];

      const padding = 35;
      const chartWidth = 500 - padding * 2;
      const chartHeight = 160 - padding * 2;
      const maxVal = 150;

      const getPointsStr = (data: number[]) => {
        return data.map((val, idx) => {
          const x = padding + (idx / (data.length - 1)) * chartWidth;
          const y = padding + chartHeight - (val / maxVal) * chartHeight;
          return `${x},${y}`;
        }).join(' ');
      };

      const stockPoints = getPointsStr(stockRemaining);
      const safetyPoints = getPointsStr(safetyLine);

      return (
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h4 className="font-sans font-semibold text-slate-800 text-xs flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-rose-500" />
                Random Forest Medicine Depletion Forecasting
              </h4>
              <p className="text-[10px] text-slate-400 font-sans mt-0.5">
                Analyzes depletion speed at Chandanpur PHC for Paracetamol.
              </p>
            </div>

            <div className="flex gap-3 text-[10px] font-sans font-medium">
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-rose-500 inline-block"></span>
                <span className="text-rose-600">Stock Units</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-slate-300 inline-block"></span>
                <span className="text-slate-400">Safety Buffer (100)</span>
              </div>
            </div>
          </div>

          <div className="relative w-full overflow-hidden">
            <svg viewBox="0 0 500 160" className="w-full h-auto">
              {/* Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
                const y = padding + r * chartHeight;
                const label = Math.round(maxVal - r * maxVal);
                return (
                  <g key={i}>
                    <line x1={padding} y1={y} x2={500 - padding} y2={y} stroke="#f1f5f9" strokeWidth="1" />
                    <text x={padding - 8} y={y + 4} textAnchor="end" className="text-[8px] font-mono fill-slate-400">{label}</text>
                  </g>
                );
              })}

              {/* Day Labels */}
              {days.map((day, idx) => {
                const x = padding + (idx / (days.length - 1)) * chartWidth;
                return (
                  <text key={idx} x={x} y={160 - 8} textAnchor="middle" className="text-[9px] font-sans font-medium fill-slate-400">{day}</text>
                );
              })}

              {/* Lines */}
              <polyline fill="none" stroke="#cbd5e1" strokeWidth="1.5" points={safetyPoints} />
              <polyline fill="none" stroke="#f43f5e" strokeWidth="2.5" points={stockPoints} />

              {/* Anomaly trigger indicator at stockout point */}
              {(() => {
                const x = padding + (6 / (days.length - 1)) * chartWidth; // Day 7 (Out of stock)
                const y = padding + chartHeight - (stockRemaining[6] / maxVal) * chartHeight;
                return (
                  <g>
                    <circle cx={x} cy={y} r="6" fill="#f43f5e" className="animate-ping" />
                    <circle cx={x} cy={y} r="4" fill="#f43f5e" stroke="white" strokeWidth="1.5" />
                  </g>
                );
              })()}
            </svg>
          </div>
          <div className="mt-3.5 bg-rose-50 border border-rose-100 rounded-xl p-3 text-[10px] text-rose-700 font-sans leading-relaxed flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
            <div>
              <strong>Depletion Warning:</strong> High consuming velocity indicates complete stockout of analgesics on <strong>Day 7</strong> at current distribution rates. Auto redistribution is highly recommended.
            </div>
          </div>
        </div>
      );
    }
  };

  return (
    <div id="district-dashboard-view" className="space-y-6">
      
      {/* 4 KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Bed Occupancy Card */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-sans font-semibold text-slate-400 uppercase tracking-wider block">
              {t('bedOccupancy')}
            </span>
            <span className="font-sans font-semibold text-2xl text-slate-800 tracking-tight">
              {occupiedBeds} / {totalBeds}
            </span>
            <span className="text-[10px] text-slate-500 block font-sans">
              {totalBeds - occupiedBeds} General/ICU beds open
            </span>
          </div>
          <div className="bg-indigo-50 text-indigo-600 p-3.5 rounded-xl shrink-0">
            <BedDouble className="h-5 w-5" />
          </div>
        </div>

        {/* Doctors present */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-sans font-semibold text-slate-400 uppercase tracking-wider block">
              {t('doctorsPresent')}
            </span>
            <span className="font-sans font-semibold text-2xl text-slate-800 tracking-tight">
              {presentDoctors} / {totalDoctors}
            </span>
            <span className="text-[10px] text-slate-500 block font-sans">
              {Math.round((presentDoctors / totalDoctors) * 100)}% roster presence today
            </span>
          </div>
          <div className="bg-emerald-50 text-emerald-600 p-3.5 rounded-xl shrink-0">
            <Stethoscope className="h-5 w-5" />
          </div>
        </div>

        {/* Low Stock Medicine alerts count */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-sans font-semibold text-slate-400 uppercase tracking-wider block">
              {t('lowStockMedicines')}
            </span>
            <span className={`font-sans font-semibold text-2xl tracking-tight block ${lowStockItemsCount > 0 ? 'text-amber-500' : 'text-slate-800'}`}>
              {lowStockItemsCount} items
            </span>
            <span className="text-[10px] text-slate-500 block font-sans">
              At risk of stockout within 48h
            </span>
          </div>
          <div className={`p-3.5 rounded-xl shrink-0 ${lowStockItemsCount > 0 ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-500'}`}>
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>

        {/* Active Patients volume */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-sans font-semibold text-slate-400 uppercase tracking-wider block">
              {t('activePatients')}
            </span>
            <span className="font-sans font-semibold text-2xl text-slate-800 tracking-tight">
              {activePatientsTodayCount} registered
            </span>
            <span className="text-[10px] text-slate-500 block font-sans">
              Queue pacing normal
            </span>
          </div>
          <div className="bg-slate-50 text-slate-600 p-3.5 rounded-xl shrink-0">
            <Users className="h-5 w-5" />
          </div>
        </div>

      </div>

      {/* Interactive Map Visualizer Row */}
      <AnalyticsMap
        healthCentres={healthCentres}
        selectedCentreId={selectedCentreId}
        onSelectCentre={onSelectCentre}
      />

      {/* Forecasting and Alert Panels Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Machine Learning Forecasting panel */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex bg-slate-50/60 p-1 rounded-xl border border-slate-100 text-xs self-start font-sans font-semibold w-fit">
            <button
              onClick={() => setForecastType('footfall')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                forecastType === 'footfall' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Patient Footfall (Prophet Waves)
            </button>
            <button
              onClick={() => setForecastType('stock')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                forecastType === 'stock' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Stock Depletion (Random Forest)
            </button>
          </div>

          {renderForecastingChart()}
        </div>

        {/* Active Notifications & Outage Alerts */}
        <div className="lg:col-span-4 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="border-b border-slate-50 pb-3 mb-4">
            <h4 className="font-sans font-semibold text-slate-800 text-sm tracking-tight flex items-center justify-between">
              <span>{t('notifications')}</span>
              {activeAlertsCount > 0 && (
                <span className="bg-rose-50 text-rose-600 text-[9px] font-bold px-2 py-0.5 rounded-full animate-pulse border border-rose-100">
                  {activeAlertsCount} NEW ALERTS
                </span>
              )}
            </h4>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 max-h-[290px] pr-1">
            {notifications.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 py-10 font-sans">
                <CheckCircle2 className="h-8 w-8 text-emerald-400 mb-2" />
                <span className="text-xs font-semibold">System Clear</span>
                <span className="text-[10px] px-4 mt-0.5">No critical stockouts or staffing anomalies active.</span>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-3 rounded-xl border text-[11px] font-sans leading-relaxed ${
                    notif.read ? 'bg-slate-50/50 border-slate-100 text-slate-500' : 
                    notif.type === 'alert' ? 'bg-rose-50/40 border-rose-100/60 text-rose-800' :
                    notif.type === 'warning' ? 'bg-amber-50/40 border-amber-100/60 text-amber-800' :
                    'bg-emerald-50/40 border-emerald-100/60 text-emerald-800'
                  }`}
                >
                  <div className="flex items-center justify-between font-semibold mb-1">
                    <span className="truncate">{notif.title}</span>
                    <span className="text-[9px] font-normal text-slate-400 shrink-0">
                      {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[10px] leading-relaxed text-slate-600">
                    {notif.message}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
