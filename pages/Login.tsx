import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, ArrowRight, Mail, Lock, User as UserIcon, Calendar } from 'lucide-react';
import { User, UserRole } from '../types';
import { SUPER_ADMIN_USER } from '../constants';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

  // FORM STATES
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Register specific fields
  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  const [gender, setGender] = useState('M');
  const [birthDate, setBirthDate] = useState('');

  const handleSocialLogin = (provider: string) => {
    const newUser: User = {
      id: `user-${Date.now()}`,
      name: `Usuário ${provider}`,
      email: `user.${provider.toLowerCase()}@example.com`,
      avatar: `https://ui-avatars.com/api/?name=${provider}&background=random`,
      role: UserRole.STUDENT,
      streakDays: 0,
      lessonsCompleted: 0,
      totalMinutes: 0,
      surname: undefined,
      gender: undefined,
      birthDate: undefined
    };

    onLogin(newUser);
    navigate('/complete-profile');
  };

  const handleManualAuth = (e: React.FormEvent) => {
    e.preventDefault();

    if (activeTab === 'login') {
        // --- ADMIN VALIDATION ---
        if (email === 'admin@admin.com' && password === '123456') {
            console.log("LOGIN: ADMIN IDENTIFICADO");
            onLogin(SUPER_ADMIN_USER);
            navigate('/admin'); // Force Admin Dashboard
            return;
        }

        // --- STUDENT VALIDATION ---
        const loggedUser: User = {
            id: `u-manual-${Date.now()}`,
            name: 'Aluno Teste',
            surname: 'Da Silva',
            email: email,
            avatar: 'https://ui-avatars.com/api/?name=Aluno+Teste&background=random',
            role: UserRole.STUDENT,
            gender: 'M',
            birthDate: '1995-05-20',
            streakDays: 0,
            lessonsCompleted: 0,
            totalMinutes: 0,
            nativeLanguage: 'pt',
            targetLanguage: 'ht'
        };
        
        console.log("LOGIN: USUÁRIO COMUM IDENTIFICADO");
        onLogin(loggedUser);
        navigate('/'); // Force Home (which redirects to /dashboard based on app logic)
    } else {
        // --- REGISTRATION LOGIC ---
        if (!name || !surname || !birthDate || !email || !password) {
            alert("Preencha todos os campos.");
            return;
        }

        const newUser: User = {
            id: `u-${Date.now()}`,
            name,
            surname,
            email,
            avatar: `https://ui-avatars.com/api/?name=${name}+${surname}&background=random`,
            role: UserRole.STUDENT,
            gender: gender as 'M' | 'F' | 'OTHER',
            birthDate,
            streakDays: 0,
            lessonsCompleted: 0,
            totalMinutes: 0
        };

        onLogin(newUser);
        navigate('/onboarding');
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row">
      <div className="bg-indigo-900 md:w-1/2 p-12 flex flex-col justify-between text-white relative overflow-hidden">
        <div className="z-10">
          <div className="flex items-center gap-2 text-3xl font-bold mb-8">
            <Globe className="h-8 w-8 text-yellow-400" /> Lango+
          </div>
          <h1 className="text-5xl font-extrabold mb-6 leading-tight">
            Domine o Crioulo Haitiano e o Português.
          </h1>
          <p className="text-indigo-200 text-xl max-w-md">
            A plataforma completa com IA para pronúncia, certificados e gestão de aprendizado.
          </p>
        </div>
        
        <div className="z-10 text-sm text-indigo-300 font-medium">
          © 2026 Lango Plus. Todos os direitos reservados.
        </div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-800 rounded-full mix-blend-multiply filter blur-3xl opacity-50 translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-800 rounded-full mix-blend-multiply filter blur-3xl opacity-50 -translate-x-1/2 translate-y-1/2"></div>
      </div>

      <div className="md:w-1/2 flex flex-col justify-center p-8 bg-slate-50 overflow-y-auto">
        <div className="max-w-md w-full mx-auto space-y-6 bg-white p-8 rounded-2xl shadow-xl my-8">
          
          <div className="flex bg-slate-100 p-1 rounded-xl mb-6">
             <button 
                onClick={() => setActiveTab('login')}
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'login' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >
                Entrar
             </button>
             <button 
                onClick={() => setActiveTab('register')}
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'register' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >
                Criar Conta
             </button>
          </div>

          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-900">
                {activeTab === 'login' ? 'Bem-vindo de volta!' : 'Crie sua conta grátis'}
            </h2>
            <p className="text-slate-500 text-sm mt-1">
                {activeTab === 'login' ? 'Acesse suas aulas e continue aprendendo.' : 'Comece a aprender hoje mesmo.'}
            </p>
          </div>

          {/* Social Login */}
          <div className="space-y-3">
            <button 
              type="button"
              onClick={() => handleSocialLogin('Google')}
              className="w-full flex items-center justify-center gap-3 bg-white border border-slate-300 text-slate-700 py-3 rounded-xl font-bold hover:bg-slate-50 transition-colors text-sm"
            >
              <img src="https://www.google.com/favicon.ico" alt="Google" className="h-4 w-4" />
              {activeTab === 'login' ? 'Entrar com Google' : 'Cadastrar com Google'}
            </button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
            <div className="relative flex justify-center text-sm"><span className="bg-white px-2 text-slate-500">ou com email</span></div>
          </div>

          <form className="space-y-4" onSubmit={handleManualAuth}>
            
            {activeTab === 'register' && (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Nome</label>
                            <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none text-sm" placeholder="João" required />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Sobrenome</label>
                            <input type="text" value={surname} onChange={e => setSurname(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none text-sm" placeholder="Silva" required />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Gênero</label>
                            <select value={gender} onChange={e => setGender(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
                                <option value="M">Masculino</option>
                                <option value="F">Feminino</option>
                                <option value="OTHER">Outro</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Nascimento</label>
                            <input type="date" value={birthDate} onChange={e => setBirthDate(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none text-sm" required />
                        </div>
                    </div>
                </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">E-mail</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none text-sm" placeholder="voce@exemplo.com" required />
              </div>
            </div>
            
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Senha</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none text-sm" placeholder="••••••••" required />
              </div>
            </div>

            <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg flex items-center justify-center gap-2 mt-6">
              {activeTab === 'login' ? 'Entrar / Konekte' : 'Cadastrar / Anrejistre'} <ArrowRight className="h-5 w-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;