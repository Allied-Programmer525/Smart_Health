/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AIRecommendation } from '../types';
import { useLanguage } from './LanguageContext';
import { Sparkles, Check, X, ShieldAlert, ArrowRight, Activity, Zap, RefreshCw } from 'lucide-react';

interface AIRecommendationsListProps {
  recommendations: AIRecommendation[];
  onAction: (id: string, action: 'Approved' | 'Declined') => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

export const AIRecommendationsList: React.FC<AIRecommendationsListProps> = ({
  recommendations,
  onAction,
  onGenerate,
  isGenerating
}) => {
  const { t } = useLanguage();
  const [selectedRecId, setSelectedRecId] = useState<string | null>(null);

  // Sorting: Pending first, then priority High to Low
  const sortedRecs = [...recommendations].sort((a, b) => {
    if (a.status === 'Pending' && b.status !== 'Pending') return -1;
    if (a.status !== 'Pending' && b.status === 'Pending') return 1;
    if (a.priority === 'high' && b.priority !== 'high') return -1;
    if (a.priority !== 'high' && b.priority === 'high') return 1;
    return 0;
  });

  const getPriorityBadge = (prio: 'high' | 'medium' | 'low') => {
    if (prio === 'high') return 'bg-rose-50 text-rose-600 border border-rose-100';
    if (prio === 'medium') return 'bg-amber-50 text-amber-600 border border-amber-100';
    return 'bg-slate-50 text-slate-500 border border-slate-100';
  };

  const getStatusBadge = (status: 'Pending' | 'Approved' | 'Declined') => {
    if (status === 'Approved') return 'bg-emerald-50 text-emerald-600 border border-emerald-100';
    if (status === 'Declined') return 'bg-red-50 text-red-600 border border-red-100';
    return 'bg-indigo-50 text-indigo-600 border border-indigo-100';
  };

  return (
    <div id="ai-recommendations-section" className="space-y-6">
      
      {/* AI Recommendations Header Control Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 border border-slate-100 rounded-2xl p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="bg-emerald-100 text-emerald-700 p-2 rounded-xl">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-sans font-semibold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
              Clinical Supply Redistribution &amp; Bed Allocator
            </h3>
            <p className="text-xs text-slate-500 font-sans leading-relaxed">
              Real-time resource forecasting engine utilizing Random Forest predictions of medicine stockouts and patient footfall.
            </p>
          </div>
        </div>

        <button
          onClick={onGenerate}
          disabled={isGenerating}
          className="bg-slate-900 hover:bg-emerald-600 disabled:bg-slate-200 text-white text-xs font-sans font-medium py-2.5 px-4 rounded-xl transition-all flex items-center justify-center gap-1.5 shrink-0 select-none active:scale-95 shadow-sm"
        >
          {isGenerating ? (
            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Zap className="h-3.5 w-3.5 animate-pulse" />
          )}
          Generate Live AI Suggestions
        </button>
      </div>

      {/* Grid displaying Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Recommendation Cards Scrollable Stack */}
        <div className="lg:col-span-7 space-y-4 max-h-[480px] overflow-y-auto pr-1">
          {sortedRecs.length === 0 ? (
            <div className="text-center py-10 bg-white border border-slate-100 rounded-2xl">
              <Sparkles className="h-10 w-10 text-slate-200 mx-auto mb-2" />
              <p className="text-xs font-sans font-medium text-slate-400">No active redistribution proposals.</p>
              <p className="text-[10px] text-slate-400 font-sans">Click 'Generate Live AI Suggestions' above to run models.</p>
            </div>
          ) : (
            sortedRecs.map((rec) => (
              <div
                key={rec.id}
                onClick={() => setSelectedRecId(rec.id)}
                className={`bg-white border p-5 rounded-2xl cursor-pointer transition-all ${
                  selectedRecId === rec.id
                    ? 'border-emerald-500 ring-2 ring-emerald-500/10'
                    : 'border-slate-100 hover:border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`text-[9px] font-sans font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${getPriorityBadge(rec.priority)}`}>
                      {rec.priority} Priority
                    </span>
                    <span className="text-slate-300">|</span>
                    <span className="text-xs font-sans text-slate-400 capitalize">{rec.type} Optimization</span>
                  </div>

                  <span className={`text-[10px] font-sans font-medium px-2 py-0.5 rounded ${getStatusBadge(rec.status)}`}>
                    {rec.status}
                  </span>
                </div>

                <h4 className="font-sans font-semibold text-slate-800 text-sm mt-2.5">
                  {rec.title}
                </h4>
                
                {/* Visual supply pipeline representation */}
                <div className="flex items-center gap-3.5 mt-3 py-2 px-3 bg-slate-50 rounded-xl text-xs font-sans text-slate-500">
                  <span className="font-medium text-slate-700 max-w-[120px] truncate">{rec.sourceName}</span>
                  <ArrowRight className="h-4 w-4 text-slate-300 shrink-0" />
                  <span className="font-medium text-slate-700 max-w-[120px] truncate">{rec.targetName}</span>
                </div>

                <p className="text-xs text-slate-400 font-sans mt-2.5 leading-relaxed line-clamp-2">
                  {rec.description}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Selected Recommendation Reasoning & Approval Panel */}
        <div className="lg:col-span-5 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between min-h-[360px]">
          {selectedRecId ? (
            (() => {
              const rec = recommendations.find(r => r.id === selectedRecId);
              if (!rec) return null;

              return (
                <div className="flex flex-col h-full justify-between gap-5">
                  <div className="space-y-4">
                    <div>
                      <span className={`text-[9px] font-sans font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${getPriorityBadge(rec.priority)}`}>
                        {rec.priority} PRIORITY
                      </span>
                      <h4 className="font-sans font-semibold text-slate-800 text-base tracking-tight mt-2 leading-snug">
                        {rec.title}
                      </h4>
                    </div>

                    {/* Transfer Details */}
                    <div className="bg-slate-50 rounded-xl border border-slate-100 p-4 space-y-3 text-xs font-sans text-slate-600">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Resource Sourced From</span>
                        <span className="font-semibold text-slate-700 text-right">{rec.sourceName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Recipient Spoke Facility</span>
                        <span className="font-semibold text-slate-700 text-right">{rec.targetName}</span>
                      </div>
                      <div className="flex justify-between border-t border-slate-100 pt-2">
                        <span className="text-slate-400">Item Specification</span>
                        <span className="font-semibold text-indigo-600 text-right">{rec.item}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Quantity / Period</span>
                        <span className="font-semibold text-slate-700 text-right">{rec.quantityOrDetails}</span>
                      </div>
                    </div>

                    {/* ML Reasoning Context block */}
                    <div>
                      <h5 className="font-sans font-bold text-slate-700 text-xs flex items-center gap-1 mb-2">
                        <ShieldAlert className="h-4 w-4 text-emerald-500 shrink-0" />
                        {t('reasoning')}
                      </h5>
                      <div className="bg-emerald-50/40 border border-emerald-100/60 rounded-xl p-3.5 text-xs font-sans text-slate-600 leading-relaxed shadow-inner">
                        {rec.reasoning}
                      </div>
                    </div>
                  </div>

                  {/* Actions (Only editable if pending) */}
                  {rec.status === 'Pending' ? (
                    <div className="flex items-center gap-3 border-t border-slate-100 pt-4 mt-2">
                      <button
                        onClick={() => onAction(rec.id, 'Declined')}
                        className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 font-sans font-medium text-xs py-2.5 px-4 rounded-xl transition-all border border-slate-200 hover:border-slate-300 flex items-center justify-center gap-1 select-none active:scale-95"
                      >
                        <X className="h-3.5 w-3.5" />
                        {t('decline')}
                      </button>

                      <button
                        onClick={() => onAction(rec.id, 'Approved')}
                        className="flex-1 bg-slate-900 hover:bg-emerald-600 text-white font-sans font-medium text-xs py-2.5 px-4 rounded-xl transition-all flex items-center justify-center gap-1 select-none active:scale-95 shadow-sm"
                      >
                        <Check className="h-3.5 w-3.5 animate-bounce" />
                        {t('approve')}
                      </button>
                    </div>
                  ) : (
                    <div className="text-center bg-slate-50 border border-slate-100 py-3 px-4 rounded-xl text-xs font-sans font-semibold text-slate-500 flex items-center justify-center gap-1.5 mt-4">
                      <Check className="h-4 w-4 text-emerald-500" />
                      <span>This AI Redistribution Recommendation has been {rec.status}!</span>
                    </div>
                  )}
                </div>
              );
            })()
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 text-xs font-sans text-center">
              <Sparkles className="h-10 w-10 text-slate-200 mb-2" />
              <span>Select an AI proposal on the left to verify Random Forest clinical rationale, source stocks, and execute actual logistics rebalancing.</span>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
