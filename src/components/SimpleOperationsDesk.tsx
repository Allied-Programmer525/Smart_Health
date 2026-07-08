/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { HealthCentre, Medicine, Patient, Bed, DoctorAttendance } from '../types';
import { useLanguage } from './LanguageContext';
import {
  UserPlus,
  Package,
  BedDouble,
  Stethoscope,
  Plus,
  Minus,
  Check,
  Search,
  Sparkles,
  HelpCircle,
  ArrowRight,
  ArrowLeft,
  Activity,
  AlertTriangle
} from 'lucide-react';

interface SimpleOperationsDeskProps {
  healthCentres: HealthCentre[];
  medicines: Medicine[];
  patients: Patient[];
  beds: Bed[];
  attendance: DoctorAttendance[];
  onRegisterPatient: (data: any) => Promise<void>;
  onAdjustStock: (id: string, adjustment: number) => Promise<void>;
  onDischargePatient: (id: string) => Promise<void>;
  onToggleAttendance: (id: string, status: 'Present' | 'Absent' | 'On Leave') => Promise<void>;
  activeCentreId: string;
}

export const SimpleOperationsDesk: React.FC<SimpleOperationsDeskProps> = ({
  healthCentres,
  medicines,
  patients,
  beds,
  attendance,
  onRegisterPatient,
  onAdjustStock,
  onDischargePatient,
  onToggleAttendance,
  activeCentreId
}) => {
  const { t } = useLanguage();
  const [activeSubView, setActiveSubView] = useState<'menu' | 'register' | 'stock' | 'beds' | 'staff'>('menu');
  
  // States for search & filter
  const [searchQuery, setSearchQuery] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Patient Register form states
  const [patName, setPatName] = useState('');
  const [patAge, setPatAge] = useState('');
  const [patGender, setPatGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [patContact, setPatContact] = useState('');
  const [patComplaint, setPatComplaint] = useState('');
  const [patType, setPatType] = useState<'OPD' | 'IPD'>('OPD');
  const [patBedType, setPatBedType] = useState<'General' | 'ICU' | 'Maternity' | 'Pediatric'>('General');
  const [isSubmittingPatient, setIsSubmittingPatient] = useState(false);

  // AI Ask state
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [isAskingAi, setIsAskingAi] = useState(false);

  // Filter items by active center
  const filteredMedicines = medicines.filter(
    m => activeCentreId === 'hc-all' || m.healthCentreId === activeCentreId
  );
  
  const filteredBeds = beds.filter(
    b => activeCentreId === 'hc-all' || b.healthCentreId === activeCentreId
  );

  const filteredAttendance = attendance.filter(
    a => activeCentreId === 'hc-all' || a.healthCentreId === activeCentreId
  );

  const activeCentreName = activeCentreId === 'hc-all'
    ? 'All Block Facilities'
    : healthCentres.find(hc => hc.id === activeCentreId)?.name || 'Local PHC';

  // Trigger brief alert animation/banner
  const showToast = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 4000);
  };

  // Actions
  const handlePatientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patName || !patAge || !patComplaint) {
      alert('Please fill out Name, Age, and primary complaint.');
      return;
    }
    setIsSubmittingPatient(true);
    try {
      const selectedCentre = activeCentreId === 'hc-all' ? 'hc-1' : activeCentreId;
      await onRegisterPatient({
        name: patName,
        age: parseInt(patAge, 10),
        gender: patGender,
        contact: patContact || '9876543210',
        type: patType,
        complaint: patComplaint,
        bedType: patType === 'IPD' ? patBedType : undefined,
        healthCentreId: selectedCentre
      });
      showToast(`Successfully registered ${patName} (${patType})`);
      // Reset form
      setPatName('');
      setPatAge('');
      setPatContact('');
      setPatComplaint('');
      setActiveSubView('menu');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingPatient(false);
    }
  };

  const handleQuickAdjustStock = async (medicineId: string, adjustment: number, name: string) => {
    try {
      await onAdjustStock(medicineId, adjustment);
      showToast(`Updated ${name} stock by ${adjustment > 0 ? '+' : ''}${adjustment} units`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleQuickDischarge = async (bedId: string, patientName: string) => {
    try {
      await onDischargePatient(bedId);
      showToast(`Discharged ${patientName} and freed bed`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleQuickToggleAttendance = async (id: string, currentStatus: string, docName: string) => {
    const nextStatus = currentStatus === 'Present' ? 'Absent' : 'Present';
    try {
      await onToggleAttendance(id, nextStatus);
      showToast(`Dr. ${docName} marked as ${nextStatus === 'Present' ? 'PRESENT (On Duty)' : 'ABSENT (Off Duty)'}`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAskAi = async () => {
    if (!aiQuestion.trim()) return;
    setIsAskingAi(true);
    setAiAnswer('');
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: aiQuestion })
      });
      const data = await res.json();
      setAiAnswer(data.reply || 'No response from system.');
    } catch (err) {
      console.error(err);
      setAiAnswer('Error contacting Smart Health AI.');
    } finally {
      setIsAskingAi(false);
    }
  };

  // Pre-loaded easy-tap questions
  const quickQuestions = [
    'What medicines are critically low?',
    'Any doctors absent today?',
    'What is the bed availability?',
    'Explain child immunization schedule'
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 font-sans">
      
      {/* Toast Alert Banner */}
      {successMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white font-semibold text-sm px-6 py-3.5 rounded-2xl shadow-2xl flex items-center gap-2.5 animate-bounce">
          <Check className="h-5 w-5 bg-white text-emerald-600 rounded-full p-0.5 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Mode Header Card */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-3xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2 bg-emerald-500/30 text-emerald-100 text-[10px] uppercase font-bold tracking-wider w-fit px-3 py-1 rounded-full border border-emerald-400/20">
            <Activity className="h-3.5 w-3.5 animate-pulse" />
            Easy-to-Use Operational Mode Active
          </div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">Guided PHC Operations Desk</h2>
          <p className="text-xs text-emerald-50/80 max-w-xl">
            Designed for extreme simplicity, high-contrast readability, and quick touch screen inputs. 
            Currently managing: <strong className="text-white underline">{activeCentreName}</strong>.
          </p>
        </div>
        <div className="absolute right-0 bottom-0 translate-x-8 translate-y-8 opacity-10">
          <Activity className="w-64 h-64" />
        </div>
      </div>

      {/* MAIN EASY PANEL VIEWS */}
      
      {/* 1. MAIN GRID SELECTION */}
      {activeSubView === 'menu' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            
            {/* Quick Register */}
            <button
              onClick={() => setActiveSubView('register')}
              className="bg-white hover:bg-slate-50 border border-slate-150 rounded-3xl p-6 shadow-sm flex flex-col text-left transition-all hover:scale-[1.02] active:scale-95 group"
            >
              <div className="bg-emerald-50 text-emerald-600 p-4 rounded-2xl w-fit group-hover:bg-emerald-600 group-hover:text-white transition-all">
                <UserPlus className="h-7 w-7" />
              </div>
              <h3 className="font-bold text-slate-800 text-base mt-4">1. Register New Patient</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Add a patient to the OPD queue or admit them to an inpatient ward in 2 simple steps.
              </p>
            </button>

            {/* Quick Stock */}
            <button
              onClick={() => setActiveSubView('stock')}
              className="bg-white hover:bg-slate-50 border border-slate-150 rounded-3xl p-6 shadow-sm flex flex-col text-left transition-all hover:scale-[1.02] active:scale-95 group"
            >
              <div className="bg-indigo-50 text-indigo-600 p-4 rounded-2xl w-fit group-hover:bg-indigo-600 group-hover:text-white transition-all">
                <Package className="h-7 w-7" />
              </div>
              <h3 className="font-bold text-slate-800 text-base mt-4">2. Update Medicine Stock</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Quickly add or subtract tablets/supplies with giant easy-tap counter buttons.
              </p>
            </button>

            {/* Quick Beds */}
            <button
              onClick={() => setActiveSubView('beds')}
              className="bg-white hover:bg-slate-50 border border-slate-150 rounded-3xl p-6 shadow-sm flex flex-col text-left transition-all hover:scale-[1.02] active:scale-95 group"
            >
              <div className="bg-amber-50 text-amber-600 p-4 rounded-2xl w-fit group-hover:bg-amber-600 group-hover:text-white transition-all">
                <BedDouble className="h-7 w-7" />
              </div>
              <h3 className="font-bold text-slate-800 text-base mt-4">3. Check Out Beds</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                View currently occupied general or ICU beds, and discharge recovering patients easily.
              </p>
            </button>

            {/* Quick Staffing */}
            <button
              onClick={() => setActiveSubView('staff')}
              className="bg-white hover:bg-slate-50 border border-slate-150 rounded-3xl p-6 shadow-sm flex flex-col text-left transition-all hover:scale-[1.02] active:scale-95 group"
            >
              <div className="bg-teal-50 text-teal-600 p-4 rounded-2xl w-fit group-hover:bg-teal-600 group-hover:text-white transition-all">
                <Stethoscope className="h-7 w-7" />
              </div>
              <h3 className="font-bold text-slate-800 text-base mt-4">4. Doctor Duty In/Out</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Tap doctor avatars to easily toggled their attendance on and off duty for today.
              </p>
            </button>

          </div>

          {/* SIMPLIFIED AI KNOWLEDGE CORNER */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2 mb-3">
              <Sparkles className="h-4.5 w-4.5 text-emerald-500" />
              Smart Health AI Assistant (Easy Tap Mode)
            </h3>
            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              Have a question about operations, public health rules, or dosage? Choose an option below or type it simply:
            </p>

            {/* Quick Suggestion Chips */}
            <div className="flex flex-wrap gap-2 mb-4">
              {quickQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setAiQuestion(q);
                    // trigger query right away
                    setTimeout(() => handleAskAi(), 50);
                  }}
                  className="bg-slate-50 hover:bg-emerald-50 border border-slate-100 hover:border-emerald-200 text-slate-600 hover:text-emerald-700 text-[11px] font-medium py-1.5 px-3 rounded-xl transition-all"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* AI Text Box */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Type your question simply (e.g. 'How many beds are free in Vikasnagar?')"
                value={aiQuestion}
                onChange={(e) => setAiQuestion(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAskAi()}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white"
              />
              <button
                onClick={handleAskAi}
                disabled={isAskingAi}
                className="bg-slate-900 hover:bg-emerald-600 text-white font-medium text-xs py-3 px-5 rounded-2xl transition-all shadow-sm flex items-center gap-1.5 shrink-0 disabled:opacity-50"
              >
                {isAskingAi ? 'Thinking...' : 'Ask AI'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Answer Display */}
            {aiAnswer && (
              <div className="mt-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 text-xs text-slate-700 leading-relaxed animate-fadeIn">
                <div className="font-bold text-emerald-800 mb-1 flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-emerald-600" />
                  Smart Health AI Core:
                </div>
                <div className="whitespace-pre-line text-slate-600">{aiAnswer}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. SIMPLE REGISTER PATIENT SCREEN */}
      {activeSubView === 'register' && (
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-50 pb-4">
            <div className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-emerald-600" />
              <h3 className="font-bold text-slate-800 text-sm">Register New Patient</h3>
            </div>
            <button
              onClick={() => setActiveSubView('menu')}
              className="text-xs text-slate-400 hover:text-slate-800 flex items-center gap-1"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Main
            </button>
          </div>

          <form onSubmit={handlePatientSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              {/* Name */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-600 block">Patient's Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Kumar"
                  value={patName}
                  onChange={(e) => setPatName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white"
                />
              </div>

              {/* Age */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-600 block">Age (Years) *</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 42"
                  value={patAge}
                  onChange={(e) => setPatAge(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white"
                />
              </div>

              {/* Gender */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-600 block">Gender</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Male', 'Female', 'Other'] as const).map(g => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setPatGender(g)}
                      className={`py-3.5 px-3 rounded-2xl text-xs font-semibold text-center border transition-all ${
                        patGender === g
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Contact */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-600 block">Contact Phone Number</label>
                <input
                  type="tel"
                  placeholder="e.g. 9876543210 (Optional)"
                  value={patContact}
                  onChange={(e) => setPatContact(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white"
                />
              </div>

              {/* Patient Type (OPD/IPD) */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-600 block">Type of Consultation</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPatType('OPD')}
                    className={`py-4 px-4 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center justify-center gap-1 ${
                      patType === 'OPD'
                        ? 'bg-slate-900 text-white border-slate-900 shadow'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>OPD (General Visit)</span>
                    <span className="text-[9px] font-normal opacity-80">Walk-in consultation, no bed</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPatType('IPD')}
                    className={`py-4 px-4 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center justify-center gap-1 ${
                      patType === 'IPD'
                        ? 'bg-slate-900 text-white border-slate-900 shadow'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>IPD (Admission)</span>
                    <span className="text-[9px] font-normal opacity-80">Admit patient & reserve a bed</span>
                  </button>
                </div>
              </div>

              {/* Bed Type Selection (If IPD selected) */}
              {patType === 'IPD' && (
                <div className="space-y-2 animate-fadeIn">
                  <label className="text-xs font-bold text-slate-600 block">Bed Ward Preference</label>
                  <select
                    value={patBedType}
                    onChange={(e) => setPatBedType(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white"
                  >
                    <option value="General">General Ward Bed</option>
                    <option value="ICU">ICU Ward Bed</option>
                    <option value="Maternity">Maternity Ward Bed</option>
                    <option value="Pediatric">Pediatric Ward Bed</option>
                  </select>
                </div>
              )}

            </div>

            {/* Complaint */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 block">Primary Complaint / Symptoms *</label>
              <textarea
                required
                rows={3}
                placeholder="What symptoms or illnesses are they experiencing? (e.g. Acute high fever for 3 days with intense headache)"
                value={patComplaint}
                onChange={(e) => setPatComplaint(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white"
              />
            </div>

            {/* Submission Button */}
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={isSubmittingPatient}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold py-4 rounded-2xl transition-all shadow-md active:scale-95 disabled:opacity-50"
              >
                {isSubmittingPatient ? 'Registering Patient...' : 'Submit Patient Registration'}
              </button>
              <button
                type="button"
                onClick={() => setActiveSubView('menu')}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs py-4 px-6 rounded-2xl transition-all"
              >
                Cancel
              </button>
            </div>

          </form>
        </div>
      )}

      {/* 3. MEDICINE STOCK IN/OUT */}
      {activeSubView === 'stock' && (
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-50 pb-4">
            <div className="flex items-center gap-2">
              <Package className="h-5 w-5 text-indigo-600" />
              <h3 className="font-bold text-slate-800 text-sm">Quick Medicine Stock Counters</h3>
            </div>
            <button
              onClick={() => setActiveSubView('menu')}
              className="text-xs text-slate-400 hover:text-slate-800 flex items-center gap-1"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Main
            </button>
          </div>

          <div className="space-y-4">
            {/* Search filter */}
            <div className="relative">
              <Search className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search medicines (e.g. Paracetamol, Amoxicillin)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-11 pr-4 py-3 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white"
              />
            </div>

            {/* Stock List Grid */}
            <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-1">
              {filteredMedicines
                .filter(m => m.name.toLowerCase().includes(searchQuery.toLowerCase()))
                .map(med => {
                  const isLow = med.stock <= med.threshold;
                  return (
                    <div
                      key={med.id}
                      className={`border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                        isLow ? 'bg-amber-50/40 border-amber-200' : 'bg-slate-50/40 border-slate-100'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-800 text-xs">{med.name}</span>
                          <span className="text-[10px] bg-slate-100 text-slate-500 font-medium px-2 py-0.5 rounded-full">
                            Batch {med.batchNo}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 mt-1 text-[10px] text-slate-400">
                          <span>Category: <strong className="text-slate-600">{med.category}</strong></span>
                          <span>&bull;</span>
                          <span>Safety limit: <strong className="text-slate-600">{med.threshold} units</strong></span>
                        </div>
                      </div>

                      {/* Giant Easy click counters */}
                      <div className="flex items-center gap-3">
                        <div className="text-right shrink-0 mr-2">
                          <span className={`text-base font-bold block ${isLow ? 'text-amber-600' : 'text-slate-800'}`}>
                            {med.stock} Units
                          </span>
                          {isLow && (
                            <span className="text-[9px] font-bold text-amber-500 flex items-center justify-end gap-0.5 mt-0.5">
                              <AlertTriangle className="h-3 w-3" /> LOW STOCK
                            </span>
                          )}
                        </div>

                        {/* Adjusters */}
                        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1.5 shadow-sm">
                          <button
                            onClick={() => handleQuickAdjustStock(med.id, -50, med.name)}
                            className="bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-bold h-8 px-2.5 rounded-lg active:scale-90 transition-all"
                          >
                            -50
                          </button>
                          <button
                            onClick={() => handleQuickAdjustStock(med.id, -10, med.name)}
                            className="bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-bold h-8 px-2 rounded-lg active:scale-90 transition-all"
                          >
                            -10
                          </button>
                          <span className="text-[10px] font-bold text-slate-400 px-1 select-none">ADJUST</span>
                          <button
                            onClick={() => handleQuickAdjustStock(med.id, 10, med.name)}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 text-[10px] font-bold h-8 px-2 rounded-lg active:scale-90 transition-all"
                          >
                            +10
                          </button>
                          <button
                            onClick={() => handleQuickAdjustStock(med.id, 50, med.name)}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold h-8 px-2.5 rounded-lg active:scale-90 transition-all"
                          >
                            +50
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* 4. EASY BED DISCHARGE */}
      {activeSubView === 'beds' && (
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-50 pb-4">
            <div className="flex items-center gap-2">
              <BedDouble className="h-5 w-5 text-amber-600" />
              <h3 className="font-bold text-slate-800 text-sm">Discharge Recovery Patients</h3>
            </div>
            <button
              onClick={() => setActiveSubView('menu')}
              className="text-xs text-slate-400 hover:text-slate-800 flex items-center gap-1"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Main
            </button>
          </div>

          <p className="text-xs text-slate-500">
            Admitted inpatient beds across your facility. Press **Discharge** below when patients are ready to depart.
          </p>

          <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-1">
            {filteredBeds.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs">
                No bed facilities mapped to your active center filter scope.
              </div>
            ) : (
              filteredBeds.map(bed => (
                <div
                  key={bed.id}
                  className={`border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                    bed.occupied ? 'bg-indigo-50/30 border-indigo-100' : 'bg-slate-50/50 border-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-xl shrink-0 ${bed.occupied ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                      <BedDouble className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 text-xs">Bed {bed.number}</span>
                        <span className="text-[9px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded-full">
                          {bed.type} Ward
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">
                        {bed.occupied ? (
                          <span>Admitted: <strong className="text-indigo-600 font-semibold">{bed.patientName}</strong></span>
                        ) : (
                          <span className="text-slate-400">Vaccant & Cleaned</span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div>
                    {bed.occupied ? (
                      <button
                        onClick={() => handleQuickDischarge(bed.id, bed.patientName || 'Patient')}
                        className="bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white font-bold text-[11px] py-2.5 px-4 rounded-xl transition-all shadow-sm active:scale-95 border border-rose-100"
                      >
                        Discharge Patient
                      </button>
                    ) : (
                      <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-3 py-1.5 rounded-lg border border-emerald-100">
                        AVAILABLE
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 5. EASY DOCTOR ATTENDANCE STAFFING */}
      {activeSubView === 'staff' && (
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-50 pb-4">
            <div className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-teal-600" />
              <h3 className="font-bold text-slate-800 text-sm">Mark Doctor Duty Presence</h3>
            </div>
            <button
              onClick={() => setActiveSubView('menu')}
              className="text-xs text-slate-400 hover:text-slate-800 flex items-center gap-1"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Main
            </button>
          </div>

          <p className="text-xs text-slate-500">
            Tap a doctor's toggle button to quickly mark them as **On Duty (Present)** or **Off Duty (Absent)** for today.
          </p>

          <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-1">
            {filteredAttendance.map(doc => {
              const isPresent = doc.status === 'Present';
              return (
                <div
                  key={doc.id}
                  className={`border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                    isPresent ? 'bg-emerald-50/20 border-emerald-100' : 'bg-slate-50/50 border-slate-150'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-3.5 rounded-xl shrink-0 ${isPresent ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-200 text-slate-500'}`}>
                      <Stethoscope className="h-5.5 w-5.5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-xs">Dr. {doc.doctorName}</h4>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Specialty: <strong className="text-slate-500 font-semibold">{doc.specialty}</strong>
                      </p>
                    </div>
                  </div>

                  <div>
                    <button
                      onClick={() => handleQuickToggleAttendance(doc.id, doc.status, doc.doctorName)}
                      className={`font-bold text-[11px] py-3 px-5 rounded-xl transition-all shadow-sm active:scale-95 border ${
                        isPresent
                          ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                          : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {isPresent ? '● Present (On Duty)' : '○ Absent (Tap to Check In)'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};
