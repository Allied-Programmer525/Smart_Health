/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from './LanguageContext';
import { Send, Bot, User, Mic, MicOff, Volume2, Sparkles, AlertCircle } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}

export const AIChatbot: React.FC = () => {
  const { t, language } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      role: 'model',
      content: 'Hello! I am your Smart Health AI Assistant, connected to Kalyanpur District Hub. I can help you monitor medicine stockouts, recommend resource redeployments, look up bed occupancies, and check doctor active shifts. What operational assistance do you need?',
      timestamp: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto Scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Web Speech API Initialization for Multi-language Voice Commands
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;

      // Select language code based on current portal language
      // 'en' -> 'en-IN', 'hi' -> 'hi-IN', 'gu' -> 'gu-IN' etc.
      if (language === 'hi') recognition.lang = 'hi-IN';
      else if (language === 'gu') recognition.lang = 'gu-IN';
      else if (language === 'mr') recognition.lang = 'mr-IN';
      else if (language === 'ta') recognition.lang = 'ta-IN';
      else if (language === 'te') recognition.lang = 'te-IN';
      else if (language === 'bn') recognition.lang = 'bn-IN';
      else recognition.lang = 'en-IN';

      recognition.onstart = () => {
        setIsListening(true);
        setSpeechError('');
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setSpeechError(`Speech error: ${event.error}. Please try again.`);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [language]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      setSpeechError('Speech recognition is not supported in this browser. Try Chrome.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error('Failed to start speech recognition:', err);
      }
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: input,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    const promptToSend = input;
    setInput('');
    setIsLoading(true);

    try {
      // Gather history for context
      const chatHistory = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: promptToSend, history: chatHistory })
      });

      if (!res.ok) {
        throw new Error('API server returned an error');
      }

      const data = await res.json();
      
      const botMsg: ChatMessage = {
        id: `msg-${Date.now()}`,
        role: 'model',
        content: data.reply || 'Sorry, I could not understand the request.',
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error('Error sending chat message:', err);
      setMessages(prev => [
        ...prev,
        {
          id: `msg-err-${Date.now()}`,
          role: 'model',
          content: 'I had trouble connecting to the Kalyanpur AI Core. Please check if your GEMINI_API_KEY is configured in the secrets menu, or try submitting the prompt again.',
          timestamp: new Date().toISOString()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Sample quick queries
  const handleQuickQuery = (query: string) => {
    setInput(query);
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      // Stop current voice
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      if (language === 'hi') utterance.lang = 'hi-IN';
      else if (language === 'gu') utterance.lang = 'gu-IN';
      else utterance.lang = 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div id="ai-clinical-chatbot" className="flex flex-col bg-white border border-slate-100 rounded-2xl shadow-sm h-[480px]">
      
      {/* Chat Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50 rounded-t-2xl">
        <div className="flex items-center gap-2.5">
          <div className="bg-emerald-100 text-emerald-700 p-2 rounded-xl">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-sans font-semibold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
              {t('chatbot')}
              <span className="inline-flex items-center bg-emerald-50 text-emerald-600 text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                <Sparkles className="h-2 w-2 mr-0.5" />
                GEMINI FLASH
              </span>
            </h3>
            <p className="text-[10px] text-slate-400 font-sans">
              District Logistics &amp; Health Operations Advisor
            </p>
          </div>
        </div>

        <span className="text-[10px] font-mono font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
          ONLINE
        </span>
      </div>

      {/* Messages Scroll Panel */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-3 max-w-[85%] ${
              m.role === 'user' ? 'ml-auto flex-row-reverse' : ''
            }`}
          >
            {/* Avatar icon */}
            <div className={`p-2 rounded-xl shrink-0 ${
              m.role === 'user' ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-700'
            }`}>
              {m.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>

            {/* Bubble Body */}
            <div className="flex flex-col gap-1">
              <div className={`rounded-2xl p-3 text-xs leading-relaxed font-sans ${
                m.role === 'user'
                  ? 'bg-slate-900 text-white rounded-tr-none'
                  : 'bg-slate-50 text-slate-700 border border-slate-100 rounded-tl-none'
              }`}>
                {m.content}
              </div>
              <div className={`flex items-center gap-1.5 text-[9px] text-slate-400 font-sans px-1 ${
                m.role === 'user' ? 'justify-end' : 'justify-start'
              }`}>
                <span>{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                {m.role === 'model' && (
                  <button
                    onClick={() => speakText(m.content)}
                    className="text-slate-400 hover:text-emerald-500 transition-colors p-0.5"
                    title="Speak text"
                  >
                    <Volume2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Loading skeleton */}
        {isLoading && (
          <div className="flex items-start gap-3 max-w-[85%]">
            <div className="p-2 rounded-xl shrink-0 bg-slate-100 text-slate-700 animate-pulse">
              <Bot className="h-4 w-4" />
            </div>
            <div className="flex flex-col gap-1">
              <div className="bg-slate-50 border border-slate-100 rounded-2xl rounded-tl-none p-3 text-xs text-slate-400 font-sans flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75"></span>
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150"></span>
                <span>Gemini is analyzing District clinical records...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Queries Suggestion Grid */}
      {messages.length === 1 && (
        <div className="px-6 py-2 border-t border-slate-50 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          <button
            onClick={() => handleQuickQuery("Which PHC has a critical shortage of medicines?")}
            className="text-left text-[10px] text-slate-500 hover:text-emerald-600 bg-slate-50 hover:bg-emerald-50 border border-slate-100 hover:border-emerald-200 rounded-lg p-2 transition-all font-sans font-medium truncate"
          >
            "Which PHC has critical medicine shortages?"
          </button>
          <button
            onClick={() => handleQuickQuery("Check active staffing anomalies in Kalyanpur District.")}
            className="text-left text-[10px] text-slate-500 hover:text-emerald-600 bg-slate-50 hover:bg-emerald-50 border border-slate-100 hover:border-emerald-200 rounded-lg p-2 transition-all font-sans font-medium truncate"
          >
            "Check active staffing anomalies."
          </button>
        </div>
      )}

      {/* Speech Error Warning panel */}
      {speechError && (
        <div className="mx-6 mb-2 bg-red-50 border border-red-100 text-red-700 p-2 rounded-xl text-[10px] flex items-center gap-1.5">
          <AlertCircle className="h-3.5 w-3.5 text-red-500 shrink-0" />
          <span>{speechError}</span>
        </div>
      )}

      {/* Input panel */}
      <form onSubmit={handleSend} className="p-4 border-t border-slate-100 flex items-center gap-2">
        {/* Microphone voice controller */}
        <button
          type="button"
          onClick={toggleListening}
          className={`p-2.5 rounded-xl transition-all ${
            isListening
              ? 'bg-red-500 text-white animate-pulse'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700'
          }`}
          title="Voice Command"
        >
          {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isListening ? 'Listening...' : t('voiceCommandPrompt')}
          className="flex-1 bg-slate-50 focus:bg-white text-slate-800 text-xs py-2.5 px-4 rounded-xl border border-slate-100 focus:border-emerald-500 focus:outline-none transition-all font-sans"
          disabled={isLoading}
        />

        <button
          type="submit"
          className="bg-slate-900 hover:bg-emerald-600 text-white p-2.5 rounded-xl transition-all shrink-0 active:scale-95"
          disabled={!input.trim() || isLoading}
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};
