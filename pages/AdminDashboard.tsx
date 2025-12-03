import React, { useState, useRef } from 'react';
import { Users, BookOpen, AlertCircle, Plus, Search, Trash2, Edit, Bell, FileText, X, CheckSquare, Save, Shield, Lock, Eye, AlertTriangle, MessageCircle, BarChart2, Image as ImageIcon, Send, ZoomIn } from 'lucide-react';
import { Chapter, User, LogEntry, UserRole, AdminPermissions, Post, Poll, Comment } from '../types';
import AdminChapterEditor from './AdminChapterEditor';
import { SUPER_ADMIN_USER } from '../constants';

interface AdminDashboardProps {
  user: User; // Current Logged In User
  chapters: Chapter[];
  onUpdateChapters: (chapters: Chapter[]) => void;
  logs: LogEntry[];
  onAddLog: (action: string, details: string, severity: 'INFO' | 'WARNING' | 'CRITICAL', targetUser?: string) => void;
  users: User[]; // Global list of users
  onUpdateUserList: (user: User) => void;
  onDeleteUser: (userId: string) => void;
  // Community Props
  posts: Post[];
  onCreatePost: (post: Omit<Post, 'id' | 'timestamp' | 'likes' | 'likedBy' | 'comments'>) => { status: string; mensagem: string; postId: string };
  onUpdatePost: (post: Post) => void;
  onDeletePost: (id: string) => void;
  polls: Poll[];
  onCreatePoll: (poll: { authorId: string; authorName: string; authorAvatar: string; title: string; options: string[] }) => { status: string; mensagem: string; pollId: string };
  onUpdatePoll: (poll: Poll) => void;
  onDeletePoll: (id: string) => void;
  // Comment props
  onAddComment: (postId: string, content: string, user: User) => void;
  onDeleteComment: (postId: string, commentId: string) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
    user, 
    chapters, 
    onUpdateChapters, 
    logs, 
    onAddLog, 
    users, 
    onUpdateUserList, 
    onDeleteUser, 
    posts, 
    onCreatePost, 
    onUpdatePost, 
    onDeletePost, 
    polls, 
    onCreatePoll, 
    onUpdatePoll, 
    onDeletePoll, 
    onAddComment, 
    onDeleteComment 
}) => {
  const isSuperAdmin = user.role === UserRole.SUPER_ADMIN;
  
  const [activeTab, setActiveTab] = useState<'content' | 'users' | 'community' | 'notifications' | 'audit'>('content');
  
  // VIEW STATE: 'list' | 'editor'
  const [view, setView] = useState<'list' | 'editor'>('list');
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [deletingChapterId, setDeletingChapterId] = useState<string | null>(null);

  // --- USER EDIT STATE ---
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);

  // --- COMMUNITY EDIT STATE ---
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [postCaption, setPostCaption] = useState('');
  const [postImage, setPostImage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Comment State for Admin
  const [adminCommentText, setAdminCommentText] = useState<Record<string, string>>({});

  // Lightbox State
  const [viewingImage, setViewingImage] = useState<string | null>(null);

  const [isPollModalOpen, setIsPollModalOpen] = useState(false);
  const [editingPoll, setEditingPoll] = useState<Poll | null>(null);
  const [pollTitle, setPollTitle] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['', '', '']);

  // --- ACTIONS: CONTENT ---
  const handleCreateNew = () => {
    setEditingChapterId(null);
    setView('editor');
  };

  const handleEdit = (id: string) => {
    setEditingChapterId(id);
    setView('editor');
  };

  const handleDelete = (id: string, title?: string) => {
    if (!id) return;
    setView('list'); 
    setEditingChapterId(null);
    const currentChapters = [...(chapters || [])];
    const updatedList = currentChapters.filter(c => c.id !== id);
    onUpdateChapters(updatedList);
    onAddLog('DELETE', `Capítulo "${title || 'Desconhecido'}" excluído.`, 'WARNING');
    setDeletingChapterId(null);
  };

  const handleDeleteWithAnimation = (e: React.MouseEvent, id: string, title?: string) => {
    e.preventDefault();
    e.stopPropagation(); 
    const confirmMessage = "Tem certeza que deseja excluir este item? Esta ação não pode ser desfeita.";
    if (window.confirm(confirmMessage)) {
        setDeletingChapterId(id);
        setTimeout(() => { handleDelete(id, title); }, 300);
    }
  };

  const handleSaveFromEditor = (savedChapter: Chapter) => {
    const currentChapters = [...(chapters || [])];
    if (editingChapterId) {
        const updatedList = currentChapters.map(c => c.id === savedChapter.id ? savedChapter : c);
        onUpdateChapters(updatedList);
        onAddLog('UPDATE', `Capítulo "${savedChapter.title}" atualizado.`, 'INFO');
    } else {
        onUpdateChapters([...currentChapters, savedChapter]);
        onAddLog('CREATE', `Novo capítulo "${savedChapter.title}" criado.`, 'INFO');
    }
    setView('list');
    setEditingChapterId(null);
  };

  // --- ACTIONS: USER MANAGEMENT ---
  const handleEditUser = (targetUser: User) => {
    if (targetUser.role === UserRole.SUPER_ADMIN && !isSuperAdmin) {
        alert("Apenas o Super Admin pode editar o Super Admin.");
        return;
    }
    if (targetUser.role === UserRole.ADMIN && targetUser.id !== user.id && !isSuperAdmin) {
        alert("Apenas o Super Admin pode fazer essa ação.");
        return;
    }
    setEditingUser({ ...targetUser });
    setIsUserModalOpen(true);
  };

  const handleDeleteUserClick = (targetUser: User) => {
    if (targetUser.role === UserRole.SUPER_ADMIN) {
        alert("O Super Admin não pode ser excluído.");
        return;
    }
    const confirmMessage = "Tem certeza que deseja excluir este item? Esta ação não pode ser desfeita.";
    if (window.confirm(confirmMessage)) {
        onDeleteUser(targetUser.id);
    }
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      if (!editingUser) return;
      const newRole = e.target.value as UserRole;
      if (newRole === UserRole.ADMIN && editingUser.isBlockedFromPromotion && !isSuperAdmin) {
          alert("Este usuário está bloqueado para ser promovido a administrador.");
          return;
      }
      setEditingUser({...editingUser, role: newRole});
  };

  const saveUserChanges = () => {
      if (!editingUser) return;
      if (editingUser.role === UserRole.STUDENT && editingUser.id === SUPER_ADMIN_USER.id) {
          alert("Erro: o Super Admin não pode ser removido/rebaixado.");
          return;
      }
      const originalUser = users.find(u => u.id === editingUser.id);
      if (originalUser && originalUser.role !== UserRole.ADMIN && editingUser.role === UserRole.ADMIN) {
          if (!isSuperAdmin) {
              alert("A promoção para ADMIN precisa ser confirmada pelo Super Admin. Email enviado para louisnoderson023@gmail.com");
              onAddLog('PROMOTION_REQUEST', `Solicitação de promoção para ${editingUser.email}`, 'WARNING', editingUser.email);
          } else {
              if (window.confirm("Confirmar promoção para ADMIN?")) {
                  onUpdateUserList(editingUser);
                  onAddLog('PROMOTION', `Usuário ${editingUser.email} promovido a ADMIN`, 'CRITICAL', editingUser.email);
              }
          }
      } else {
          onUpdateUserList(editingUser);
          onAddLog('USER_UPDATE', `Usuário ${editingUser.email} atualizado.`, 'INFO', editingUser.email);
      }
      setIsUserModalOpen(false);
      setEditingUser(null);
  };

  // --- ACTIONS: PERMISSIONS ---
  const handleOpenPermissions = (targetUser: User) => {
      if (!isSuperAdmin) return;
      setEditingUser({ ...targetUser });
      setIsPermissionsModalOpen(true);
  };

  const savePermissions = () => {
      if (!editingUser) return;
      onUpdateUserList(editingUser);
      onAddLog('PERMISSIONS', `Permissões alteradas para ${editingUser.email}`, 'CRITICAL', editingUser.email);
      setIsPermissionsModalOpen(false);
      setEditingUser(null);
  };

  const togglePermission = (key: keyof AdminPermissions) => {
      if (!editingUser) return;
      const currentPerms = editingUser.permissions || {
          canCreateContent: false,
          canEditContent: false,
          canDeleteContent: false,
          canViewReports: false,
          canManageUsers: false
      };
      setEditingUser({
          ...editingUser,
          permissions: { ...currentPerms, [key]: !currentPerms[key] }
      });
  };

  const toggleBlockPromotion = () => {
      if (!editingUser) return;
      setEditingUser({ ...editingUser, isBlockedFromPromotion: !editingUser.isBlockedFromPromotion });
  };

  // --- ACTIONS: COMMUNITY POSTS (STRICT CONFIRMATION) ---
  const openNewPostModal = () => {
      setEditingPost(null);
      setPostCaption('');
      setPostImage('');
      setIsPostModalOpen(true);
  };

  const openEditPostModal = (post: Post) => {
      if (window.confirm("Tem certeza que deseja editar esta postagem?")) {
          setEditingPost(post);
          setPostCaption(post.caption);
          setPostImage(post.imageUrl || '');
          setIsPostModalOpen(true);
      }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPostImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const savePost = (e: React.FormEvent) => {
      e.preventDefault();
      if (!postCaption.trim() && !postImage) return;

      if (editingPost) {
          onUpdatePost({
              ...editingPost,
              caption: postCaption,
              imageUrl: postImage || undefined
          });
          alert("Postagem editada com sucesso!");
      } else {
          onCreatePost({
              authorId: user.id,
              authorName: user.name + (user.surname ? ` ${user.surname}` : ''),
              authorAvatar: user.avatar,
              caption: postCaption,
              imageUrl: postImage || undefined
          });
      }
      setIsPostModalOpen(false);
      setPostCaption('');
      setPostImage('');
  };

  const confirmDeletePost = (id: string) => {
      if(window.confirm("Tem certeza que deseja excluir esta postagem? Esta ação não pode ser desfeita.")) {
        onDeletePost(id);
        alert("Postagem excluída com sucesso!");
      }
  };

  const handleAdminComment = (post: Post) => {
      const text = adminCommentText[post.id];
      if (!text || !text.trim()) return;

      onAddComment(post.id, text, user);
      setAdminCommentText(prev => ({ ...prev, [post.id]: '' }));
  };

  const handleAdminDeleteComment = (postId: string, commentId: string) => {
      if (window.confirm("Confirma exclusão do comentário?")) {
          onDeleteComment(postId, commentId);
          alert("Comentário excluído com sucesso!");
      }
  };

  // --- ACTIONS: COMMUNITY POLLS ---
  const openNewPollModal = () => {
      setEditingPoll(null);
      setPollTitle('');
      setPollOptions(['', '', '']);
      setIsPollModalOpen(true);
  };

  const openEditPollModal = (poll: Poll) => {
      if (!window.confirm("Tem certeza que deseja editar esta enquete?")) return;
      setEditingPoll(poll);
      setPollTitle(poll.title);
      setPollOptions(poll.options.map(o => o.text));
      setIsPollModalOpen(true);
  };

  const savePoll = () => {
      const validOptions = pollOptions.filter(o => o.trim() !== '');
      if (!pollTitle.trim() || validOptions.length < 2) {
          alert("Título e pelo menos 2 opções são obrigatórios.");
          return;
      }

      if (editingPoll) {
          const updatedOptions = validOptions.map((text, idx) => {
              const existing = editingPoll.options[idx];
              return existing ? { ...existing, text } : { id: `opt${Date.now()}-${idx}`, text, votes: 0 };
          });

          onUpdatePoll({
              ...editingPoll,
              title: pollTitle,
              options: updatedOptions
          });
          alert("Enquete editada com sucesso!");
      } else {
          onCreatePoll({
              authorId: user.id,
              authorName: user.name + (user.surname ? ` ${user.surname}` : ''),
              authorAvatar: user.avatar,
              title: pollTitle,
              options: validOptions
          });
      }
      setIsPollModalOpen(false);
  };

  const confirmDeletePoll = (id: string) => {
      if(window.confirm("Tem certeza que deseja excluir esta enquete? Esta ação não pode ser desfeita.")) {
          onDeletePoll(id);
          alert("Enquete excluída com sucesso!");
      }
  };

  if (view === 'editor') {
      const chapterToEdit = editingChapterId ? chapters.find(c => c.id === editingChapterId) || null : null;
      return (
          <AdminChapterEditor 
            initialData={chapterToEdit}
            onSave={handleSaveFromEditor}
            onCancel={() => { setView('list'); setEditingChapterId(null); }}
            onDelete={(id) => handleDelete(id, chapterToEdit?.title)}
          />
      );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto relative pb-10">
      
      {/* HEADER */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
            <div className="flex items-center gap-2">
                <h1 className="text-3xl font-bold text-slate-900">Painel Administrativo</h1>
                {isSuperAdmin && <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded font-bold uppercase border border-purple-200">Super Admin</span>}
            </div>
            <p className="text-slate-500">Logado como: <span className="font-semibold text-indigo-600">{user.name}</span></p>
        </div>
        <div className="flex gap-3">
             {isSuperAdmin && (
                 <button 
                    onClick={() => setActiveTab('audit')}
                    className="bg-slate-800 text-white px-4 py-2 rounded-lg font-medium hover:bg-slate-900 flex items-center gap-2 shadow-lg"
                 >
                    <Shield className="h-4 w-4"/> Auditoria
                 </button>
             )}
             <button 
                onClick={handleCreateNew}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 flex items-center gap-2 shadow-lg shadow-indigo-200 active:scale-95 transition-transform"
             >
                <Plus className="h-4 w-4" /> Novo Item
             </button>
        </div>
      </header>

      {/* TABS */}
      <div className="border-b border-slate-200">
        <nav className="flex gap-8 overflow-x-auto">
            <button onClick={() => setActiveTab('content')} className={`pb-4 px-2 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${activeTab === 'content' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                Gestão de Conteúdo
            </button>
            <button onClick={() => setActiveTab('users')} className={`pb-4 px-2 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${activeTab === 'users' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                Gestão de Usuários
            </button>
            <button onClick={() => setActiveTab('community')} className={`pb-4 px-2 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${activeTab === 'community' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                Gestão de Comunidade
            </button>
            {isSuperAdmin && (
                <button onClick={() => setActiveTab('audit')} className={`pb-4 px-2 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${activeTab === 'audit' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                    Logs de Auditoria
                </button>
            )}
        </nav>
      </div>

      {/* CONTENT TAB */}
      {activeTab === 'content' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-2">
            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                <h3 className="font-bold text-lg text-slate-800">Lista de Capítulos</h3>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input type="text" placeholder="Buscar..." className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
            </div>
            <div className="divide-y divide-slate-100">
                {chapters.map((chapter) => (
                    <div key={chapter.id} className={`p-6 flex items-center justify-between hover:bg-slate-50 transition-all duration-300 ease-out ${deletingChapterId === chapter.id ? 'opacity-0 scale-95 bg-red-50' : 'opacity-100'}`}>
                        <div>
                            <div className="flex items-center gap-3">
                                <h4 className="font-bold text-slate-900">{chapter.title}</h4>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${chapter.level === 'Iniciante' ? 'bg-green-100 text-green-700' : chapter.level === 'Intermediário' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-500 text-white'}`}>{chapter.level}</span>
                            </div>
                            <p className="text-sm text-slate-500 mt-1">{chapter.lessons.length} Aulas</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <button onClick={() => handleEdit(chapter.id)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><Edit className="h-5 w-5" /></button>
                            <button onClick={(e) => handleDeleteWithAnimation(e, chapter.id, chapter.title)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="h-5 w-5" /></button>
                        </div>
                    </div>
                ))}
            </div>
          </div>
      )}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-2">
            <div className="p-6 border-b border-slate-200 bg-slate-50">
                <h3 className="font-bold text-lg">Usuários Cadastrados</h3>
            </div>
            <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-white text-slate-500 font-semibold uppercase text-xs border-b border-slate-100">
                    <tr>
                        <th className="p-4">Usuário</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Permissão</th>
                        <th className="p-4 text-right">Ações</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {users.map(u => (
                        <tr key={u.id} className="hover:bg-slate-50">
                            <td className="p-4 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden"><img src={u.avatar} className="w-full h-full object-cover"/></div>
                                <span className="font-bold text-slate-900">{u.name} {u.surname}</span>
                            </td>
                            <td className="p-4">{u.email}</td>
                            <td className="p-4">
                                <span className={`px-2 py-1 rounded text-xs font-bold ${u.role === UserRole.SUPER_ADMIN ? 'bg-purple-900 text-white' : u.role === UserRole.ADMIN ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-600'}`}>
                                    {u.role}
                                </span>
                            </td>
                            <td className="p-4 text-right flex justify-end gap-2">
                                {isSuperAdmin && u.role !== UserRole.SUPER_ADMIN && (
                                    <button onClick={() => handleOpenPermissions(u)} className="p-2 text-slate-400 hover:text-indigo-600 rounded-lg" title="Permissões">
                                        <Lock className="h-4 w-4" />
                                    </button>
                                )}
                                {u.role === UserRole.SUPER_ADMIN ? (
                                    <span className="text-xs text-slate-400 italic pr-2">Protegido</span>
                                ) : (
                                    (isSuperAdmin || (u.role !== UserRole.ADMIN)) && (
                                        <>
                                            <button onClick={() => handleEditUser(u)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg" title="Editar">
                                                <Edit className="h-4 w-4" />
                                            </button>
                                            <button onClick={() => handleDeleteUserClick(u)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg" title="Excluir">
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </>
                                    )
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      )}

      {/* COMMUNITY TAB - FULL MANAGEMENT */}
      {activeTab === 'community' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
              
              <div className="flex gap-4">
                  <button 
                      onClick={openNewPostModal}
                      className="flex-1 py-3 border-2 border-dashed border-indigo-200 rounded-2xl text-indigo-600 font-bold hover:bg-indigo-50 hover:border-indigo-300 transition-all flex items-center justify-center gap-2"
                  >
                      <Plus className="h-5 w-5" /> Nova Postagem (Admin)
                  </button>
                  <button 
                      onClick={openNewPollModal}
                      className="flex-1 py-3 border-2 border-dashed border-purple-200 rounded-2xl text-purple-600 font-bold hover:bg-purple-50 hover:border-purple-300 transition-all flex items-center justify-center gap-2"
                  >
                      <BarChart2 className="h-5 w-5" /> Nova Enquete (Admin)
                  </button>
              </div>

              {/* Posts Section */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                  <div className="p-6 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
                      <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                          <MessageCircle className="h-5 w-5 text-indigo-600" /> Postagens do Feed
                      </h3>
                      <span className="text-xs font-bold text-slate-500 bg-white px-2 py-1 rounded border border-slate-200">{posts.length} Posts</span>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
                      {posts.length === 0 ? (
                          <div className="p-8 text-center text-slate-400 italic">Nenhuma postagem encontrada.</div>
                      ) : (
                          posts.map(post => (
                              <div key={post.id} className="p-4 flex flex-col gap-3 hover:bg-slate-50 group">
                                  <div className="flex items-start gap-4">
                                      <img src={post.authorAvatar} className="w-10 h-10 rounded-full bg-slate-200 object-cover shrink-0" />
                                      <div className="flex-1 min-w-0">
                                          <div className="flex justify-between items-start">
                                              <div>
                                                  <p className="font-bold text-sm text-slate-900">{post.authorName}</p>
                                                  <p className="text-xs text-slate-400">{new Date(post.timestamp).toLocaleString()}</p>
                                              </div>
                                              <div className="flex gap-2 opacity-100">
                                                  <button 
                                                      onClick={() => openEditPostModal(post)}
                                                      className="text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 p-2 rounded-lg transition-colors"
                                                      title="Editar Post"
                                                  >
                                                      <Edit className="h-4 w-4" />
                                                  </button>
                                                  <button 
                                                      onClick={() => confirmDeletePost(post.id)}
                                                      className="text-red-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                                                      title="Excluir Post"
                                                  >
                                                      <Trash2 className="h-4 w-4" />
                                                  </button>
                                              </div>
                                          </div>
                                          <p className="text-sm text-slate-600 mt-1 line-clamp-2">{post.caption}</p>
                                          {post.imageUrl && (
                                              <button 
                                                  onClick={(e) => { e.stopPropagation(); setViewingImage(post.imageUrl!); }}
                                                  className="mt-2 text-xs text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100 font-medium flex items-center gap-2 hover:bg-indigo-100 transition-colors w-fit"
                                              >
                                                  <Eye className="h-3 w-3" /> Ver Imagem Anexada
                                              </button>
                                          )}
                                      </div>
                                  </div>

                                  {/* Comments Section for Admin */}
                                  <div className="ml-14 bg-slate-50 rounded-lg p-3 border border-slate-100">
                                      <p className="text-xs font-bold text-slate-500 mb-2 uppercase">Comentários ({post.comments?.length || 0})</p>
                                      {post.comments && post.comments.length > 0 && (
                                          <div className="space-y-2 mb-3 max-h-40 overflow-y-auto">
                                              {post.comments.map(c => (
                                                  <div key={c.id} className="flex justify-between items-start text-xs border-b border-slate-100 pb-2 last:border-0 last:pb-0 group/comment">
                                                      <div>
                                                          <span className="font-bold text-slate-800">{c.authorName}:</span> <span className="text-slate-600">{c.content}</span>
                                                          <div className="text-[10px] text-slate-400 mt-0.5">{new Date(c.timestamp).toLocaleString()}</div>
                                                      </div>
                                                      <button 
                                                          onClick={() => handleAdminDeleteComment(post.id, c.id)}
                                                          className="text-slate-400 hover:text-red-500 p-1 opacity-0 group-hover/comment:opacity-100 transition-opacity"
                                                          title="Excluir Comentário"
                                                      >
                                                          <X className="h-3 w-3" />
                                                      </button>
                                                  </div>
                                              ))}
                                          </div>
                                      )}
                                      <div className="flex gap-2 mt-2 pt-2 border-t border-slate-200">
                                          <input 
                                              type="text" 
                                              value={adminCommentText[post.id] || ''}
                                              onChange={(e) => setAdminCommentText({...adminCommentText, [post.id]: e.target.value})}
                                              placeholder="Comentar como Admin..."
                                              className="flex-1 text-xs border border-slate-200 rounded px-2 py-1.5 outline-none focus:border-indigo-400"
                                              onKeyDown={(e) => {
                                                  if (e.key === 'Enter') handleAdminComment(post);
                                              }}
                                          />
                                          <button 
                                              onClick={() => handleAdminComment(post)}
                                              className="text-indigo-600 hover:text-indigo-800"
                                          >
                                              <Send className="h-3.5 w-3.5" />
                                          </button>
                                      </div>
                                  </div>
                              </div>
                          ))
                      )}
                  </div>
              </div>

              {/* Polls Section */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                  <div className="p-6 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
                      <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                          <BarChart2 className="h-5 w-5 text-indigo-600" /> Enquetes Ativas
                      </h3>
                      <span className="text-xs font-bold text-slate-500 bg-white px-2 py-1 rounded border border-slate-200">{polls.length} Enquetes</span>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
                      {polls.length === 0 ? (
                          <div className="p-8 text-center text-slate-400 italic">Nenhuma enquete encontrada.</div>
                      ) : (
                          polls.map(poll => (
                              <div key={poll.id} className="p-4 flex items-start gap-4 hover:bg-slate-50">
                                  <div className="bg-indigo-50 w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-indigo-600 font-bold">
                                      ?
                                  </div>
                                  <div className="flex-1 min-w-0">
                                      <div className="flex justify-between items-start">
                                          <div>
                                              <h4 className="font-bold text-sm text-slate-900">{poll.title}</h4>
                                              <p className="text-xs text-slate-400">Criado por: {poll.authorName} em {new Date(poll.timestamp).toLocaleDateString()}</p>
                                          </div>
                                          <div className="flex gap-2">
                                              <button 
                                                  onClick={() => openEditPollModal(poll)}
                                                  className="text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 p-2 rounded-lg transition-colors"
                                                  title="Editar Enquete"
                                              >
                                                  <Edit className="h-4 w-4" />
                                              </button>
                                              <button 
                                                  onClick={() => confirmDeletePoll(poll.id)}
                                                  className="text-red-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                                                  title="Excluir Enquete"
                                              >
                                                  <Trash2 className="h-4 w-4" />
                                              </button>
                                          </div>
                                      </div>
                                      <div className="mt-2 flex gap-2">
                                          {poll.options.map(opt => (
                                              <span key={opt.id} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded border border-slate-200">
                                                  {opt.text} ({opt.votes})
                                              </span>
                                          ))}
                                      </div>
                                  </div>
                              </div>
                          ))
                      )}
                  </div>
              </div>
          </div>
      )}

      {/* AUDIT LOGS TAB */}
      {activeTab === 'audit' && isSuperAdmin && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-2">
             <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-800 text-white">
                <h3 className="font-bold text-lg flex items-center gap-2"><Shield className="h-5 w-5"/> Logs de Segurança e Auditoria</h3>
             </div>
             <div className="max-h-[600px] overflow-y-auto">
                 <table className="w-full text-left text-sm">
                     <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-bold sticky top-0">
                         <tr>
                             <th className="p-4">Data/Hora</th>
                             <th className="p-4">Severidade</th>
                             <th className="p-4">Ação</th>
                             <th className="p-4">Detalhes</th>
                             <th className="p-4">Usuário</th>
                             <th className="p-4">Alvo</th>
                         </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100">
                         {logs.map(log => (
                             <tr key={log.id} className="hover:bg-slate-50 font-mono text-xs">
                                 <td className="p-4 text-slate-400">{log.timestamp}</td>
                                 <td className="p-4">
                                     <span className={`px-2 py-0.5 rounded ${
                                         log.severity === 'CRITICAL' ? 'bg-red-100 text-red-700 font-bold border border-red-200' :
                                         log.severity === 'WARNING' ? 'bg-orange-100 text-orange-700' : 'bg-blue-50 text-blue-600'
                                     }`}>
                                         {log.severity}
                                     </span>
                                 </td>
                                 <td className="p-4 font-bold text-slate-700">{log.action}</td>
                                 <td className="p-4 text-slate-600">{log.details}</td>
                                 <td className="p-4">{log.userEmail}</td>
                                 <td className="p-4 text-slate-400">{log.targetUser || '-'}</td>
                             </tr>
                         ))}
                     </tbody>
                 </table>
             </div>
          </div>
      )}

      {/* MODAL USER EDIT (Existing...) */}
      {isUserModalOpen && editingUser && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
             <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl animate-in fade-in zoom-in duration-200">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-slate-800">Editar Usuário</h3>
                    <button onClick={() => setIsUserModalOpen(false)}><X className="h-5 w-5 text-slate-400 hover:text-slate-600" /></button>
                </div>
                <div className="p-6 space-y-4">
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden"><img src={editingUser.avatar} className="w-full h-full object-cover"/></div>
                        <div>
                            <p className="font-bold text-slate-900">{editingUser.name} {editingUser.surname}</p>
                            <p className="text-xs text-slate-500">{editingUser.email}</p>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Nível de Acesso (Role)</label>
                        <select 
                            value={editingUser.role} 
                            onChange={handleRoleChange}
                            disabled={editingUser.role === UserRole.SUPER_ADMIN}
                            className="w-full border border-slate-300 rounded-lg p-2 bg-white disabled:bg-slate-100 disabled:text-slate-400"
                        >
                            <option value={UserRole.STUDENT}>Aluno (Usuário Comum)</option>
                            <option value={UserRole.ADMIN}>Administrador</option>
                            {isSuperAdmin && <option value={UserRole.SUPER_ADMIN}>Super Admin</option>}
                        </select>
                    </div>
                </div>
                <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-2 rounded-b-2xl">
                    <button onClick={() => setIsUserModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg font-bold">Cancelar</button>
                    <button onClick={saveUserChanges} className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 flex items-center gap-2">
                        <Save className="h-4 w-4" /> Salvar Alterações
                    </button>
                </div>
             </div>
          </div>
      )}

      {/* MODAL PERMISSIONS */}
      {isPermissionsModalOpen && editingUser && isSuperAdmin && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
             <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-indigo-50 rounded-t-2xl">
                    <h3 className="font-bold text-lg text-indigo-900 flex items-center gap-2"><Lock className="h-5 w-5"/> Permissões de Admin</h3>
                    <button onClick={() => setIsPermissionsModalOpen(false)}><X className="h-5 w-5 text-indigo-400 hover:text-indigo-600" /></button>
                </div>
                <div className="p-6 space-y-4">
                    <p className="text-sm text-slate-500 mb-4">Defina o que <strong>{editingUser.name}</strong> pode fazer no sistema.</p>
                    {[
                        { key: 'canCreateContent', label: 'Criar Conteúdo' },
                        { key: 'canEditContent', label: 'Editar Conteúdo' },
                        { key: 'canDeleteContent', label: 'Excluir Conteúdo' },
                        { key: 'canViewReports', label: 'Ver Relatórios' },
                        { key: 'canManageUsers', label: 'Gerenciar Usuários' }
                    ].map((perm) => (
                        <div key={perm.key} className="flex items-center justify-between p-3 border border-slate-100 rounded-lg hover:bg-slate-50 cursor-pointer" onClick={() => togglePermission(perm.key as keyof AdminPermissions)}>
                            <span className="text-sm font-bold text-slate-700">{perm.label}</span>
                            <div className={`w-10 h-6 rounded-full p-1 transition-colors ${editingUser.permissions?.[perm.key as keyof AdminPermissions] ? 'bg-indigo-600' : 'bg-slate-300'}`}>
                                <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${editingUser.permissions?.[perm.key as keyof AdminPermissions] ? 'translate-x-4' : 'translate-x-0'}`}></div>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-2 rounded-b-2xl">
                    <button onClick={savePermissions} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-lg">
                        Salvar Permissões
                    </button>
                </div>
             </div>
          </div>
      )}

      {/* --- MODAL POST EDITOR --- */}
      {isPostModalOpen && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
             <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl animate-in fade-in zoom-in duration-200">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-slate-800">{editingPost ? 'Editar Postagem' : 'Nova Postagem'}</h3>
                    <button onClick={() => setIsPostModalOpen(false)}><X className="h-5 w-5 text-slate-400 hover:text-slate-600" /></button>
                </div>
                <div className="p-6 space-y-4">
                     <textarea 
                        value={postCaption}
                        onChange={(e) => setPostCaption(e.target.value)}
                        placeholder="Escreva algo..."
                        className="w-full border border-slate-300 rounded-xl p-3 outline-none focus:ring-2 focus:ring-indigo-500 h-32 resize-none"
                    />
                    
                    {/* INPUT FILE HIDDEN */}
                    <input 
                        type="file" 
                        accept="image/*"
                        ref={fileInputRef}
                        onChange={handleImageUpload}
                        className="hidden"
                    />

                    {/* PREVIEW */}
                    {postImage && (
                        <div className="relative inline-block">
                            <img src={postImage} className="h-32 rounded-lg object-cover border border-slate-200 shadow-sm" />
                            <button 
                                type="button"
                                onClick={() => { setPostImage(''); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </div>
                    )}
                    
                    <div>
                        <button 
                            type="button" 
                            onClick={() => fileInputRef.current?.click()}
                            className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-2 text-sm"
                        >
                            <ImageIcon className="h-4 w-4" /> {postImage ? 'Trocar Imagem' : 'Adicionar Imagem'}
                        </button>
                    </div>

                </div>
                <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-2 rounded-b-2xl">
                    <button onClick={() => setIsPostModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg font-bold">Cancelar</button>
                    <button onClick={savePost} className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 flex items-center gap-2">
                        <Send className="h-4 w-4" /> Salvar Post
                    </button>
                </div>
             </div>
          </div>
      )}

      {/* --- MODAL POLL EDITOR --- */}
      {isPollModalOpen && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
             <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-slate-800">{editingPoll ? 'Editar Enquete' : 'Nova Enquete'}</h3>
                    <button onClick={() => setIsPollModalOpen(false)}><X className="h-5 w-5 text-slate-400 hover:text-slate-600" /></button>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Pergunta</label>
                        <input 
                            type="text" 
                            value={pollTitle}
                            onChange={e => setPollTitle(e.target.value)}
                            className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="Ex: Qual o melhor horário?"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Opções</label>
                        <div className="space-y-2">
                            {pollOptions.map((opt, idx) => (
                                <input 
                                    key={idx}
                                    type="text" 
                                    value={opt}
                                    onChange={e => {
                                        const newOpts = [...pollOptions];
                                        newOpts[idx] = e.target.value;
                                        setPollOptions(newOpts);
                                    }}
                                    className="w-full border border-slate-300 rounded-lg p-2 text-sm outline-none focus:border-indigo-500"
                                    placeholder={`Opção ${idx + 1}`}
                                />
                            ))}
                        </div>
                        <button 
                            onClick={() => setPollOptions([...pollOptions, ''])}
                            className="mt-2 text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                        >
                            <Plus className="h-3 w-3" /> Adicionar Opção
                        </button>
                    </div>
                </div>
                <div className="p-6 border-t border-slate-100 flex justify-end">
                    <button 
                        onClick={savePoll}
                        className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700"
                    >
                        Salvar Enquete
                    </button>
                </div>
             </div>
          </div>
      )}

      {/* --- MODAL: LIGHTBOX --- */}
      {viewingImage && (
          <div 
            className="fixed inset-0 z-[70] bg-black/95 flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-300"
            onClick={() => setViewingImage(null)}
          >
              <button 
                className="absolute top-6 right-6 bg-white/10 text-white p-2 rounded-full hover:bg-white/20 transition-colors z-[80]"
                onClick={() => setViewingImage(null)}
              >
                  <X className="h-8 w-8" />
              </button>
              <img 
                src={viewingImage} 
                className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl animate-in zoom-in-90 duration-300" 
                onClick={(e) => e.stopPropagation()} 
                alt="Visualização em tela cheia"
              />
          </div>
      )}

    </div>
  );
};

export default AdminDashboard;