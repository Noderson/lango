import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mic, Volume2, CheckCircle } from 'lucide-react';
import PronunciationModal from '../components/PronunciationModal';
import { User, Chapter } from '../types';

interface LessonPlayerProps {
    user: User;
    chapters: Chapter[];
}

const LessonPlayer: React.FC<LessonPlayerProps> = ({ user, chapters }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPhrase, setSelectedPhrase] = useState<{term: string, trans: string} | null>(null);

  // Flatten chapters to find lesson from PROPS (Dynamic)
  const lesson = chapters.flatMap(c => c.lessons).find(l => l.id === id);

  if (!lesson) return <div className="p-10 text-center font-bold text-red-500">Aula não encontrada. Ela pode ter sido removida.</div>;

  const handleOpenPractice = (term: string, trans: string) => {
    setSelectedPhrase({ term, trans });
    setModalOpen(true);
  };

  return (
    <div className="max-w-5xl mx-auto pb-20">
      <button onClick={() => navigate('/learn')} className="flex items-center gap-2 text-slate-500 hover:text-blue-600 mb-6 font-medium">
        <ArrowLeft className="h-4 w-4" /> {user.nativeLanguage === 'ht' ? 'Retounen' : 'Voltar para Aulas'}
      </button>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-8">
            <div className="bg-black rounded-2xl overflow-hidden aspect-video shadow-lg">
                <iframe 
                    width="100%" 
                    height="100%" 
                    src={`https://www.youtube.com/embed/${lesson.youtubeId}`} 
                    title="Lesson Video" 
                    frameBorder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowFullScreen
                ></iframe>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                <h1 className="text-2xl font-bold text-slate-900 mb-4">{lesson.title}</h1>
                <p className="text-slate-600 leading-relaxed mb-6">{lesson.content}</p>
                
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <Volume2 className="h-5 w-5 text-blue-500" /> Vocabulário & Prática
                </h3>
                
                <div className="space-y-3">
                    {lesson.vocabulary && lesson.vocabulary.length > 0 ? (
                        lesson.vocabulary.map((vocab, idx) => (
                            <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-blue-50 transition-colors gap-4">
                                <div>
                                    <p className="font-bold text-slate-800 text-lg">{vocab.term}</p>
                                    <p className="text-slate-500 text-sm">{vocab.translation}</p>
                                    <p className="text-xs text-blue-400 font-mono mt-1">/{vocab.pronunciation}/</p>
                                </div>
                                <div className="flex gap-2">
                                    <button className="p-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:text-blue-600">
                                        <Volume2 className="h-5 w-5" />
                                    </button>
                                    <button 
                                        onClick={() => handleOpenPractice(vocab.term, vocab.translation)}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2 font-medium hover:bg-blue-700 shadow-sm"
                                    >
                                        <Mic className="h-4 w-4" /> Praticar
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-slate-400 italic">Sem vocabulário cadastrado.</p>
                    )}
                </div>
            </div>
        </div>

        {/* Sidebar Exercises */}
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 sticky top-24">
                <h3 className="font-bold text-lg mb-4 text-slate-800">Progresso da Aula</h3>
                <div className="w-full bg-slate-100 rounded-full h-2 mb-6">
                    <div className="bg-green-500 h-2 rounded-full w-1/3"></div>
                </div>

                <div className="space-y-4">
                    <div className="flex gap-3">
                        <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs font-bold">1</div>
                        <p className="text-sm text-slate-600 line-through">Assistir ao vídeo</p>
                    </div>
                    <div className="flex gap-3">
                        <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">2</div>
                        <p className="text-sm text-slate-800 font-medium">Praticar vocabulário</p>
                    </div>
                </div>

                <button className="w-full mt-8 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 flex items-center justify-center gap-2">
                    <CheckCircle className="h-5 w-5" /> Concluir Aula
                </button>
            </div>
        </div>
      </div>

      <PronunciationModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)}
        phrase={selectedPhrase?.term || ''}
        translation={selectedPhrase?.trans || ''}
      />
    </div>
  );
};

export default LessonPlayer;