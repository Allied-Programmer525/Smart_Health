/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Patient, HealthCentre } from '../types';
import { useLanguage } from './LanguageContext';
import { UserPlus, Search, ShieldCheck, HeartPulse, UserCircle2 } from 'lucide-react';

interface PatientRegisterProps {
  patients: Patient[];
  healthCentres: HealthCentre[];
  onRegister: (patientData: any) => void;
  activeCentreId: string;
}

export const PatientRegister: React.FC<PatientRegisterProps> = ({
  patients,
  healthCentres,
  onRegister,
  activeCentreId
}) => {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  
  // Registration Form State
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'Male' as 'Male' | 'Female' | 'Other',
    contact: '',
    type: 'OPD' as 'OPD' | 'IPD',
    complaint: '',
    bedType: 'General' as 'General' | 'ICU' | 'Maternity' | 'Pediatric',
  });

  const [scanResult, setScanResult] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const filteredPatients = patients.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.complaint.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.contact.includes(searchQuery);
    const matchesCentre = activeCentreId === 'hc-all' || p.healthCentreId === activeCentreId;
    return matchesSearch && matchesCentre;
  });

  const handleSimulateScan = () => {
    setIsScanning(true);
    setScanResult(null);
    setTimeout(() => {
      const randomCardId = `RFID-${Math.floor(1000000000 + Math.random() * 9000000000)}`;
      setScanResult(randomCardId);
      setIsScanning(false);
    }, 1200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.age || !formData.contact) return;

    onRegister({
      ...formData,
      healthCentreId: activeCentreId === 'hc-all' ? 'hc-2' : activeCentreId // Default to Vikasnagar if All
    });

    // Reset Form
    setFormData({
      name: '',
      age: '',
      gender: 'Male',
      contact: '',
      type: 'OPD',
      complaint: '',
      bedType: 'General',
    });
    setScanResult(null);
  };

  return (
    <div id="patient-management-system" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Patient Registration Form */}
      <div className="lg:col-span-5 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="bg-emerald-50 text-emerald-600 p-2 rounded-xl">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-sans font-semibold text-slate-800 text-sm tracking-tight">
                {t('registerPatient')}
              </h3>
              <p className="text-[10px] text-slate-400 font-sans">
                Real-time registry synched with centralized NHM database.
              </p>
            </div>
          </div>

          {/* RFID Scan Simulation Card */}
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 flex items-center justify-between gap-4 font-sans text-xs">
            <div>
              <span className="font-semibold text-slate-700 block">NDHM Digital Health ID / RFID</span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                {scanResult ? `Scanned ID: ${scanResult}` : 'No active ID Card scanned'}
              </span>
            </div>

            <button
              type="button"
              onClick={handleSimulateScan}
              disabled={isScanning}
              className="bg-slate-900 hover:bg-emerald-600 disabled:bg-slate-200 text-white text-[10px] font-medium py-1.5 px-3 rounded-lg transition-all active:scale-95 shrink-0 select-none"
            >
              {isScanning ? 'Contacting Sensor...' : scanResult ? 'Re-scan ID Card' : 'Simulate RFID Swipe'}
            </button>
          </div>

          <div className="space-y-3 font-sans text-xs">
            {/* Name */}
            <div className="space-y-1">
              <label className="text-slate-500 font-semibold">{t('patientName')} *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="E.g. Sharda Ben Parmar"
                className="w-full bg-slate-50 border border-slate-100 focus:border-emerald-500 focus:bg-white p-2.5 rounded-xl focus:outline-none transition-all text-slate-700"
              />
            </div>

            {/* Age & Gender */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-slate-500 font-semibold">{t('age')} *</label>
                <input
                  type="number"
                  required
                  value={formData.age}
                  onChange={(e) => setFormData(prev => ({ ...prev, age: e.target.value }))}
                  placeholder="Yrs"
                  className="w-full bg-slate-50 border border-slate-100 focus:border-emerald-500 focus:bg-white p-2.5 rounded-xl focus:outline-none transition-all text-slate-700"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 font-semibold">{t('gender')}</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData(prev => ({ ...prev, gender: e.target.value as any }))}
                  className="w-full bg-slate-50 border border-slate-100 focus:border-emerald-500 focus:bg-white p-2.5 rounded-xl focus:outline-none transition-all text-slate-700"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            {/* Contact No */}
            <div className="space-y-1">
              <label className="text-slate-500 font-semibold">{t('contact')} *</label>
              <input
                type="tel"
                required
                value={formData.contact}
                onChange={(e) => setFormData(prev => ({ ...prev, contact: e.target.value }))}
                placeholder="10-digit mobile number"
                className="w-full bg-slate-50 border border-slate-100 focus:border-emerald-500 focus:bg-white p-2.5 rounded-xl focus:outline-none transition-all text-slate-700"
              />
            </div>

            {/* Patient Type OPD / IPD Toggle */}
            <div className="space-y-1">
              <label className="text-slate-500 font-semibold">{t('patientType')}</label>
              <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-100 text-center font-semibold">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, type: 'OPD' }))}
                  className={`flex-1 py-1.5 rounded-lg transition-all ${
                    formData.type === 'OPD' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400'
                  }`}
                >
                  OPD (Outpatient Clinic)
                </button>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, type: 'IPD' }))}
                  className={`flex-1 py-1.5 rounded-lg transition-all ${
                    formData.type === 'IPD' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'
                  }`}
                >
                  IPD (Inpatient Admission)
                </button>
              </div>
            </div>

            {/* Bed preference - only if IPD */}
            {formData.type === 'IPD' && (
              <div className="space-y-1 bg-indigo-50/40 p-3 rounded-xl border border-indigo-100/60">
                <label className="text-indigo-700 font-semibold block mb-1">{t('bedWardType')}</label>
                <select
                  value={formData.bedType}
                  onChange={(e) => setFormData(prev => ({ ...prev, bedType: e.target.value as any }))}
                  className="w-full bg-white border border-indigo-200 text-indigo-700 p-2 rounded-lg focus:outline-none focus:border-indigo-500 text-xs font-semibold"
                >
                  <option value="General">{t('generalWard')}</option>
                  <option value="ICU">{t('icuWard')}</option>
                  <option value="Maternity">{t('maternityWard')}</option>
                  <option value="Pediatric">{t('pediatricWard')}</option>
                </select>
              </div>
            )}

            {/* Complaint */}
            <div className="space-y-1">
              <label className="text-slate-500 font-semibold">{t('complaint')}</label>
              <input
                type="text"
                value={formData.complaint}
                onChange={(e) => setFormData(prev => ({ ...prev, complaint: e.target.value }))}
                placeholder="E.g. Fever, abdominal pain, chest congestion"
                className="w-full bg-slate-50 border border-slate-100 focus:border-emerald-500 focus:bg-white p-2.5 rounded-xl focus:outline-none transition-all text-slate-700"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-slate-900 hover:bg-emerald-600 text-white text-xs font-sans font-medium py-3 px-4 rounded-xl transition-all active:scale-95 shadow-sm mt-3"
          >
            {t('submit')}
          </button>
        </form>
      </div>

      {/* Active Patients List */}
      <div className="lg:col-span-7 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-sans font-semibold text-slate-800 text-sm tracking-tight">
                Active Hospital Clinic Registries
              </h3>
              <p className="text-[10px] text-slate-400 font-sans mt-0.5">
                Rosters patients actively waiting or currently undergoing IPD ward treatment.
              </p>
            </div>

            {/* Search */}
            <div className="relative font-sans text-xs sm:max-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search patient name..."
                className="bg-slate-50 border border-slate-100 focus:border-emerald-500 focus:bg-white pl-9 pr-3 py-1.5 rounded-lg focus:outline-none transition-all text-slate-700 text-[11px]"
              />
            </div>
          </div>

          {/* Patients grid table */}
          <div className="overflow-y-auto max-h-[360px] border border-slate-100 rounded-xl">
            <table className="w-full text-left border-collapse text-xs font-sans">
              <thead>
                <tr className="bg-slate-50 text-slate-400 font-semibold border-b border-slate-100">
                  <th className="py-2.5 px-3">Patient Name</th>
                  <th className="py-2.5 px-3">Age/Sex</th>
                  <th className="py-2.5 px-3">Service</th>
                  <th className="py-2.5 px-3">Primary Deficit / Complaint</th>
                  <th className="py-2.5 px-3">Registered At</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-slate-600">
                {filteredPatients.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      No patient records active in this facility filter.
                    </td>
                  </tr>
                ) : (
                  filteredPatients.map((p) => {
                    const registerTime = new Date(p.registeredAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                    return (
                      <tr key={p.id} className="hover:bg-slate-50/40 transition-colors">
                        <td className="py-3 px-3 font-semibold text-slate-800">
                          <div className="flex items-center gap-1.5">
                            <UserCircle2 className="h-4 w-4 text-slate-400" />
                            <span>{p.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-slate-500">
                          {p.age} / {p.gender.charAt(0)}
                        </td>
                        <td className="py-3 px-3">
                          <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                            p.type === 'IPD' ? 'bg-indigo-50 text-indigo-600' : 'bg-emerald-50 text-emerald-600'
                          }`}>
                            {p.type}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-500 max-w-[150px] truncate" title={p.complaint}>
                          {p.complaint}
                        </td>
                        <td className="py-3 px-3 text-slate-400 text-[10px]">{registerTime}</td>
                        <td className="py-3 px-3 text-center">
                          <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            p.status === 'Registered' ? 'bg-slate-100 text-slate-700' :
                            p.status === 'Triage' ? 'bg-amber-100 text-amber-700' :
                            p.status === 'Under Treatment' ? 'bg-indigo-100 text-indigo-700' :
                            'bg-emerald-100 text-emerald-700'
                          }`}>
                            <span className="w-1 h-1 bg-current rounded-full"></span>
                            {p.status}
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

        {/* Dynamic National Scheme footnote */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-[10px] font-sans text-slate-400">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            <span>PM-JAY National Health Registry Interoperable Scheme Active</span>
          </div>
          <span>Digital Sandbox</span>
        </div>
      </div>

    </div>
  );
};
