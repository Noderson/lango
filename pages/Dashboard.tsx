import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Flame, Clock, BookCheck, Calendar, Award, User as UserIcon, Settings, Medal } from 'lucide-react';
import { User } from '../types';

interface DashboardProps {
  user: User;
}

const data = [
  { name: 'Seg', min: 20 },
  { name: 'Ter', min: 45 },
  { name: 'Qua', min: 30 },
  { name: 'Qui', min: 60 },
  { name: 'Sex', min: 15 },
  { name: 'Sáb', min: 0 },
  { name: 'Dom', min: 10 },
];

const StatCard = ({ icon: Icon, label, value, color }: any) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow">
    <div className={`p-3 rounded-xl ${color}`}>
      <Icon className="h-6 w-6 text-white" />
    </div>
    <div>
      <p className="text-slate-500 text-sm font-medium">{label}</p>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
    </div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  // Simulate Birthday Logic
  const today = new Date().toISOString().slice(5, 10);
  const isBirthday = user.birthDate?.slice(5, 10) === today;
  
  // Greeting Logic based on props
  const getGreeting = () => {
    if (isBirthday) {
        return user.nativeLanguage === 'ht' ? `🎉 Bòn Fèt, ${user.name}!` : `🎉 Feliz Aniversário, ${user.name}!`;
    }
    return user.nativeLanguage === 'ht' ? `Bonjou, ${user.name}!` : `Olá, ${user.name}!`;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-6xl mx-auto">
      {/* Profile Header */}
      <header className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-6">
            <div className="relative">
                <img src={user.avatar} alt="Profile" className="w-24 h-24 rounded-full border-4 border-indigo-100" />
                <button className="absolute bottom-0 right-0 bg-indigo-600 text-white p-2 rounded-full hover:bg-indigo-700 shadow-sm"><Settings className="h-4 w-4" /></button>
            </div>
            <div>
                 <h1 className="text-3xl font-bold text-slate-900">
                    {getGreeting()}
                 </h1>
                 <p className="text-slate-500 flex items-center gap-2 mt-1">
                    <UserIcon className="h-4 w-4" /> Aluno(a) desde 2023 • Plano Premium
                 </p>
                 <div className="flex gap-2 mt-3">
                    <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full font-bold text-xs uppercase tracking-wide">
                        {user.nativeLanguage === 'ht' ? 'Nivo: Debutan' : 'Nível: Iniciante'}
                    </span>
                    {/* DYNAMIC DIRECTION BADGE */}
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full font-bold text-xs uppercase tracking-wide">
                        {user.nativeLanguage === 'ht' ? 'Kreyòl ↔ Pòtigè' : 'Português ↔ Kreyòl'}
                    </span>
                 </div>
            </div>
        </div>
        <div className="text-center md:text-right">
            <p className="text-sm text-slate-500 mb-1">Meta Diária</p>
            <div className="w-48 bg-slate-100 rounded-full h-4 overflow-hidden relative">
                <div className="bg-indigo-500 h-full w-[70%] rounded-full relative z-10"></div>
                <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-slate-600 z-20">35 / 50 min</span>
            </div>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Flame} label="Dias Seguidos" value={user.streakDays} color="bg-orange-500 shadow-orange-100" />
        <StatCard icon={BookCheck} label="Lições Feitas" value={user.lessonsCompleted} color="bg-green-500 shadow-green-100" />
        <StatCard icon={Clock} label="Minutos Totais" value={user.totalMinutes} color="bg-blue-500 shadow-blue-100" />
        <StatCard icon={Calendar} label="Próxima Meta" value="Capítulo 3" color="bg-purple-500 shadow-purple-100" />
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Chart Section */}
        <div className="md:col-span-2 space-y-8">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold mb-6 text-slate-800 flex items-center gap-2">
                    <Clock className="h-5 w-5 text-indigo-500" /> Tempo de Estudo (Minutos)
                </h3>
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip 
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            cursor={{ fill: '#f1f5f9' }}
                        />
                        <Bar dataKey="min" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={32} />
                    </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Certificates Section */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold mb-4 text-slate-800 flex items-center gap-2">
                    <Award className="h-5 w-5 text-yellow-500" /> Meus Certificados
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                    <div className="border-2 border-slate-100 rounded-xl p-4 flex items-center gap-4 hover:border-indigo-100 cursor-pointer transition-colors bg-slate-50">
                        <div className="h-12 w-12 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-600">
                            <Medal className="h-6 w-6" />
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-800">Básico 1</h4>
                            <p className="text-xs text-slate-500">Concluído em: 10/02/2024</p>
                        </div>
                    </div>
                    <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 flex items-center justify-center gap-2 text-slate-400">
                        <span className="text-sm font-medium">Próximo: Intermediário</span>
                    </div>
                </div>
            </div>
        </div>

        {/* Next Lessons */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit">
          <h3 className="text-lg font-bold mb-4 text-slate-800">Continuar Estudando</h3>
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div key={item} className="p-4 rounded-xl bg-slate-50 hover:bg-indigo-50 cursor-pointer transition-colors group">
                <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-wide">Capítulo 1</span>
                    <div className="h-2 w-2 rounded-full bg-indigo-600"></div>
                </div>
                <h4 className="font-bold text-slate-800 group-hover:text-indigo-700">Cumprimentos Básicos</h4>
                <div className="mt-3 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 w-3/4 rounded-full"></div>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-6 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors">
            Ver Todas as Aulas
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;