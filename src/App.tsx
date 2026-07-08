/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LanguageProvider, useLanguage } from './components/LanguageContext';
import { Dashboard } from './components/Dashboard';
import { InventoryManager } from './components/InventoryManager';
import { PatientRegister } from './components/PatientRegister';
import { BedDashboard } from './components/BedDashboard';
import { StaffingTracker } from './components/StaffingTracker';
import { LabStatus } from './components/LabStatus';
import { AIRecommendationsList } from './components/AIRecommendationsList';
import { OCRDigitizer } from './components/OCRDigitizer';
import { AuditLogsList } from './components/AuditLogsList';
import { AIChatbot } from './components/AIChatbot';
import { SimpleOperationsDesk } from './components/SimpleOperationsDesk';

import {
  HealthCentre,
  Medicine,
  Patient,
  Bed,
  DoctorAttendance,
  LabTest,
  Notification,
  AuditLog,
  AIRecommendation
} from './types';

import {
  Sparkles,
  LayoutDashboard,
  ShieldAlert,
  FolderLock,
  Stethoscope,
  Activity,
  Bot,
  Globe,
  Settings,
  Users,
  Beaker,
  FileText,
  Clock,
  Briefcase,
  AlertCircle
} from 'lucide-react';

type TabType = 
  | 'dashboard' 
  | 'pharmacy' 
  | 'patients' 
  | 'beds' 
  | 'staffing' 
  | 'lab' 
  | 'ai-recommendations' 
  | 'ocr' 
  | 'audit';

type RoleType = 'District Admin' | 'PHC Admin' | 'Doctor' | 'Lab Staff' | 'Pharmacist';

