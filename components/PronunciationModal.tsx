import React, { useState } from 'react';
import { Mic, Volume2, X, Loader2, Award } from 'lucide-react';
import { getPronunciationTips } from '../services/geminiService';
import { PronunciationResult } from '../types';

interface Props {
  phrase: string;
  translation: string;
  isOpen: boolean;
  onClose: () => void;
}

const PronunciationModal: React.FC<Props> = ({ phrase, translation, isOpen, onClose }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<PronunciationResult | null>(null);

  if (!isOpen) return null;

  const handleRecord = () => {
    setIsRecording(true);
    setResult(null);
    // Simulate recording time
    setTimeout(() => {
      setIsRecording(false);
      analyzePronunciation();
    }, 3000);
  };

  const analyzePronunciation = async () => {
    setIsAnalyzing(true);
    // In a real app, we would send audio blob. Here we simulate user intent.
    const feedback = await getPronunciationTips(phrase, 'ht');
    setResult(feedback);
    setIsAnalyzing(false);
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="bg-blue-600 p-4 flex justify-between items-center text-white">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Mic className="h-5 w-5" /> Praticar Pronúncia
          </h3>
          <button onClick={onClose} className="hover:bg-blue-700 p-1 rounded-full"><X className="h-5 w-5" /></button>
        </div>

        <div className="p-6 text-center space-y-6">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-slate-800">{phrase}</h2>
            <p className="text-slate-500 italic text-lg">{translation}</p>
          </div>

          {/* Visualization Circle */}
          <div className="relative h-32 w-32 mx-auto flex items-center justify-center">
            {isRecording && (
              <div className="absolute inset-0 border-4 border-red-400 rounded-full animate-ping opacity-20"></div>
            )}
            <button
              onClick={handleRecord}
              disabled={isRecording || isAnalyzing}
              className={`h-24 w-24 rounded-full flex items-center justify-center shadow-lg transition-all transform hover:scale-105
                ${isRecording ? 'bg-red-500 text-white' : 'bg-blue-100 text-blue-600 hover:bg-blue-200'}
              `}
            >
              {isAnalyzing ? <Loader2 className="h-10 w-10 animate-spin" /> : <Mic className="h-10 w-10" />}
            </button>
          </div>

          <p className="text-sm text-slate-500">
            {isRecording ? "Ouvindo... (Fale agora)" : isAnalyzing ? "A IA está analisando..." : "Toque para gravar"}
          </p>

          {result && (
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-left space-y-3 animate-in slide-in-from-bottom-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700">Pontuação:</span>
                <span className={`font-bold text-xl px-3 py-1 rounded-full ${result.score > 80 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {result.score}%
                </span>
              </div>
              <div>
                <h4 className="font-semibold text-sm text-slate-900 flex items-center gap-2">
                  <Award className="h-4 w-4 text-purple-500" /> Dica da IA:
                </h4>
                <p className="text-slate-600 text-sm mt-1">{result.phoneticTips}</p>
              </div>
              <p className="text-xs text-slate-400 border-t pt-2 mt-2">{result.feedback}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PronunciationModal;