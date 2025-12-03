import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, Globe, Award, ShieldCheck, Play } from 'lucide-react';

const Home: React.FC = () => {
  return (
    <div className="space-y-12 max-w-6xl mx-auto">
      {/* Hero Section */}
      <section className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-indigo-50 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="flex-1 z-10 space-y-6">
          <div className="inline-block bg-indigo-100 text-indigo-800 px-4 py-1.5 rounded-full text-sm font-semibold mb-2">
            🇧🇷 Português ↔ 🇭🇹 Kreyòl
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 leading-tight">
            Bem-vindo ao <span className="text-indigo-600">Lango+</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-lg">
            Sua plataforma completa de ensino de idiomas. Acesse aulas, pratique pronúncia com IA e acompanhe seu progresso.
          </p>
          <div className="flex gap-4 pt-4">
            <Link to="/learn" className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-bold shadow-lg hover:bg-indigo-700 transition-all hover:scale-105 flex items-center gap-2">
              <Play className="h-5 w-5 fill-current" /> Iniciar Aulas
            </Link>
            <Link to="/dashboard" className="bg-white text-slate-700 border border-slate-200 px-8 py-4 rounded-xl font-bold hover:bg-slate-50 transition-all">
              Meu Perfil
            </Link>
          </div>
        </div>
        
        <div className="flex-1 z-10 flex justify-center">
            <img 
                src="https://picsum.photos/500/400?grayscale" 
                alt="Students Learning" 
                className="rounded-2xl shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-500 border-4 border-white"
            />
        </div>
      </section>

      {/* Features Grid */}
      <section className="grid md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="bg-teal-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4 text-teal-600">
            <MessageCircle className="h-6 w-6" />
          </div>
          <h3 className="text-xl font-bold mb-2">Prática de Fala</h3>
          <p className="text-slate-600">Treine sua pronúncia com feedback instantâneo da nossa IA especializada.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="bg-purple-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4 text-purple-600">
            <Award className="h-6 w-6" />
          </div>
          <h3 className="text-xl font-bold mb-2">Certificados</h3>
          <p className="text-slate-600">Conclua capítulos e ganhe certificados para comprovar sua evolução.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="bg-orange-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4 text-orange-600">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h3 className="text-xl font-bold mb-2">Monitoramento</h3>
          <p className="text-slate-600">Sistema que te lembra de estudar e parabeniza no seu aniversário!</p>
        </div>
      </section>
    </div>
  );
};

export default Home;