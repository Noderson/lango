import React, { useState } from 'react';
import { ArrowLeft, Save, Trash2, Video, Plus, Edit, X, Youtube, HelpCircle, CheckSquare, AlertTriangle, AlertCircle } from 'lucide-react';
import { Chapter, Quiz, QuizType } from '../types';

interface AdminChapterEditorProps {
  initialData: Chapter | null;
  onSave: (chapter: Chapter) => void;
  onCancel: () => void;
  onDelete: (id: string) => void;
}

const AdminChapterEditor: React.FC<AdminChapterEditorProps> = ({ initialData, onSave, onCancel, onDelete }) => {
  // --- STATE ---
  const [chapter, setChapter] = useState<Chapter>(
    initialData || {
      id: `c${Date.now()}`,
      title: '',
      description: '',
      level: 'Iniciante',
      videoId: '',
      quizzes: [],
      lessons: []
    }
  );

  // UI Confirmation States
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Animation States
  const [deletingQuizId, setDeletingQuizId] = useState<string | null>(null);
  const [isDeletingVideo, setIsDeletingVideo] = useState(false);
  const [isDeletingChapter, setIsDeletingChapter] = useState(false);

  // Video State
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [tempVideoId, setTempVideoId] = useState('');

  // Quiz State
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);

  // --- HANDLERS: METADATA ---
  const updateField = (field: keyof Chapter, value: any) => {
    setChapter(prev => ({ ...prev, [field]: value }));
  };

  // --- HANDLERS: VIDEO ---
  const handleUpdateVideo = () => {
    if (!tempVideoId.trim()) {
        alert("Por favor, insira um ID do YouTube válido.");
        return;
    }
    updateField('videoId', tempVideoId);
    setIsVideoModalOpen(false);
    setTempVideoId('');
  };

  const handleDeleteVideo = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const confirmMessage = "Tem certeza que deseja excluir este item? Esta ação não pode ser desfeita.";
    
    if (window.confirm(confirmMessage)) {
      setIsDeletingVideo(true);
      setTimeout(() => {
        updateField('videoId', undefined);
        setIsDeletingVideo(false);
      }, 300);
    }
  };

  // --- HANDLERS: QUIZ ---
  const openNewQuizModal = (type: QuizType = 'MULTIPLE_CHOICE') => {
    setCurrentQuiz({
      id: `q${Date.now()}`,
      type: type,
      question: '',
      correctAnswer: '',
      options: type === 'MULTIPLE_CHOICE' ? ['', '', '', ''] : undefined
    });
    setIsQuizModalOpen(true);
  };

  const openEditQuizModal = (quiz: Quiz) => {
    // Deep copy to avoid reference issues
    setCurrentQuiz({ ...quiz, options: quiz.options ? [...quiz.options] : undefined });
    setIsQuizModalOpen(true);
  };

  const handleQuizTypeChange = (newType: QuizType) => {
      setCurrentQuiz(prev => {
          if (!prev) return null;
          return {
              ...prev,
              type: newType,
              // Reset options if switching to Multiple Choice, remove if switching away
              options: newType === 'MULTIPLE_CHOICE' ? ['', '', '', ''] : undefined,
              correctAnswer: '' // Clear answer to avoid type mismatch
          };
      });
  };

  const saveQuiz = () => {
    if (!currentQuiz) return;
    
    // Validation
    if (!currentQuiz.question.trim()) {
      alert("A pergunta é obrigatória.");
      return;
    }
    if (!currentQuiz.correctAnswer.trim()) {
      alert("A resposta correta é obrigatória.");
      return;
    }
    if (currentQuiz.type === 'MULTIPLE_CHOICE') {
        if (currentQuiz.options?.some(opt => !opt.trim())) {
            alert("Preencha todas as 4 alternativas.");
            return;
        }
        if (!currentQuiz.options?.includes(currentQuiz.correctAnswer)) {
             alert("A resposta correta deve ser uma das alternativas.");
             return;
        }
    }

    setChapter(prev => {
      const existingIndex = prev.quizzes?.findIndex(q => q.id === currentQuiz.id) ?? -1;
      const currentQuizzes = prev.quizzes || [];
      
      let newQuizzes;
      if (existingIndex >= 0) {
        newQuizzes = [...currentQuizzes];
        newQuizzes[existingIndex] = currentQuiz;
      } else {
        newQuizzes = [...currentQuizzes, currentQuiz];
      }
      return { ...prev, quizzes: newQuizzes };
    });

    setIsQuizModalOpen(false);
    setCurrentQuiz(null);
  };

  const deleteQuiz = (e: React.MouseEvent, quizId: string) => {
    e.preventDefault();
    e.stopPropagation();

    const confirmMessage = "Tem certeza que deseja excluir este item? Esta ação não pode ser desfeita.";
    
    if (window.confirm(confirmMessage)) {
      setDeletingQuizId(quizId);

      setTimeout(() => {
        setChapter(prev => {
          const updatedQuizzes = (prev.quizzes || []).filter(q => q.id !== quizId);
          return {
            ...prev,
            quizzes: updatedQuizzes
          };
        });
        setDeletingQuizId(null);
      }, 300);
    }
  };

  // --- HANDLERS: GENERAL ACTIONS (TRIGGER MODALS) ---
  
  const handleSaveClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!chapter.title.trim()) {
        alert("O título do capítulo é obrigatório.");
        return;
    }
    setShowSaveConfirm(true);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!chapter.id) {
          alert("Erro: ID do capítulo não encontrado.");
          return;
      }
      setShowDeleteConfirm(true);
  };

  // --- EXECUTORS (CALLED BY MODALS) ---

  const executeSave = () => {
    setShowSaveConfirm(false);
    onSave(chapter);
  };

  const executeDelete = () => {
      console.log("AdminChapterEditor: Executing DELETE for", chapter.id);
      setShowDeleteConfirm(false);
      setIsDeletingChapter(true);
      
      // Delay for animation
      setTimeout(() => {
         onDelete(chapter.id);
      }, 300);
  };

  return (
    <div className={`bg-white min-h-screen pb-20 relative animate-in slide-in-from-right duration-300 transition-opacity ease-out ${isDeletingChapter ? 'opacity-0 scale-95' : 'opacity-100'}`}>
      
      {/* 1. Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={onCancel} className="p-2 hover:bg-slate-100 rounded-full text-slate-500" title="Voltar">
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
                {initialData ? 'Editar Capítulo' : 'Criar Novo Capítulo'}
            </h1>
            <p className="text-xs text-slate-500">{chapter.title || 'Novo Item'}</p>
          </div>
        </div>
        <div className="flex gap-2 relative z-50">
            {/* DELETE BUTTON */}
            {initialData && (
                <button 
                    id="btn-delete-chapter"
                    type="button"
                    onClick={handleDeleteClick}
                    className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 font-bold hover:bg-red-600 hover:text-white rounded-lg transition-colors border border-red-200"
                >
                    <Trash2 className="h-5 w-5 pointer-events-none" /> Excluir Capítulo
                </button>
            )}
            {/* SAVE BUTTON */}
            <button 
                id="btn-save-chapter"
                type="button"
                onClick={handleSaveClick}
                className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 shadow-md transition-transform active:scale-95"
            >
                <Save className="h-5 w-5 pointer-events-none" /> Salvar Alterações
            </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-6 space-y-10">
        
        {/* 2. Metadata Fields */}
        <section className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
                <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Título do Capítulo</label>
                    <input 
                        type="text" 
                        value={chapter.title}
                        onChange={(e) => updateField('title', e.target.value)}
                        placeholder="Ex: Capítulo 1: Fundamentos"
                        className="w-full border border-slate-300 rounded-xl p-3 outline-none focus:ring-2 focus:ring-indigo-500 text-lg font-semibold"
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Nível de Dificuldade</label>
                    <select 
                        value={chapter.level}
                        onChange={(e) => updateField('level', e.target.value)}
                        className="w-full border border-slate-300 rounded-xl p-3 outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                    >
                        <option value="Iniciante">Iniciante</option>
                        <option value="Intermediário">Intermediário</option>
                        <option value="Avançado">Avançado</option>
                    </select>
                </div>
            </div>
            <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Descrição</label>
                <textarea 
                    value={chapter.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="Descreva o que o aluno vai aprender..."
                    className="w-full border border-slate-300 rounded-xl p-3 outline-none focus:ring-2 focus:ring-indigo-500 h-24 resize-none"
                />
            </div>
        </section>

        <hr className="border-slate-200" />

        {/* 3. Video Section */}
        <section>
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Video className="h-5 w-5 text-indigo-500" /> Vídeo Principal
            </h2>
            
            {!chapter.videoId ? (
                <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center hover:bg-slate-100 transition-colors animate-in fade-in zoom-in duration-300">
                    <Youtube className="h-12 w-12 text-slate-400 mx-auto mb-3" />
                    <p className="text-slate-500 mb-4">Nenhum vídeo vinculado.</p>
                    <button 
                        onClick={() => setIsVideoModalOpen(true)}
                        className="px-6 py-2 bg-white border border-slate-300 rounded-lg font-bold text-slate-700 hover:text-indigo-600 hover:border-indigo-300 transition-colors shadow-sm"
                    >
                        Adicionar Vídeo
                    </button>
                </div>
            ) : (
                <div className={`bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row gap-6 transition-all duration-300 ease-out ${isDeletingVideo ? 'opacity-0 scale-95 bg-red-50' : 'opacity-100'}`}>
                    <div className="w-full md:w-64 aspect-video bg-black rounded-xl overflow-hidden shadow-md shrink-0 relative group">
                         <iframe 
                            width="100%" 
                            height="100%" 
                            src={`https://www.youtube.com/embed/${chapter.videoId}`} 
                            title="Video Preview" 
                            frameBorder="0" 
                            allowFullScreen
                            className="pointer-events-none" 
                        ></iframe>
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                        <div className="mb-4">
                            <h4 className="font-bold text-slate-800 text-lg">Vídeo Configurado</h4>
                            <p className="text-sm text-slate-500 font-mono bg-slate-100 inline-block px-2 py-1 rounded mt-1">ID: {chapter.videoId}</p>
                        </div>
                        <div className="flex gap-3 relative z-10">
                            <button 
                                onClick={() => { setTempVideoId(chapter.videoId || ''); setIsVideoModalOpen(true); }}
                                className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg font-bold text-sm hover:bg-indigo-100 transition-colors flex items-center gap-2"
                            >
                                <Video className="h-4 w-4 pointer-events-none"/> Trocar Vídeo
                            </button>
                            <button 
                                onClick={handleDeleteVideo}
                                className="px-4 py-2 bg-red-50 text-red-600 rounded-lg font-bold text-sm hover:bg-red-100 transition-colors flex items-center gap-2"
                            >
                                <Trash2 className="h-4 w-4 pointer-events-none"/> Excluir Vídeo
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>

        <hr className="border-slate-200" />

        {/* 4. Quiz Section */}
        <section>
             <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <HelpCircle className="h-5 w-5 text-indigo-500" /> Quizzes e Perguntas
                </h2>
                <button 
                    onClick={() => openNewQuizModal()}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 text-sm shadow-md transition-transform active:scale-95"
                >
                    <Plus className="h-4 w-4" /> Adicionar Quiz
                </button>
             </div>

             <div className="space-y-3">
                {(!chapter.quizzes || chapter.quizzes.length === 0) ? (
                    <div className="text-center text-slate-400 italic py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        <HelpCircle className="h-10 w-10 mx-auto mb-2 opacity-20" />
                        <p>Nenhum quiz adicionado a este capítulo ainda.</p>
                        <p className="text-sm">Clique em "Adicionar Quiz" para começar.</p>
                    </div>
                ) : (
                    chapter.quizzes.map((quiz, index) => (
                        <div 
                            key={quiz.id} 
                            className={`
                                bg-white border border-slate-200 p-4 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between hover:shadow-md transition-all duration-300 ease-out gap-4
                                ${deletingQuizId === quiz.id ? 'opacity-0 -translate-x-10 bg-red-50' : 'opacity-100'}
                            `}
                        >
                            <div className="flex items-center gap-4 w-full">
                                <div className="bg-slate-100 h-8 w-8 rounded-full flex items-center justify-center font-bold text-slate-500 text-xs shrink-0">
                                    {index + 1}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase border 
                                            ${quiz.type === 'MULTIPLE_CHOICE' ? 'bg-green-50 text-green-700 border-green-100' : 
                                              quiz.type === 'FILL_BLANK' ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-orange-50 text-orange-700 border-orange-100'
                                            }
                                        `}>
                                            {quiz.type === 'MULTIPLE_CHOICE' ? 'Múltipla Escolha' : quiz.type === 'FILL_BLANK' ? 'Completar' : 'Escrita'}
                                        </span>
                                    </div>
                                    <p className="font-semibold text-slate-800 text-sm truncate">{quiz.question}</p>
                                </div>
                            </div>
                            <div className="flex gap-2 w-full md:w-auto justify-end relative z-10">
                                <button onClick={() => openEditQuizModal(quiz)} className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Editar">
                                    <Edit className="h-4 w-4 pointer-events-none" />
                                </button>
                                <button 
                                    onClick={(e) => deleteQuiz(e, quiz.id)} 
                                    className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" 
                                    title="Excluir"
                                    type="button" 
                                >
                                    <Trash2 className="h-4 w-4 pointer-events-none" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
             </div>
        </section>

      </div>

      {/* --- CONFIRMATION MODAL: SAVE --- */}
      {showSaveConfirm && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white p-6 rounded-2xl w-full max-w-sm shadow-2xl animate-in fade-in zoom-in duration-200">
                <div className="flex flex-col items-center text-center mb-6">
                    <div className="bg-indigo-100 p-3 rounded-full mb-4">
                        <AlertCircle className="h-8 w-8 text-indigo-600" />
                    </div>
                    <h3 className="font-bold text-xl text-slate-900 mb-2">Salvar Alterações?</h3>
                    <p className="text-slate-500 text-sm">Deseja realmente salvar estas alterações? Esta ação não pode ser desfeita.</p>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={() => setShowSaveConfirm(false)} 
                        className="flex-1 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button 
                        onClick={executeSave} 
                        className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-lg"
                    >
                        Confirmar
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* --- CONFIRMATION MODAL: DELETE CHAPTER --- */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white p-6 rounded-2xl w-full max-w-sm shadow-2xl animate-in fade-in zoom-in duration-200 border-t-4 border-red-500">
                <div className="flex flex-col items-center text-center mb-6">
                    <div className="bg-red-100 p-3 rounded-full mb-4">
                        <AlertTriangle className="h-8 w-8 text-red-600" />
                    </div>
                    <h3 className="font-bold text-xl text-slate-900 mb-2">Excluir Capítulo?</h3>
                    <p className="text-slate-500 text-sm">Tem certeza que deseja excluir este capítulo? Esta ação é permanente e remove todas as aulas e quizzes vinculados.</p>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={() => setShowDeleteConfirm(false)} 
                        className="flex-1 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button 
                        onClick={executeDelete} 
                        className="flex-1 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors shadow-lg"
                    >
                        Excluir
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* --- MODAL: CHANGE VIDEO --- */}
      {isVideoModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white p-6 rounded-2xl w-full max-w-sm shadow-2xl animate-in fade-in zoom-in duration-200">
                <h3 className="font-bold text-lg mb-4 text-slate-900">Vídeo do YouTube</h3>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">ID do Vídeo</label>
                <input 
                    type="text" 
                    value={tempVideoId}
                    onChange={(e) => setTempVideoId(e.target.value)}
                    placeholder="Ex: dQw4w9WgXcQ"
                    className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500 mb-4 font-mono text-sm"
                />
                <div className="flex gap-3">
                    <button onClick={() => setIsVideoModalOpen(false)} className="flex-1 py-3 text-slate-600 font-bold hover:bg-slate-100 rounded-lg transition-colors">Cancelar</button>
                    <button onClick={handleUpdateVideo} className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-lg">Confirmar</button>
                </div>
            </div>
        </div>
      )}

      {/* --- MODAL: QUIZ EDITOR --- */}
      {isQuizModalOpen && currentQuiz && (
         <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col animate-in fade-in slide-in-from-bottom-4">
                <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                        {currentQuiz.id.startsWith('q') && !chapter.quizzes?.find(q => q.id === currentQuiz.id) ? (
                            <><Plus className="h-5 w-5 text-indigo-500" /> Criar Novo Quiz</>
                        ) : (
                            <><Edit className="h-5 w-5 text-indigo-500" /> Editar Quiz</>
                        )}
                    </h3>
                    <button onClick={() => setIsQuizModalOpen(false)}><X className="h-6 w-6 text-slate-400 hover:text-slate-600" /></button>
                </div>
                
                <div className="p-6 space-y-6 flex-1">
                    
                    {/* QUIZ TYPE SELECTOR */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Tipo de Quiz</label>
                        <select 
                            value={currentQuiz.type}
                            onChange={(e) => handleQuizTypeChange(e.target.value as QuizType)}
                            className="w-full border border-slate-300 rounded-xl p-3 outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                        >
                            <option value="MULTIPLE_CHOICE">📝 Múltipla Escolha</option>
                            <option value="FILL_BLANK">🔍 Completar Espaço</option>
                            <option value="WRITING">✍️ Resposta Aberta</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Pergunta / Enunciado</label>
                        <textarea 
                            value={currentQuiz.question}
                            onChange={(e) => setCurrentQuiz({...currentQuiz, question: e.target.value})}
                            className="w-full border border-slate-300 rounded-xl p-3 outline-none focus:ring-2 focus:ring-indigo-500 h-24 resize-none text-slate-800"
                            placeholder="Escreva a pergunta aqui..."
                        />
                    </div>

                    {currentQuiz.type === 'MULTIPLE_CHOICE' && (
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                            <label className="block text-sm font-bold text-slate-700 mb-3 flex justify-between">
                                Alternativas
                                <span className="text-xs font-normal text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">Marque a correta</span>
                            </label>
                            <div className="space-y-3">
                                {currentQuiz.options?.map((opt, idx) => (
                                    <div key={idx} className="flex items-center gap-2">
                                        <button 
                                            onClick={() => setCurrentQuiz({...currentQuiz, correctAnswer: opt})}
                                            title={currentQuiz.correctAnswer === opt && opt !== '' ? "Correta" : "Marcar como correta"}
                                            disabled={!opt}
                                            className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all
                                                ${currentQuiz.correctAnswer === opt && opt !== '' 
                                                    ? 'bg-green-500 border-green-600 text-white shadow-sm scale-110' 
                                                    : 'bg-white border-slate-300 text-slate-300 hover:border-indigo-400'
                                                }
                                            `}
                                        >
                                            <CheckSquare className="h-4 w-4" />
                                        </button>
                                        <input 
                                            type="text" 
                                            value={opt}
                                            onChange={(e) => {
                                                const newOpts = [...(currentQuiz.options || [])];
                                                newOpts[idx] = e.target.value;
                                                let newCorrect = currentQuiz.correctAnswer;
                                                if (currentQuiz.correctAnswer === currentQuiz.options?.[idx]) {
                                                    newCorrect = e.target.value;
                                                }
                                                setCurrentQuiz({...currentQuiz, options: newOpts, correctAnswer: newCorrect});
                                            }}
                                            className="flex-1 border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                            placeholder={`Opção ${idx + 1}`}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {(currentQuiz.type === 'FILL_BLANK' || currentQuiz.type === 'WRITING') && (
                        <div className="bg-green-50 p-4 rounded-xl border border-green-100">
                            <label className="block text-sm font-bold text-green-800 mb-2">Resposta Correta</label>
                            <input 
                                type="text" 
                                value={currentQuiz.correctAnswer}
                                onChange={(e) => setCurrentQuiz({...currentQuiz, correctAnswer: e.target.value})}
                                className="w-full border border-green-300 rounded-xl p-3 outline-none focus:ring-2 focus:ring-green-500 bg-white text-slate-800 font-medium"
                                placeholder="A resposta exata..."
                            />
                            {currentQuiz.type === 'FILL_BLANK' && (
                                <p className="text-xs text-green-700 mt-2 flex items-center gap-1">
                                    <AlertTriangle className="h-3 w-3" />
                                    Dica: No enunciado, use ___ (3 underlines) para representar o espaço.
                                </p>
                            )}
                        </div>
                    )}
                </div>

                <div className="p-5 border-t border-slate-100 bg-slate-50 rounded-b-2xl flex justify-end gap-3">
                    <button onClick={() => setIsQuizModalOpen(false)} className="px-5 py-3 text-slate-600 font-bold hover:bg-slate-200 rounded-xl transition-colors">Cancelar</button>
                    <button onClick={saveQuiz} className="px-6 py-3 bg-indigo-600 text-white font-bold hover:bg-indigo-700 rounded-xl shadow-lg hover:shadow-indigo-200 transition-all active:scale-95">Salvar Quiz</button>
                </div>
            </div>
         </div>
      )}
    </div>
  );
};

export default AdminChapterEditor;