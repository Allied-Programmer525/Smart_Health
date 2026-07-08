/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { HealthCentre } from '../types';
import { useLanguage } from './LanguageContext';
import { MapPin, ShieldAlert, Activity, Users, BedDouble, Stethoscope } from 'lucide-react';

interface AnalyticsMapProps {
  healthCentres: HealthCentre[];
  selectedCentreId: string;
  onSelectCentre: (id: string) => void;
}

type HeatMapMetric = 'footfall' | 'shortages' | 'staffing';

export const AnalyticsMap: React.FC<AnalyticsMapProps> = ({
  healthCentres,
  selectedCentreId,
  onSelectCentre,
}) => {
  const { t } = useLanguage();
  const [metric, setMetric] = useState<HeatMapMetric>('footfall');

  // Find selected center details
  const selectedCentre = healthCentres.find(hc => hc.id === selectedCentreId);

  // Normalize lat/lng to fit nice SVG coordinates (22.68 to 22.95 lat, 74.05 to 74.45 lng)
  const mapWidth = 500;
  const mapHeight = 320;

  const getCoordinates = (lat: number, lng: number) => {
    const minLat = 22.65;
    const maxLat = 22.98;
    const minLng = 74.00;
    const maxLng = 74.50;

    // Invert Y coordinate so higher latitude is higher on screen
    const x = ((lng - minLng) / (maxLng - minLng)) * mapWidth;
    const y = mapHeight - (((lat - minLat) / (maxLat - minLat)) * mapHeight);
    return { x, y };
  };

  const getHeatColor = (centre: HealthCentre) => {
    if (metric === 'footfall') {
      const occupancy = centre.bedsOccupied / centre.bedsTotal;
      if (occupancy > 0.8) return 'fill-rose-500/25 stroke-rose-500/40 ring-rose-500/30';
      if (occupancy > 0.5) return 'fill-amber-500/20 stroke-amber-500/40 ring-amber-500/20';
      return 'fill-emerald-500/15 stroke-emerald-500/30 ring-emerald-500/10';
    } else if (metric === 'shortages') {
      // Simulate low stocks in Chandanpur and Vikasnagar
      if (centre.id === 'hc-4' || centre.id === 'hc-2') return 'fill-red-500/25 stroke-red-500/40 ring-red-500/30';
      return 'fill-emerald-500/15 stroke-emerald-500/30 ring-emerald-500/10';
    } else {
      // Staffing anomalies: Gopalpur has 0 doctors present
      if (centre.doctorPresent === 0) return 'fill-rose-600/30 stroke-rose-600/50 ring-rose-600/40';
      if (centre.doctorPresent < centre.doctorCount * 0.6) return 'fill-amber-500/20 stroke-amber-500/40 ring-amber-500/20';
      return 'fill-emerald-500/15 stroke-emerald-500/30 ring-emerald-500/10';
    }
  };

  const getStatusBorder = (centre: HealthCentre) => {
    if (centre.doctorPresent === 0) return 'border-red-500 animate-pulse bg-red-50 text-red-600';
    if (centre.bedsOccupied / centre.bedsTotal >= 0.8) return 'border-amber-500 bg-amber-50 text-amber-600';
    return 'border-emerald-500 bg-emerald-50 text-emerald-600';
  };

  const getStatusLabel = (centre: HealthCentre) => {
    if (centre.doctorPresent === 0) return 'Staff Deficit';
    if (centre.bedsOccupied / centre.bedsTotal >= 0.8) return 'Overcrowded';
    return 'Optimal';
  };

  return (
    <div id="analytics-map-view" className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
      
      {/* Interactive Map Visualizer */}
      <div className="lg:col-span-8 flex flex-col">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="font-sans font-medium text-slate-800 tracking-tight flex items-center gap-2">
              <Activity className="h-5 w-5 text-emerald-500 animate-pulse" />
              Kalyanpur District Interactive Grid Map
            </h3>
            <p className="text-xs text-slate-500 font-sans">
              Click on a facility node to check beds, staff present, and live diagnostics.
            </p>
          </div>

          {/* Toggle Heatmap Metric */}
          <div className="flex bg-slate-50 p-1 rounded-lg border border-slate-100 text-xs self-start sm:self-center font-sans font-medium">
            <button
              onClick={() => setMetric('footfall')}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                metric === 'footfall' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Patient Volume
            </button>
            <button
              onClick={() => setMetric('shortages')}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                metric === 'shortages' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Stock Out Risk
            </button>
            <button
              onClick={() => setMetric('staffing')}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                metric === 'staffing' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Staff Absence
            </button>
          </div>
        </div>

        {/* Map Canvas */}
        <div className="relative w-full overflow-hidden bg-slate-50/50 rounded-xl border border-slate-100 flex items-center justify-center p-4">
          <svg
            viewBox={`0 0 ${mapWidth} ${mapHeight}`}
            className="w-full h-auto max-h-[350px]"
          >
            {/* Soft grid background */}
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#f1f5f9" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />

            {/* Connecting flow lines from hub (Kalyanpur CHC hc-1) to spokes */}
            {healthCentres.map(hc => {
              if (hc.id === 'hc-1') return null;
              const hubCoords = getCoordinates(22.83, 74.25); // Kalyanpur CHC coords
              const spokeCoords = getCoordinates(hc.latitude, hc.longitude);
              return (
                <g key={`line-${hc.id}`}>
                  <line
                    x1={hubCoords.x}
                    y1={hubCoords.y}
                    x2={spokeCoords.x}
                    y2={spokeCoords.y}
                    stroke="#cbd5e1"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    className="opacity-75"
                  />
                  {/* Dynamic pulse particle flowing */}
                  <circle r="3" fill="#10b981">
                    <animateMotion
                      dur="4s"
                      repeatCount="indefinite"
                      path={`M ${hubCoords.x} ${hubCoords.y} L ${spokeCoords.x} ${spokeCoords.y}`}
                    />
                  </circle>
                </g>
              );
            })}

            {/* Radiant Heat Map Circles (under nodes) */}
            {healthCentres.map(hc => {
              const { x, y } = getCoordinates(hc.latitude, hc.longitude);
              const heatClass = getHeatColor(hc);
              return (
                <g key={`heat-${hc.id}`}>
                  <circle
                    cx={x}
                    cy={y}
                    r={hc.id === 'hc-1' || hc.id === 'hc-6' ? '45' : '28'}
                    className={`transition-all duration-500 ease-in-out ${heatClass}`}
                  />
                </g>
              );
            })}

            {/* Center Pins & Markers */}
            {healthCentres.map(hc => {
              const { x, y } = getCoordinates(hc.latitude, hc.longitude);
              const isSelected = hc.id === selectedCentreId;
              const isShortage = hc.doctorPresent === 0;
              const isOvercrowded = hc.bedsOccupied / hc.bedsTotal >= 0.8;

              return (
                <g
                  key={`pin-${hc.id}`}
                  onClick={() => onSelectCentre(hc.id)}
                  className="cursor-pointer group focus:outline-none"
                >
                  {/* Outer selection ring */}
                  {isSelected && (
                    <circle
                      cx={x}
                      cy={y}
                      r="16"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2"
                      className="animate-ping"
                    />
                  )}

                  {/* Marker Pin Base */}
                  <circle
                    cx={x}
                    cy={y}
                    r={hc.type === 'CHC' ? '10' : '7'}
                    className={`transition-colors duration-300 ${
                      isSelected
                        ? 'fill-emerald-600 stroke-white stroke-2 shadow-lg'
                        : isShortage
                        ? 'fill-rose-500 stroke-white stroke-2 shadow'
                        : isOvercrowded
                        ? 'fill-amber-500 stroke-white stroke-2 shadow'
                        : 'fill-slate-700 stroke-white stroke-2 hover:fill-emerald-500'
                    }`}
                  />

                  {/* Center Dot for CHC vs PHC */}
                  {hc.type === 'CHC' && (
                    <circle cx={x} cy={y} r="3" fill="white" />
                  )}

                  {/* Tooltip Label (grows slightly on hover) */}
                  <text
                    x={x}
                    y={y - 14}
                    textAnchor="middle"
                    className="font-sans font-medium text-[9px] fill-slate-700 select-none group-hover:fill-emerald-600 transition-colors"
                  >
                    {hc.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Map Legend */}
          <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm p-3 rounded-xl border border-slate-100 text-[10px] font-sans text-slate-500 flex flex-col gap-1.5 shadow-sm">
            <div className="font-semibold text-slate-700 mb-0.5">Facility Legend</div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-slate-700 rounded-full inline-block border border-white"></span>
              <span>Hub Centre (CHC)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full inline-block border border-white"></span>
              <span>Spoke Centre (PHC) - Optimal</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-amber-500 rounded-full inline-block border border-white"></span>
              <span>Overcrowding Warn (Bed Occupancy &ge; 80%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-rose-500 rounded-full inline-block border border-white"></span>
              <span>Staff Deficit (0 Doctors Checked In)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Node Dashboard Card */}
      <div className="lg:col-span-4 flex flex-col justify-between">
        {selectedCentre ? (
          <div className="flex flex-col h-full justify-between gap-4">
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold font-sans uppercase tracking-wider mb-1.5 ${
                    selectedCentre.type === 'CHC' ? 'bg-indigo-50 text-indigo-600' : 'bg-emerald-50 text-emerald-600'
                  }`}>
                    {selectedCentre.type} Facility
                  </span>
                  <h4 className="font-sans font-semibold text-slate-800 text-lg tracking-tight">
                    {selectedCentre.name}
                  </h4>
                </div>

                <div className={`px-2.5 py-1 rounded-lg border text-xs font-sans font-medium flex items-center gap-1.5 ${getStatusBorder(selectedCentre)}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                  {getStatusLabel(selectedCentre)}
                </div>
              </div>

              {/* Geographic Data */}
              <div className="mt-3 grid grid-cols-2 gap-3 text-xs font-sans">
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block mb-0.5">District Block</span>
                  <span className="font-medium text-slate-700">{selectedCentre.block}</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block mb-0.5">Hub Distance</span>
                  <span className="font-medium text-slate-700">
                    {selectedCentre.distanceToDistrictCentreKm === 0 ? 'HQ Office' : `${selectedCentre.distanceToDistrictCentreKm} km`}
                  </span>
                </div>
              </div>

              {/* Quick KPIs */}
              <div className="mt-4 flex flex-col gap-2.5 font-sans">
                
                {/* Beds */}
                <div className="flex items-center justify-between p-2 rounded-lg border border-slate-50 text-xs">
                  <div className="flex items-center gap-2 text-slate-500">
                    <BedDouble className="h-4 w-4 text-emerald-500" />
                    <span>Bed Availability</span>
                  </div>
                  <div className="font-semibold text-slate-700">
                    {selectedCentre.bedsTotal - selectedCentre.bedsOccupied} / {selectedCentre.bedsTotal} Free
                  </div>
                </div>

                {/* Bed Progress Bar */}
                <div className="w-full bg-slate-100 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      (selectedCentre.bedsOccupied / selectedCentre.bedsTotal) >= 0.8
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${(selectedCentre.bedsOccupied / selectedCentre.bedsTotal) * 100}%` }}
                  ></div>
                </div>

                {/* Doctor Count */}
                <div className="flex items-center justify-between p-2 rounded-lg border border-slate-50 text-xs mt-1">
                  <div className="flex items-center gap-2 text-slate-500">
                    <Stethoscope className="h-4 w-4 text-indigo-500" />
                    <span>Doctors On-Duty</span>
                  </div>
                  <div className="font-semibold text-slate-700">
                    {selectedCentre.doctorPresent} Present / {selectedCentre.doctorCount} Active
                  </div>
                </div>

                {/* Staffing Warning indicator if 0 */}
                {selectedCentre.doctorPresent === 0 && (
                  <div className="bg-red-50 text-red-700 text-xs p-3 rounded-xl border border-red-100 flex items-start gap-2 mt-2 leading-relaxed">
                    <ShieldAlert className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <strong>Critical Outage:</strong> 0 active doctor presence. Patients are being routed by triage nurses to nearest hub.
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* Quick Action button */}
            <div className="mt-4 pt-4 border-t border-slate-100">
              <button
                onClick={() => onSelectCentre(selectedCentre.id)}
                className="w-full bg-slate-900 hover:bg-emerald-600 text-white text-xs font-sans font-medium py-2.5 px-4 rounded-xl transition-all shadow-sm active:scale-95"
              >
                Set as Active Center Filter
              </button>
            </div>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400 text-xs font-sans text-center">
            Click any facility node on the map to inspect live KPIs, staffing outages, and bed occupancies.
          </div>
        )}
      </div>

    </div>
  );
};
