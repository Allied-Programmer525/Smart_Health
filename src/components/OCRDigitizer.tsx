/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useLanguage } from './LanguageContext';
import { FileText, Upload, Sparkles, Check, ChevronRight, AlertCircle, RefreshCw } from 'lucide-react';

interface OCRDigitizerProps {
  onPatientDigitized: (patientData: any) => void;
  activeCentreId: string;
}

const SAMPLE_REGISTER_PAGES = [
  {
    title: "OPD Register - Row 42",
    text: "Patient: Savitaben Parmar, Age: 26, F. Contact: 9825102431. Type: OPD. Complains of high viral fever, sore throat, and severe body ache since 3 days."
  },
  {
    title: "Emergency Intake Ledger - Row 15",
    text: "Dr. Vivek admitted Ram Singh, 42 years, Male, under general ward. Complaint: severe diarrhea, food poisoning dehydration. Allocate bed immediately. Tel: 9408210345."
  },
  {
    title: "Maternity Ward Intake Sheet",
    text: "Name: Asha Solanki, 24/Female. Husband contact: 9901410221. Presenting with active labor contractions at 5cm dilation. Transfer immediately to IPD Maternity Wing."
  }
];

export const OCRDigitizer: React.FC<OCRDigitizerProps> = ({ onPatientDigitized, activeCentreId }) => {
  const { t } = useLanguage();
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [parsedData, setParsedData] = useState<any>(null);
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSampleSelect = (text: string) => {
    setInputText(text);
    setParsedData(null);
    setIsSuccess(false);
  };

  const handleDigitize = async () => {
    if (!inputText.trim() || isLoading) return;

    setIsLoading(true);
    setError('');
    setParsedData(null);
    setIsSuccess(false);

    try {
      const res = await fetch('/api/ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paperText: inputText })
      });

      if (!res.ok) {
        throw new Error('API server returned an error during parsing');
      }

      const result = await res.json();
      if (result.success && result.data) {
        setParsedData(result.data);
      } else {
        throw new Error('Could not parse clinical notes properly.');
      }
    } catch (err: any) {
      console.error(err);
      setError('Gemini OCR could not process this unstructured note. Please type clearly or use a sample preset.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmAndRegister = () => {
    if (!parsedData) return;
    
    // Inject active health centre context
    const patientPayload = {
      ...parsedData,
      healthCentreId: activeCentreId
    };

    onPatientDigitized(patientPayload);
    setIsSuccess(true);
    setParsedData(null);
    setInputText('');
  };

  return (
    <div id="ocr-digitizer-view" className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
      
      {/* Unstructured Raw Note Input Panel */}
      <div className="md:col-span-7 flex flex-col justify-between">
        <div>
          <h3 className="font-sans font-semibold text-slate-800 text-sm tracking-tight flex items-center gap-1.5 mb-1">
            <FileText className="h-4 w-4 text-emerald-500" />
            {t('ocrDigitize')}
          </h3>
          <p className="text-xs text-slate-500 font-sans mb-4">
            Digitize handwritten registries or paper ledger registers using Google Gemini intelligence into structured records.
          </p>

          {/* Quick Preset Presets */}
          <div className="mb-4">
            <span className="text-[10px] font-sans font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Select Sample Paper Log Preset
            </span>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_REGISTER_PAGES.map((sample, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSampleSelect(sample.text)}
                  className="text-[10px] font-sans font-medium text-slate-600 hover:text-emerald-600 bg-slate-50 hover:bg-emerald-50 border border-slate-100 hover:border-emerald-200 py-1.5 px-3 rounded-lg transition-all"
                >
                  {sample.title}
                </button>
              ))}
            </div>
          </div>

          {/* Text Area */}
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={t('ocrPrompt')}
            rows={5}
            className="w-full bg-slate-50 border border-slate-100 focus:border-emerald-500 focus:bg-white text-xs font-sans p-3.5 rounded-xl focus:outline-none transition-all leading-relaxed text-slate-700"
          />
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-between gap-3 mt-4">
          <div className="text-[10px] text-slate-400 font-sans flex items-center gap-1">
            <Upload className="h-3.5 w-3.5" />
            <span>Accepts typed or scanned transcripts</span>
          </div>

          <button
            onClick={handleDigitize}
            disabled={!inputText.trim() || isLoading}
            className="bg-slate-900 hover:bg-emerald-600 disabled:bg-slate-200 text-white text-xs font-sans font-medium py-2 px-4 rounded-xl transition-all flex items-center gap-1.5 select-none active:scale-95 shrink-0"
          >
            {isLoading ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {t('digitize')}
          </button>
        </div>
      </div>

      {/* Structured Parse Result / Confirmation Panel */}
      <div className="md:col-span-5 bg-slate-50/50 rounded-2xl border border-slate-100 p-5 flex flex-col justify-center min-h-[220px]">
        {isLoading && (
          <div className="flex flex-col items-center justify-center text-center py-6">
            <RefreshCw className="h-8 w-8 text-emerald-500 animate-spin mb-3" />
            <span className="text-xs font-sans font-medium text-slate-600">Gemini Neural Extraction Active...</span>
            <span className="text-[10px] font-sans text-slate-400 mt-1">Deconstructing terminology and identifying fields</span>
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center text-center p-3 text-red-700">
            <AlertCircle className="h-8 w-8 text-red-500 mb-2" />
            <span className="text-xs font-sans font-semibold">{error}</span>
          </div>
        )}

        {isSuccess && (
          <div className="flex flex-col items-center justify-center text-center py-6">
            <div className="bg-emerald-100 text-emerald-700 p-2.5 rounded-full mb-3">
              <Check className="h-6 w-6" />
            </div>
            <span className="text-xs font-sans font-semibold text-slate-800">Registration Successful!</span>
            <span className="text-[10px] text-slate-500 font-sans mt-1">
              Patient record has been digitized, allocated to hospital index, and logged to audit trails.
            </span>
          </div>
        )}

        {!parsedData && !isLoading && !error && !isSuccess && (
          <div className="flex flex-col items-center text-center text-slate-400 py-6 font-sans">
            <Sparkles className="h-8 w-8 text-slate-300 mb-2" />
            <span className="text-xs font-semibold">Structured Data Panel</span>
            <span className="text-[10px] mt-1 px-4 leading-relaxed">
              Select one of the presets or paste unstructured intake notes, then click "Digitize with Gemini OCR" to view parsed patient records.
            </span>
          </div>
        )}

        {parsedData && !isLoading && !error && (
          <div className="flex flex-col justify-between h-full">
            <div>
              <span className="text-[10px] font-sans font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full inline-block mb-3.5">
                AI Extract Successful
              </span>
              
              <h4 className="font-sans font-semibold text-slate-800 text-sm mb-3">
                Extracted Registry Records
              </h4>

              <div className="space-y-2.5 text-xs font-sans">
                <div className="flex justify-between border-b border-slate-100/60 pb-1.5">
                  <span className="text-slate-400">Patient Name</span>
                  <span className="font-medium text-slate-700">{parsedData.name}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100/60 pb-1.5">
                  <span className="text-slate-400">Age / Gender</span>
                  <span className="font-medium text-slate-700">
                    {parsedData.age} Years / {parsedData.gender}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-100/60 pb-1.5">
                  <span className="text-slate-400">Contact Number</span>
                  <span className="font-medium text-slate-700">{parsedData.contact}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100/60 pb-1.5">
                  <span className="text-slate-400">Service Type</span>
                  <span className="font-medium text-slate-700">{parsedData.type}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100/60 pb-1.5">
                  <span className="text-slate-400">Primary Diagnosis</span>
                  <span className="font-medium text-slate-700 truncate max-w-[180px]">{parsedData.complaint}</span>
                </div>
                {parsedData.type === 'IPD' && parsedData.bedType && (
                  <div className="flex justify-between border-b border-slate-100/60 pb-1.5">
                    <span className="text-slate-400">Bed Allocation Preference</span>
                    <span className="font-medium text-indigo-600">{parsedData.bedType} Ward</span>
                  </div>
                )}
              </div>
            </div>

            {/* Confirm Registration action */}
            <button
              onClick={handleConfirmAndRegister}
              className="mt-5 w-full bg-slate-900 hover:bg-emerald-600 text-white text-xs font-sans font-medium py-2 px-4 rounded-xl transition-all flex items-center justify-center gap-1 select-none active:scale-95"
            >
              <span>Confirm &amp; Auto-Register</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