function PortalInner() {
  const { t, language, setLanguage } = useLanguage();
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [activeRole, setActiveRole] = useState<RoleType>('District Admin');
  const [activeCentreId, setActiveCentreId] = useState<string>('hc-all');
  const [isSimpleMode, setIsSimpleMode] = useState<boolean>(false);

  // DB States
  const [healthCentres, setHealthCentres] = useState<HealthCentre[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [beds, setBeds] = useState<Bed[]>([]);
  const [attendance, setAttendance] = useState<DoctorAttendance[]>([]);
  const [labTests, setLabTests] = useState<LabTest[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);

  // Page Load / Loading State
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isGeneratingRecs, setIsGeneratingRecs] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [utcTime, setUtcTime] = useState('');

  // Clock Update
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcTime(now.toUTCString().replace('GMT', 'UTC'));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Sync Initial State from server
  const loadPortalData = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const responses = await Promise.all([
        fetch('/api/health-centres').then(r => r.json()),
        fetch('/api/medicines').then(r => r.json()),
        fetch('/api/patients').then(r => r.json()),
        fetch('/api/beds').then(r => r.json()),
        fetch('/api/doctor-attendance').then(r => r.json()),
        fetch('/api/lab-tests').then(r => r.json()),
        fetch('/api/notifications').then(r => r.json()),
        fetch('/api/audit-logs').then(r => r.json()),
        fetch('/api/recommendations').then(r => r.json())
      ]);

      setHealthCentres(responses[0]);
      setMedicines(responses[1]);
      setPatients(responses[2]);
      setBeds(responses[3]);
      setAttendance(responses[4]);
      setLabTests(responses[5]);
      setNotifications(responses[6]);
      setAuditLogs(responses[7]);
      setRecommendations(responses[8]);
    } catch (err) {
      console.error('Error fetching API records:', err);
      setErrorMsg('Failed to sync with local Express Health Stack API server.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPortalData();
  }, []);

  // Actions
  const handleAdjustStock = async (id: string, adjustment: number) => {
    try {
      const res = await fetch(`/api/medicines/${id}/adjust`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adjustment, operator: `Pharmacist (${activeRole})` })
      });
      if (res.ok) {
        await loadPortalData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRegisterPatient = async (patientData: any) => {
    try {
      const res = await fetch('/api/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...patientData, operator: `Registrar (${activeRole})` })
      });
      if (res.ok) {
        await loadPortalData();
        setActiveTab('patients');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDischargePatient = async (id: string) => {
    try {
      const res = await fetch(`/api/beds/${id}/discharge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operator: `Doctor (${activeRole})` })
      });
      if (res.ok) {
        await loadPortalData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleAttendance = async (id: string, status: 'Present' | 'Absent' | 'On Leave') => {
    try {
      const res = await fetch('/api/doctor-attendance/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status, operator: `Supervisor (${activeRole})` })
      });
      if (res.ok) {
        await loadPortalData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleLabTest = async (id: string) => {
    try {
      const res = await fetch(`/api/lab-tests/${id}/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operator: `Lab Tech (${activeRole})` })
      });
      if (res.ok) {
        await loadPortalData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRecommendationAction = async (id: string, action: 'Approved' | 'Declined') => {
    try {
      const res = await fetch(`/api/recommendations/${id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, operator: `Admin (${activeRole})` })
      });
      if (res.ok) {
        await loadPortalData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerateRecommendations = async () => {
    setIsGeneratingRecs(true);
    try {
      const res = await fetch('/api/recommendations/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operator: `District Optimizer (${activeRole})` })
      });
      if (res.ok) {
        await loadPortalData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingRecs(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <Activity className="h-10 w-10 text-emerald-500 animate-spin mb-4" />
        <h2 className="font-semibold text-slate-800 text-sm">Boothing National Health Stack Nodes...</h2>
        <p className="text-[11px] text-slate-400 mt-1">Connecting API endpoints and booting predictive machine learning layers</p>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans p-6 text-center">
        <AlertCircle className="h-12 w-12 text-rose-500 mb-3" />
        <h2 className="font-semibold text-slate-800 text-base">{errorMsg}</h2>
        <p className="text-xs text-slate-500 mt-2 max-w-md leading-relaxed">
          The Express backend dev server might be booting up or restarting. Please click retry or wait a moment.
        </p>
        <button
          onClick={loadPortalData}
          className="mt-5 bg-slate-900 hover:bg-emerald-600 text-white text-xs font-medium py-2 px-4 rounded-xl shadow transition-all active:scale-95"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col justify-between">
      
      {/* Dynamic Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-100 px-6 py-3.5 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Logo & Portal Identity */}
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 text-white p-2.5 rounded-2xl shadow-sm">
              <Activity className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-sans font-bold text-slate-800 text-base tracking-tight leading-none">
                  Smart Health PHC District Portal
                </h1>
                <span className="bg-emerald-50 text-emerald-600 border border-emerald-100 text-[9px] font-bold px-1.5 py-0.5 rounded-full select-none">
                  Kalyanpur
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-sans mt-1">
                National Health Mission (NHM) Interoperable Logistics Sandbox
              </p>
            </div>
          </div>

          {/* Quick Context Switchers */}
          <div className="flex flex-wrap items-center gap-3.5 text-xs">
            
            {/* Easy-to-use Mode Toggle */}
            <button
              onClick={() => setIsSimpleMode(!isSimpleMode)}
              className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl border transition-all font-bold text-[11px] cursor-pointer shadow-sm ${
                isSimpleMode 
                  ? 'bg-emerald-600 text-white border-emerald-500 hover:bg-emerald-700 animate-pulse' 
                  : 'bg-indigo-50 text-indigo-700 border-indigo-100 hover:bg-indigo-100'
              }`}
            >
              <Sparkles className={`h-3.5 w-3.5 ${isSimpleMode ? 'text-white' : 'text-indigo-500'}`} />
              <span>{isSimpleMode ? 'Simple Mode ACTIVE' : 'Switch to Simple Mode'}</span>
            </button>

            {/* UTC Clock */}
            <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[10px] bg-slate-50 py-1.5 px-3 rounded-xl border border-slate-100">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              <span>{utcTime}</span>
            </div>

            {/* Language Selector */}
            <div className="flex items-center gap-1.5 bg-slate-50 py-1 px-2.5 rounded-xl border border-slate-100 text-slate-600 font-medium">
              <Globe className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="bg-transparent focus:outline-none text-[11px] font-semibold cursor-pointer"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="gu">ગુજરાતી</option>
                <option value="mr">मराठी</option>
                <option value="ta">தமிழ்</option>
                <option value="te">తెలుగు</option>
                <option value="bn">বাংলা</option>
              </select>
            </div>

            {/* Active Role Selector (Hackathon Roleplay simulator) */}
            <div className="flex items-center gap-1.5 bg-slate-50 py-1 px-2.5 rounded-xl border border-slate-100 text-slate-600 font-medium">
              <Briefcase className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={activeRole}
                onChange={(e) => setActiveRole(e.target.value as RoleType)}
                className="bg-transparent focus:outline-none text-[11px] font-semibold cursor-pointer text-indigo-600"
              >
                <option value="District Admin">Role: District Admin</option>
                <option value="PHC Admin">Role: PHC Admin</option>
                <option value="Doctor">Role: Doctor</option>
                <option value="Lab Staff">Role: Lab Staff</option>
                <option value="Pharmacist">Role: Pharmacist</option>
              </select>
            </div>

            {/* Health Centre Active Scope Selector */}
            <div className="flex items-center gap-1.5 bg-slate-50 py-1 px-2.5 rounded-xl border border-slate-100 text-slate-600 font-medium">
              <Settings className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={activeCentreId}
                onChange={(e) => setActiveCentreId(e.target.value)}
                className="bg-transparent focus:outline-none text-[11px] font-semibold cursor-pointer text-emerald-600"
              >
                <option value="hc-all">Scope: All Block Facilities</option>
                {healthCentres.map(hc => (
                  <option key={hc.id} value={hc.id}>
                    Scope: {hc.name}
                  </option>
                ))}
              </select>
            </div>

          </div>

        </div>
      </header>

      {/* Main Tab Navigation Header */}
      {!isSimpleMode && (
        <nav className="bg-white border-b border-slate-100 px-6 py-2 sticky top-[71px] z-30 shadow-sm overflow-x-auto">
          <div className="max-w-7xl mx-auto flex items-center gap-1.5 font-sans text-xs font-semibold scrollbar-none">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'dashboard' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>District Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('pharmacy')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'pharmacy' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Settings className="h-4 w-4" />
              <span>{t('pharmacyInventory')}</span>
            </button>

            <button
              onClick={() => setActiveTab('patients')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'patients' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Users className="h-4 w-4" />
              <span>{t('patientManagement')}</span>
            </button>

            <button
              onClick={() => setActiveTab('beds')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'beds' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Activity className="h-4 w-4" />
              <span>{t('bedDashboard')}</span>
            </button>

            <button
              onClick={() => setActiveTab('staffing')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'staffing' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Stethoscope className="h-4 w-4" />
              <span>{t('attendanceTracking')}</span>
            </button>

            <button
              onClick={() => setActiveTab('lab')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'lab' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Beaker className="h-4 w-4" />
              <span>{t('labAvailability')}</span>
            </button>

            <button
              onClick={() => setActiveTab('ai-recommendations')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'ai-recommendations' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Sparkles className="h-4 w-4 text-emerald-500" />
              <span>AI Resource Allocator</span>
            </button>

            <button
              onClick={() => setActiveTab('ocr')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'ocr' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <FileText className="h-4 w-4" />
              <span>{t('ocrDigitize')}</span>
            </button>

            <button
              onClick={() => setActiveTab('audit')}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'audit' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <FolderLock className="h-4 w-4" />
              <span>{t('auditLog')}</span>
            </button>
          </div>
        </nav>
      )}

      {/* Main Panel Content Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        
        {isSimpleMode ? (
          <SimpleOperationsDesk
            healthCentres={healthCentres}
            medicines={medicines}
            patients={patients}
            beds={beds}
            attendance={attendance}
            onRegisterPatient={handleRegisterPatient}
            onAdjustStock={handleAdjustStock}
            onDischargePatient={handleDischargePatient}
            onToggleAttendance={handleToggleAttendance}
            activeCentreId={activeCentreId}
          />
        ) : (
          <>
            {/* Dynamic component rendering based on active tab */}
            {activeTab === 'dashboard' && (
              <Dashboard
                healthCentres={healthCentres}
                medicines={medicines}
                patients={patients}
                notifications={notifications}
                selectedCentreId={activeCentreId === 'hc-all' ? 'hc-1' : activeCentreId}
                onSelectCentre={(id) => {
                  setActiveCentreId(id);
                  setActiveTab('dashboard');
                }}
              />
            )}

            {activeTab === 'pharmacy' && (
              <InventoryManager
                medicines={medicines}
                healthCentres={healthCentres}
                onAdjustStock={handleAdjustStock}
                activeCentreId={activeCentreId}
              />
            )}

            {activeTab === 'patients' && (
              <PatientRegister
                patients={patients}
                healthCentres={healthCentres}
                onRegister={handleRegisterPatient}
                activeCentreId={activeCentreId}
              />
            )}

            {activeTab === 'beds' && (
              <BedDashboard
                beds={beds}
                healthCentres={healthCentres}
                onDischargePatient={handleDischargePatient}
                activeCentreId={activeCentreId === 'hc-all' ? 'hc-1' : activeCentreId}
              />
            )}

            {activeTab === 'staffing' && (
              <StaffingTracker
                attendance={attendance}
                healthCentres={healthCentres}
                onToggleAttendance={handleToggleAttendance}
                activeCentreId={activeCentreId === 'hc-all' ? 'hc-1' : activeCentreId}
              />
            )}

            {activeTab === 'lab' && (
              <LabStatus
                labTests={labTests}
                healthCentres={healthCentres}
                onToggleTest={handleToggleLabTest}
                activeCentreId={activeCentreId === 'hc-all' ? 'hc-1' : activeCentreId}
              />
            )}

            {activeTab === 'ai-recommendations' && (
              <AIRecommendationsList
                recommendations={recommendations}
                onAction={handleRecommendationAction}
                onGenerate={handleGenerateRecommendations}
                isGenerating={isGeneratingRecs}
              />
            )}

            {activeTab === 'ocr' && (
              <OCRDigitizer
                onPatientDigitized={handleRegisterPatient}
                activeCentreId={activeCentreId === 'hc-all' ? 'hc-2' : activeCentreId}
              />
            )}

            {activeTab === 'audit' && (
              <AuditLogsList
                auditLogs={auditLogs}
                healthCentres={healthCentres}
              />
            )}
          </>
        )}

      </main>

      {/* Floating AI Chatbot drawer button */}
      <div className="fixed bottom-6 right-6 z-50">
        {isChatOpen ? (
          <div className="w-[360px] md:w-[400px] shadow-2xl relative">
            <button
              onClick={() => setIsChatOpen(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-slate-800 z-50 bg-slate-100 hover:bg-slate-200 p-1.5 rounded-full text-xs font-sans font-bold"
            >
              ESC
            </button>
            <AIChatbot />
          </div>
        ) : (
          <button
            onClick={() => setIsChatOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-full p-4 shadow-xl flex items-center gap-2 hover:scale-105 active:scale-95 transition-all select-none border border-emerald-500 font-sans font-semibold text-xs text-right animate-pulse"
          >
            <Bot className="h-5 w-5" />
            <span>Consult Gemini Core</span>
          </button>
        )}
      </div>

      {/* Modern, minimalist footer */}
      <footer className="bg-white border-t border-slate-100 py-6 px-6 text-center text-xs font-sans text-slate-400 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p>&copy; 2026 National Health Mission. Smart Health PHC Operations Hub.</p>
          <div className="flex gap-4">
            <span>NDHM Sandbox Compliance</span>
            <span>&bull;</span>
            <span>API Gateway V1.2.4</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <PortalInner />
    </LanguageProvider>
  );
}
