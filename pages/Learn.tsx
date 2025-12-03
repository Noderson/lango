import React from 'react';
import { Link } from 'react-router-dom';
import { PlayCircle, CheckCircle, Trophy } from 'lucide-react';
import { User, Chapter } from '../types';

interface LearnProps {
  user: User;
  chapters: Chapter[]; // Now receives dynamic chapters
}

const Learn: React.FC<LearnProps> = ({ user, chapters }) => {
  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-10">
      <div className="text-center space-y-4 mb-12 bg-indigo-900 text-white p-10 rounded-3xl shadow-lg">
        <h1 className="text-4xl font-extrabold">
            {user.nativeLanguage === 'ht' ? 'Chemen Aprantisaj' : 'Trilha de Aprendizado'}
        </h1>
        <p className="text-indigo-200 text-lg">
            {user.nativeLanguage === 'ht' ? 'Wout ou pou pale kouraman.' : 'Seu caminho para a fluência.'}
        </p>
        <div className="flex justify-center gap-4 mt-4">
             <div className="flex items-center gap-2 bg-indigo-800/50 px-4 py-2 rounded-full border border-indigo-700">
                <Trophy className="h-4 w-4 text-yellow-400" />
                <span className="text-sm font-bold">Total: {chapters.length} Capítulos</span>
             </div>
        </div>
      </div>

      <div className="grid gap-6">
        {chapters.map((chapter) => (
          <div key={chapter.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
            <div className="p-6 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full text-white tracking-wide uppercase ${
                    chapter.level === 'Iniciante' ? 'bg-green-500' : 
                    chapter.level === 'Intermediário' ? 'bg-yellow-500' : 'bg-red-500'
                }`}>
                    {chapter.level}
                </span>
                <h2 className="text-2xl font-bold text-slate-800 mt-3">{chapter.title}</h2>
                <p className="text-slate-500 mt-1">{chapter.description}</p>
              </div>
              <div className="hidden md:block">
                  <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                      {chapter.lessons.length}
                  </div>
              </div>
            </div>
            
            <div className="divide-y divide-slate-100">
              {chapter.lessons.map((lesson) => (
                <Link 
                    key={lesson.id} 
                    to={`/lesson/${lesson.id}`}
                    className="p-5 flex items-center justify-between hover:bg-indigo-50 transition-colors group"
                >
                  <div className="flex items-center gap-5">
                    <div className={`
                        w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-sm
                        ${lesson.isCompleted ? 'bg-green-100 text-green-600' : 'bg-indigo-100 text-indigo-600'}
                    `}>
                        {lesson.isCompleted ? <CheckCircle className="h-6 w-6" /> : <PlayCircle className="h-6 w-6" />}
                    </div>
                    <div>
                        <h3 className="font-bold text-lg text-slate-800 group-hover:text-indigo-700 transition-colors">{lesson.title}</h3>
                        <p className="text-sm text-slate-500">{lesson.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-indigo-600 font-semibold text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                     {user.nativeLanguage === 'ht' ? 'Kòmanse' : 'Iniciar'} <PlayCircle className="h-4 w-4" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
      
      <div className="text-center p-8 text-slate-400">
        <p>Mais capítulos serão adicionados em breve...</p>
      </div>
    </div>
  );
};

export default Learn;