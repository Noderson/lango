import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, Check, ArrowRight, Volume2 } from 'lucide-react';
import { User } from '../types';

interface OnboardingProps {
  onUpdateUser: (updates: Partial<User>) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onUpdateUser }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [nativeLang, setNativeLang] = useState<'pt' | 'ht' | null>(null);
  const [testScore, setTestScore] = useState(0);

  // Step 1: Select Language & Update Global State
  const selectLanguage = (lang: 'pt' | 'ht') => {
    setNativeLang(lang);
    
    // IMPORTANT: If I speak Portuguese, I want to learn Creole (HT).
    // If I speak Creole, I want to learn Portuguese (PT).
    const target = lang === 'pt' ? 'ht' : 'pt';
    
    // Update the App's User State immediately
    onUpdateUser({
      nativeLanguage: lang,
      targetLanguage: target
    });

    setStep(2);
  };

  // Step 2: Placement Test (Mock)
  const handleTestAnswer = (isCorrect: boolean) => {
    if (isCorrect) setTestScore(prev => prev + 1);
    setTimeout(() => setStep(3), 500);
  };

  // Step 3: Finish
  const finishOnboarding = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-indigo-50 flex items-center justify-center p-6 font-sans">
      <div className="max-w-2xl w-full bg-white rounded-3xl shadow-xl overflow-hidden">
        
        {/* Header */}
        <div className="bg-indigo-600 p-8 text-white text-center">
          <Globe className="h-12 w-12 mx-auto mb-4 text-yellow-400" />
          <h1 className="text-2xl font-bold">
            {step === 1 ? "Bem-vindo! / Byenveni!" : step === 2 ? "Teste de Nível / Tès Nivo" : "Tudo Pronto! / Tou Pare!"}
          </h1>
          <p className="text-indigo-200 mt-2">
            {step === 1 ? "Vamos configurar seu perfil." : step === 2 ? "Vamos ver o que você já sabe." : "Seu plano de estudos foi criado."}
          </p>
        </div>

        {/* Content */}
        <div className="p-10">
          
          {/* STEP 1: LANGUAGE SELECTION */}
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-800 text-center mb-6">Qual idioma você fala melhor? <br/> Ki lang ou pale pi byen?</h2>
              
              <div className="grid md:grid-cols-2 gap-4">
                <button 
                  onClick={() => selectLanguage('pt')}
                  className="p-6 border-2 border-slate-200 rounded-2xl hover:border-indigo-600 hover:bg-indigo-50 transition-all group text-left"
                >
                  <span className="text-4xl mb-2 block">🇧🇷</span>
                  <span className="font-bold text-lg text-slate-800 group-hover:text-indigo-700">Eu falo Português</span>
                  <p className="text-sm text-slate-500 mt-1">Quero aprender Crioulo Haitiano.</p>
                </button>

                <button 
                  onClick={() => selectLanguage('ht')}
                  className="p-6 border-2 border-slate-200 rounded-2xl hover:border-indigo-600 hover:bg-indigo-50 transition-all group text-left"
                >
                  <span className="text-4xl mb-2 block">🇭🇹</span>
                  <span className="font-bold text-lg text-slate-800 group-hover:text-indigo-700">Mwen pale Kreyòl</span>
                  <p className="text-sm text-slate-500 mt-1">Mwen vle aprann Pòtigè.</p>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: MINI TEST */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="w-full bg-slate-100 rounded-full h-2 mb-6">
                <div className="bg-indigo-500 h-2 rounded-full w-1/2"></div>
              </div>

              <div className="text-center">
                <p className="text-slate-500 uppercase tracking-wide text-xs font-bold mb-2">Quiz Rápido</p>
                <h3 className="text-2xl font-bold text-slate-800 mb-8">
                  {nativeLang === 'pt' ? 'Como se diz "Bom dia"?' : 'Ki jan ou di "Bonjou"?'}
                </h3>

                <div className="grid gap-3">
                  <button onClick={() => handleTestAnswer(true)} className="p-4 rounded-xl border border-slate-200 hover:bg-indigo-600 hover:text-white font-bold transition-colors">
                    {nativeLang === 'pt' ? 'Bonjou' : 'Bom dia'}
                  </button>
                  <button onClick={() => handleTestAnswer(false)} className="p-4 rounded-xl border border-slate-200 hover:bg-red-500 hover:text-white font-bold transition-colors">
                    {nativeLang === 'pt' ? 'Bonswa' : 'Boa noite'}
                  </button>
                  <button onClick={() => handleTestAnswer(false)} className="p-4 rounded-xl border border-slate-200 hover:bg-red-500 hover:text-white font-bold transition-colors">
                    {nativeLang === 'pt' ? 'Mèsi' : 'Obrigado'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: SUCCESS */}
          {step === 3 && (
            <div className="text-center space-y-6 animate-in fade-in zoom-in duration-300">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600">
                <Check className="h-10 w-10" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Perfil Criado com Sucesso!</h2>
                <p className="text-slate-500 mt-2">
                  {nativeLang === 'pt' 
                    ? "Configuramos o curso de Crioulo Haitiano para Iniciantes." 
                    : "Nou konfigire kou Pòtigè pou Debutan."}
                </p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-left">
                <div className="flex items-center gap-3 mb-2">
                   <Volume2 className="h-5 w-5 text-indigo-500" />
                   <span className="font-bold text-slate-700">Configurações de Áudio:</span>
                </div>
                <p className="text-sm text-slate-500 ml-8">Velocidade Normal (1.0x)</p>
              </div>

              <button 
                onClick={finishOnboarding}
                className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition-all hover:scale-105 flex items-center justify-center gap-2"
              >
                Ir para o Painel <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Onboarding;