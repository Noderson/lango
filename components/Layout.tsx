
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, BookOpen, User as UserIcon, LogOut, LayoutDashboard, Settings, Globe, Shield, MessageCircle } from 'lucide-react';
import { UserRole, User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: User;
  onLogout?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogoutClick = () => {
    const confirmMsg = user.nativeLanguage === 'ht' 
        ? "Èske ou sèten ou vle dekonekte?" 
        : "Tem certeza que deseja sair?";
        
    if (window.confirm(confirmMsg)) {
      if (onLogout) {
        onLogout();
      }
      navigate('/login');
    }
  };

  const isActive = (path: string) => location.pathname === path ? "bg-indigo-700 text-white" : "text-indigo-100 hover:bg-indigo-600";
  const isAdmin = user.role === UserRole.ADMIN || user.role === UserRole.SUPER_ADMIN;

  const labels = {
    home: user.nativeLanguage === 'ht' ? 'Akèy' : 'Início',
    profile: user.nativeLanguage === 'ht' ? 'Pwofil Mwen' : 'Meu Perfil',
    learn: user.nativeLanguage === 'ht' ? 'Leson yo' : 'Aulas e Capítulos',
    community: user.nativeLanguage === 'ht' ? 'Kominote' : 'Comunidade',
    admin: 'Painel Administrativo', 
    logout: user.nativeLanguage === 'ht' ? 'Dekonekte' : 'Sair'
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans">
      {/* Mobile Header */}
      <div className="md:hidden bg-indigo-800 text-white p-4 flex justify-between items-center sticky top-0 z-50 shadow-md">
        <div className="font-bold text-xl flex items-center gap-2">
          <Globe className="h-6 w-6" /> Lango+
        </div>
        <button onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed md:sticky md:top-0 h-screen w-64 bg-indigo-900 text-white flex-col transition-transform duration-300 z-40 shadow-2xl
        ${isMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 font-bold text-2xl flex items-center gap-2 border-b border-indigo-800 bg-indigo-950">
          <Globe className="h-8 w-8 text-yellow-400" />
          <span>Lango<span className="text-yellow-400">+</span></span>
        </div>

        <div className="px-6 py-4 border-b border-indigo-800">
            <p className="text-xs text-indigo-300 font-bold uppercase">
                {isAdmin ? 'Administrador' : 'Olá / Bonjou,'}
            </p>
            <p className="text-sm font-bold truncate">{user.name} {user.surname || ''}</p>
        </div>

        <nav className="flex-1 p-4 space-y-2 mt-2">
          
          {/* --- STUDENT MENU (HIDDEN FOR ADMINS) --- */}
          {!isAdmin && (
            <>
                <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-2 px-3">Menu Principal</div>
                
                <Link to="/" className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${isActive('/')}`}>
                    <LayoutDashboard className="h-5 w-5" /> {labels.home}
                </Link>
                
                <Link to="/dashboard" className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${isActive('/dashboard')}`}>
                    <UserIcon className="h-5 w-5" /> {labels.profile}
                </Link>

                <Link to="/learn" className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${isActive('/learn')}`}>
                    <BookOpen className="h-5 w-5" /> {labels.learn}
                </Link>

                <Link to="/community" className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${isActive('/community')}`}>
                    <MessageCircle className="h-5 w-5" /> {labels.community}
                </Link>
            </>
          )}

          {/* --- ADMIN MENU (HIDDEN FOR STUDENTS) --- */}
          {isAdmin && (
             <>
               <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-2 px-3">Administração</div>
               <Link to="/admin" className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${isActive('/admin')}`}>
                 <Shield className="h-5 w-5" /> {labels.admin}
               </Link>
             </>
          )}
        </nav>

        <div className="p-4 border-t border-indigo-800 bg-indigo-950">
           <button onClick={handleLogoutClick} className="flex items-center gap-3 p-3 rounded-lg text-red-300 hover:bg-red-900/30 w-full transition-colors font-medium">
            <LogOut className="h-5 w-5" /> {labels.logout}
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-8 overflow-y-auto bg-slate-50">
        {children}
      </main>
    </div>
  );
};

export default Layout;
