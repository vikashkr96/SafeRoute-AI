import React, { useState, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Radio,
  ShieldAlert,
  CheckCircle2,
  Sparkles,
  X,
  Volume2,
  AlertTriangle
} from 'lucide-react';
import { useSafety } from '../../context/SafetyContext';
import { VoiceAnalysisResponse } from '../../types';

export const VoiceDistressModal: React.FC = () => {
  const { isVoiceModalOpen, setIsVoiceModalOpen, analyzeVoiceCommand } = useSafety();

  const [isListening, setIsListening] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<VoiceAnalysisResponse | null>(null);
  const [recognitionInstance, setRecognitionInstance] = useState<any>(null);

  useEffect(() => {
    // Check if browser SpeechRecognition is available
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = async (event: any) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
        setIsListening(false);
        const result = await analyzeVoiceCommand(text);
        setAnalysisResult(result);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      setRecognitionInstance(recognition);
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionInstance?.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      setAnalysisResult(null);
      if (recognitionInstance) {
        try {
          recognitionInstance.start();
          setIsListening(true);
        } catch (e) {
          console.error(e);
        }
      } else {
        // Fallback simulation text
        handleSimulatedVoice("Help me, someone is following me!");
      }
    }
  };

  const handleSimulatedVoice = async (sampleText: string) => {
    setTranscript(sampleText);
    const res = await analyzeVoiceCommand(sampleText);
    setAnalysisResult(res);
  };

  if (!isVoiceModalOpen) return null;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="glass-panel p-6 rounded-3xl border border-indigo-500/40 max-w-lg w-full space-y-5 shadow-2xl relative">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
              <Mic className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Voice Distress AI Listener</h3>
              <p className="text-xs text-slate-400">Experimental Acoustic & Keyword Anomaly Detection</p>
            </div>
          </div>

          <button
            onClick={() => {
              setIsVoiceModalOpen(false);
              recognitionInstance?.stop();
            }}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Microphone Visualizer */}
        <div className="flex flex-col items-center justify-center py-6 px-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-center space-y-4">
          <button
            onClick={toggleListening}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all transform active:scale-95 shadow-xl ${
              isListening
                ? 'bg-red-600 text-white animate-pulse ring-8 ring-red-500/30'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/40 ring-4 ring-indigo-500/20'
            }`}
          >
            {isListening ? <Radio className="w-8 h-8 animate-spin" /> : <Mic className="w-8 h-8" />}
          </button>

          <div>
            <span className="text-xs font-bold text-white uppercase tracking-wider block">
              {isListening ? 'Listening for distress commands...' : 'Tap to Speak or Use Quick Simulation Buttons'}
            </span>
            <p className="text-[11px] text-slate-400 mt-1">
              Supports: "Help me", "Emergency", "SOS", "I need help", "Save me"
            </p>
          </div>
        </div>

        {/* Detected Transcript & AI Classification Result */}
        {transcript && (
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Spoken Transcript:</span>
            <p className="text-sm font-semibold text-white font-mono">"{transcript}"</p>

            {analysisResult && (
              <div className="pt-2 border-t border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300">AI Classification:</span>
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${
                    analysisResult.classification === 'DISTRESS'
                      ? 'bg-red-500/20 text-red-400 border-red-500/30'
                      : (analysisResult.classification === 'WARNING' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30')
                  }`}>
                    {analysisResult.classification} ({Math.round(analysisResult.confidence * 100)}% Confidence)
                  </span>
                </div>
                <p className="text-xs text-slate-300">{analysisResult.ai_rationale}</p>
              </div>
            )}
          </div>
        )}

        {/* Quick Simulation Triggers for Hackathon Demo */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Instant Test Phrases:
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleSimulatedVoice("Help me, emergency!")}
              className="p-2 rounded-xl bg-red-950/40 hover:bg-red-900/60 border border-red-500/30 text-red-300 text-xs font-semibold text-left transition-all"
            >
              🚨 "Help me, emergency!"
            </button>
            <button
              onClick={() => handleSimulatedVoice("I need help right now, SOS!")}
              className="p-2 rounded-xl bg-red-950/40 hover:bg-red-900/60 border border-red-500/30 text-red-300 text-xs font-semibold text-left transition-all"
            >
              ⚠️ "I need help right now!"
            </button>
            <button
              onClick={() => handleSimulatedVoice("This path is very dark and uncomfortable.")}
              className="p-2 rounded-xl bg-amber-950/40 hover:bg-amber-900/60 border border-amber-500/30 text-amber-300 text-xs font-semibold text-left transition-all"
            >
              ⚡ "This path is very dark."
            </button>
            <button
              onClick={() => handleSimulatedVoice("Walking home now, everything looks good.")}
              className="p-2 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-500/30 text-emerald-300 text-xs font-semibold text-left transition-all"
            >
              ✓ "Walking home normally."
            </button>
          </div>
        </div>

        {/* Responsible AI Disclaimer */}
        <p className="text-[10px] text-slate-500 leading-relaxed border-t border-slate-800/80 pt-3">
          🛡️ <strong>Responsible AI Notice:</strong> Acoustic and keyword analysis is provided as an experimental auxiliary sensor. It does not replace 911/112 emergency services.
        </p>

      </div>
    </div>
  );
};
