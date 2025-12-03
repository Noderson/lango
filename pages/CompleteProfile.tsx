import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCheck, ArrowRight, User as UserIcon, Calendar, Lock } from 'lucide-react';
import { User } from '../types';

interface CompleteProfileProps {
  user: User;
  onUpdateUser: (updates: Partial<User>) => void;
}

const CompleteProfile: React.FC<CompleteProfileProps> = ({ user, onUpdateUser }) => {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    surname: user.surname || '',
    gender: user.gender || 'M',
    birthDate: user.birthDate || ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.surname.trim() || !formData.birthDate) {
      alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    // Save updates
    onUpdateUser({
      surname: formData.surname,
      gender: formData.gender as 'M' | 'F' | 'OTHER',
      birthDate: formData.birthDate
    });

    // Redirect to onboarding (language selection) if not set, or dashboard
    if (!user.nativeLanguage) {
      navigate('/onboarding');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-bottom-4">
        <div className="bg-indigo-600 p-8 text-white text-center">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <UserCheck className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold">Olá, {user.name}!</h1>
          <p className="text-indigo-200 mt-2">
            Complete seu perfil para continuar. <br/> Falta pouco!
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="bg-orange-50 border border-orange-100 p-4 rounded-xl flex gap-3 items-start">
             <Lock className="h-5 w-5 text-orange-500 shrink-0 mt-0.5" />
             <p className="text-sm text-orange-700">
                Por segurança e para personalizar suas aulas, precisamos destas informações obrigatórias.
             </p>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Sobrenome</label>
            <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input 
                    type="text" 
                    name="surname"
                    value={formData.surname}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="Seu último nome"
                    required
                />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Gênero</label>
                <select 
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                >
                    <option value="M">Masculino</option>
                    <option value="F">Feminino</option>
                    <option value="OTHER">Outro</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Nascimento</label>
                <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input 
                        type="date" 
                        name="birthDate"
                        value={formData.birthDate}
                        onChange={handleChange}
                        className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                        required
                    />
                </div>
              </div>
          </div>

          <button 
            type="submit" 
            className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg flex items-center justify-center gap-2"
          >
            Salvar e Continuar <ArrowRight className="h-5 w-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default CompleteProfile;