import React, { useState, useRef, useEffect } from 'react';
import { Send, Image as ImageIcon, Trash2, Edit, User as UserIcon, BarChart2, Plus, X, ZoomIn, Heart, MessageCircle, Save } from 'lucide-react';
import { User, Post, Poll, UserRole, Comment } from '../types';

interface FeedProps {
  user: User;
  posts: Post[];
  polls: Poll[];
  onCreatePost: (post: Omit<Post, 'id' | 'timestamp' | 'likes' | 'likedBy' | 'comments'>) => { status: string; mensagem: string; postId: string };
  onUpdatePost: (post: Post) => void;
  onDeletePost: (id: string) => void;
  onCreatePoll: (poll: { authorId: string; authorName: string; authorAvatar: string; title: string; options: string[] }) => { status: string; mensagem: string; pollId: string };
  onDeletePoll: (id: string) => void;
  onVotePoll: (pollId: string, optionId: string, userId: string) => { status: string; mensagem: string; resultado?: Record<string, number> };
  // Comment props
  onAddComment: (postId: string, content: string, user: User) => void;
  onDeleteComment: (postId: string, commentId: string) => void;
  onEditComment: (postId: string, commentId: string, newContent: string) => void;
}

const Feed: React.FC<FeedProps> = ({ 
    user, 
    posts, 
    polls, 
    onCreatePost, 
    onUpdatePost, 
    onDeletePost, 
    onCreatePoll, 
    onDeletePoll, 
    onVotePoll,
    onAddComment,
    onDeleteComment,
    onEditComment
}) => {
  const [activeTab, setActiveTab] = useState<'feed' | 'polls'>('feed');
  
  // --- FORM STATE ---
  const [postCaption, setPostCaption] = useState('');
  const [postImage, setPostImage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- UI STATE ---
  const [viewingImage, setViewingImage] = useState<string | null>(null);
  const [isPollModalOpen, setIsPollModalOpen] = useState(false);
  const [pollTitle, setPollTitle] = useState('');
  const [pollOptions, setPollOptions] = useState<string[]>(['', '', '']);
  
  // Edit Post State
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editCaption, setEditCaption] = useState('');

  // Comment State
  const [commentText, setCommentText] = useState<Record<string, string>>({}); 
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentContent, setEditingCommentContent] = useState('');

  // --- PERMISSIONS ---
  const isAdminOrSuper = user.role === UserRole.ADMIN || user.role === UserRole.SUPER_ADMIN;

  const canCreatePoll = isAdminOrSuper;
  const canManagePoll = isAdminOrSuper;
  
  const canManagePost = (authorId: string) => {
    if (isAdminOrSuper) return true; 
    return user.id === authorId;
  };

  const canManageComment = (authorId: string) => {
      if (isAdminOrSuper) return true;
      return user.id === authorId;
  };

  // --- POST HANDLERS ---

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPostImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => fileInputRef.current?.click();
  const removeImage = () => { setPostImage(''); if(fileInputRef.current) fileInputRef.current.value = ''; };

  const submitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postCaption.trim() && !postImage) return;

    onCreatePost({
      authorId: user.id,
      authorName: user.name + (user.surname ? ` ${user.surname}` : ''),
      authorAvatar: user.avatar,
      caption: postCaption,
      imageUrl: postImage || undefined
    });

    setPostCaption('');
    setPostImage('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const startEditing = (post: Post) => {
      if (window.confirm("Tem certeza que deseja editar esta postagem?")) {
          setEditingPostId(post.id);
          setEditCaption(post.caption);
      }
  };

  const saveEdit = (post: Post) => {
      onUpdatePost({ ...post, caption: editCaption });
      setEditingPostId(null);
      setEditCaption('');
      alert("Postagem editada com sucesso!");
  };

  const cancelEdit = () => {
      setEditingPostId(null);
      setEditCaption('');
  };

  const handleDeletePostClick = (id: string) => {
      if(window.confirm("Tem certeza que deseja excluir esta postagem? Esta ação não pode ser desfeita.")) {
          onDeletePost(id);
          alert("Postagem excluída com sucesso!");
      }
  };

  // --- SOCIAL INTERACTION HANDLERS ---

  const toggleLike = (post: Post) => {
      const hasLiked = post.likedBy?.includes(user.id);
      const newLikedBy = hasLiked 
          ? post.likedBy.filter(uid => uid !== user.id)
          : [...(post.likedBy || []), user.id];
      
      onUpdatePost({
          ...post,
          likes: newLikedBy.length,
          likedBy: newLikedBy
      });
  };

  const submitComment = (postId: string) => {
      const text = commentText[postId];
      if (!text || !text.trim()) return;

      onAddComment(postId, text, user);
      setCommentText(prev => ({ ...prev, [postId]: '' }));
  };

  const handleDeleteCommentClick = (postId: string, commentId: string) => {
      if(window.confirm("Confirma exclusão do comentário?")) {
          onDeleteComment(postId, commentId);
          alert("Comentário excluído com sucesso!");
      }
  };

  const startEditingComment = (comment: Comment) => {
      setEditingCommentId(comment.id);
      setEditingCommentContent(comment.content);
  };

  const saveCommentEdit = (postId: string, commentId: string) => {
      if (editingCommentContent.trim()) {
          onEditComment(postId, commentId, editingCommentContent);
          alert("Comentário editado com sucesso!");
      }
      setEditingCommentId(null);
      setEditingCommentContent('');
  };

  // --- POLL HANDLERS ---

  const submitPoll = () => {
      if (!canCreatePoll) return;
      const validOptions = pollOptions.filter(o => o.trim() !== '');
      if (!pollTitle.trim() || validOptions.length < 2) {
          alert("Título e pelo menos 2 opções são obrigatórios.");
          return;
      }
      const response = onCreatePoll({
          authorId: user.id,
          authorName: user.name + (user.surname ? ` ${user.surname}` : ''),
          authorAvatar: user.avatar,
          title: pollTitle,
          options: validOptions
      });
      if (response.status === 'ok') {
          setIsPollModalOpen(false);
          setPollTitle('');
          setPollOptions(['', '', '']);
      }
  };

  const handleVote = (pollId: string, optionId: string) => {
      const response = onVotePoll(pollId, optionId, user.id);
      if (response.status === 'erro') alert(response.mensagem);
  };

  const handleEditPollClick = () => {
      alert("Editar Enquete: Funcionalidade disponível no painel administrativo.");
  };

  const handleDeletePollClick = (id: string) => {
      if(window.confirm("Tem certeza que deseja excluir esta enquete? Esta ação não pode ser desfeita.")) {
          onDeletePoll(id);
      }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20">
      
      {/* TABS */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-1 flex">
        <button onClick={() => setActiveTab('feed')} className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${activeTab === 'feed' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'}`}>
          <UserIcon className="h-5 w-5" /> Feed
        </button>
        <button onClick={() => setActiveTab('polls')} className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${activeTab === 'polls' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'}`}>
          <BarChart2 className="h-5 w-5" /> Enquetes
        </button>
      </div>

      {/* FEED TAB */}
      {activeTab === 'feed' && (
        <>
          {/* CREATE POST */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 animate-in fade-in slide-in-from-top-2">
            <div className="flex gap-4">
              <img src={user.avatar} className="w-10 h-10 rounded-full bg-slate-200 object-cover" />
              <form onSubmit={submitPost} className="flex-1 space-y-4">
                <textarea 
                    value={postCaption}
                    onChange={(e) => setPostCaption(e.target.value)}
                    placeholder={user.nativeLanguage === 'ht' ? "Kisa w ap panse?" : "No que você está pensando?"}
                    className="w-full border-none focus:ring-0 text-slate-700 resize-none h-20 bg-transparent placeholder-slate-400"
                />
                <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden"/>
                {postImage && (
                  <div className="relative animate-in fade-in zoom-in duration-200 inline-block">
                    <img src={postImage} className="h-32 rounded-lg object-cover border border-slate-200 shadow-sm" />
                    <button type="button" onClick={removeImage} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                  <button type="button" onClick={triggerFileInput} className="p-2 rounded-full hover:bg-indigo-50 text-indigo-600 transition-colors flex items-center gap-2 text-sm font-bold">
                    <ImageIcon className="h-5 w-5" /> <span className="hidden sm:inline">Foto</span>
                  </button>
                  <button type="submit" disabled={!postCaption.trim() && !postImage} className="px-6 py-2 bg-indigo-600 text-white rounded-full font-bold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2">
                    Publicar <Send className="h-4 w-4" />
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* POST LIST */}
          <div className="space-y-6">
            {posts.map(post => {
              const allowed = canManagePost(post.authorId);
              const isLiked = post.likedBy?.includes(user.id);
              const isEditing = editingPostId === post.id;

              return (
                <div key={post.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                  
                  {/* POST HEADER */}
                  <div className="p-4 flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <img src={post.authorAvatar} className="w-10 h-10 rounded-full bg-slate-200 object-cover" />
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1">{post.authorName}</h4>
                        <p className="text-xs text-slate-400">{new Date(post.timestamp).toLocaleString()}</p>
                      </div>
                    </div>

                    {allowed && !isEditing && (
                      <div className="flex gap-1">
                        <button onClick={() => startEditing(post)} className="text-slate-400 hover:text-indigo-600 p-2 rounded-lg hover:bg-indigo-50 transition-colors" title="Editar">
                          <Edit className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDeletePostClick(post.id)} className="text-slate-400 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition-colors" title="Excluir">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* POST CONTENT */}
                  <div className="px-4 pb-3">
                      {isEditing ? (
                          <div className="space-y-3">
                              <textarea 
                                  value={editCaption}
                                  onChange={(e) => setEditCaption(e.target.value)}
                                  className="w-full border border-indigo-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                  rows={3}
                              />
                              <div className="flex justify-end gap-2">
                                  <button onClick={cancelEdit} className="px-3 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-lg">Cancelar</button>
                                  <button onClick={() => saveEdit(post)} className="px-3 py-1.5 text-xs font-bold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Salvar</button>
                              </div>
                          </div>
                      ) : (
                          <p className="text-slate-700 whitespace-pre-wrap">{post.caption}</p>
                      )}
                  </div>

                  {post.imageUrl && (
                    <div className="relative group cursor-pointer" onClick={() => setViewingImage(post.imageUrl!)}>
                      <img src={post.imageUrl} className="w-full h-auto max-h-96 object-cover bg-slate-50" />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <div className="bg-black/50 text-white p-2 rounded-full">
                          <ZoomIn className="h-6 w-6" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ACTIONS BAR */}
                  <div className="px-4 py-3 border-t border-slate-50 flex gap-6">
                    <button 
                        onClick={() => toggleLike(post)}
                        className={`flex items-center gap-2 text-sm font-bold transition-colors ${isLiked ? 'text-red-500' : 'text-slate-500 hover:text-red-500'}`}
                    >
                        <Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
                        {post.likes || 0}
                    </button>
                    <button className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-indigo-600 transition-colors">
                        <MessageCircle className="h-5 w-5" />
                        {post.comments?.length || 0}
                    </button>
                  </div>

                  {/* COMMENTS SECTION */}
                  <div className="bg-slate-50 p-4 border-t border-slate-100">
                      
                      {/* Add Comment */}
                      <div className="flex gap-3 items-center mb-4">
                          <img src={user.avatar} className="w-8 h-8 rounded-full object-cover shrink-0" />
                          <div className="flex-1 relative">
                              <input 
                                  type="text" 
                                  value={commentText[post.id] || ''}
                                  onChange={(e) => setCommentText({...commentText, [post.id]: e.target.value})}
                                  placeholder="Escreva um comentário..."
                                  className="w-full pl-4 pr-10 py-2.5 rounded-full border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                  onKeyDown={(e) => {
                                      if (e.key === 'Enter' && !e.shiftKey) {
                                          e.preventDefault();
                                          submitComment(post.id);
                                      }
                                  }}
                              />
                              <button 
                                  onClick={() => submitComment(post.id)}
                                  disabled={!commentText[post.id]?.trim()}
                                  className="absolute right-1 top-1/2 -translate-y-1/2 p-1.5 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:bg-slate-300 transition-all"
                              >
                                  <Send className="h-3 w-3" />
                              </button>
                          </div>
                      </div>

                      {/* List Comments */}
                      {post.comments && post.comments.length > 0 && (
                          <div className="space-y-4">
                              {post.comments.map(comment => {
                                  const canEditComment = canManageComment(comment.authorId);
                                  const isEditingComment = editingCommentId === comment.id;

                                  return (
                                    <div key={comment.id} className="flex gap-3 group">
                                        <img src={comment.authorAvatar} className="w-8 h-8 rounded-full object-cover shrink-0" />
                                        <div className="flex-1">
                                            <div className="bg-white p-3 rounded-lg rounded-tl-none border border-slate-200 shadow-sm relative">
                                                <div className="flex justify-between items-baseline mb-1">
                                                    <span className="font-bold text-xs text-slate-900">{comment.authorName}</span>
                                                    <span className="text-[10px] text-slate-400">{new Date(comment.timestamp).toLocaleDateString()}</span>
                                                </div>
                                                
                                                {isEditingComment ? (
                                                    <div className="mt-1">
                                                        <input 
                                                            type="text" 
                                                            value={editingCommentContent}
                                                            onChange={(e) => setEditingCommentContent(e.target.value)}
                                                            className="w-full border border-indigo-300 rounded px-2 py-1 text-sm outline-none"
                                                            autoFocus
                                                            onKeyDown={(e) => {
                                                                if(e.key === 'Enter') saveCommentEdit(post.id, comment.id);
                                                                if(e.key === 'Escape') setEditingCommentId(null);
                                                            }}
                                                        />
                                                        <div className="flex justify-end gap-2 mt-2">
                                                            <button onClick={() => setEditingCommentId(null)} className="text-[10px] font-bold text-slate-500">Cancelar</button>
                                                            <button onClick={() => saveCommentEdit(post.id, comment.id)} className="text-[10px] font-bold text-indigo-600">Salvar</button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <p className="text-sm text-slate-700">{comment.content}</p>
                                                )}
                                                
                                                {/* Edit/Delete Actions */}
                                                {canEditComment && !isEditingComment && (
                                                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button 
                                                            onClick={() => startEditingComment(comment)}
                                                            className="p-1 text-slate-400 hover:text-indigo-600 rounded"
                                                            title="Editar Comentário"
                                                        >
                                                            <Edit className="h-3 w-3" />
                                                        </button>
                                                        <button 
                                                            onClick={() => handleDeleteCommentClick(post.id, comment.id)}
                                                            className="p-1 text-slate-400 hover:text-red-500 rounded"
                                                            title="Excluir Comentário"
                                                        >
                                                            <Trash2 className="h-3 w-3" />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                  );
                              })}
                          </div>
                      )}
                  </div>

                </div>
              );
            })}
          </div>
        </>
      )}

      {/* POLLS TAB */}
      {activeTab === 'polls' && (
        <>
            {canCreatePoll ? (
                <button 
                    onClick={() => setIsPollModalOpen(true)}
                    className="w-full py-4 border-2 border-dashed border-indigo-200 rounded-2xl text-indigo-600 font-bold hover:bg-indigo-50 hover:border-indigo-300 transition-all flex items-center justify-center gap-2 animate-in fade-in"
                >
                    <Plus className="h-5 w-5" /> Criar Nova Enquete
                </button>
            ) : (
                <div className="p-4 bg-indigo-50 text-indigo-800 text-center rounded-xl text-sm font-medium border border-indigo-100">
                    Apenas administradores podem criar enquetes. Participe votando abaixo!
                </div>
            )}

            <div className="space-y-6">
                {polls.map(poll => {
                    const totalVotes = poll.options.reduce((acc, curr) => acc + curr.votes, 0);
                    const hasVoted = poll.votedUserIds.includes(user.id);

                    return (
                        <div key={poll.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <img src={poll.authorAvatar} className="w-8 h-8 rounded-full bg-slate-200 object-cover" />
                                    <div>
                                        <h4 className="font-bold text-slate-900 text-sm">{poll.authorName}</h4>
                                        <p className="text-xs text-slate-400">{new Date(poll.timestamp).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                
                                {canManagePoll && (
                                    <div className="flex gap-1">
                                        <button onClick={handleEditPollClick} className="text-slate-400 hover:text-indigo-600 p-2 rounded-lg hover:bg-indigo-50 transition-colors" title="Editar"><Edit className="h-4 w-4" /></button>
                                        <button onClick={() => handleDeletePollClick(poll.id)} className="text-slate-400 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition-colors" title="Excluir"><Trash2 className="h-4 w-4" /></button>
                                    </div>
                                )}
                            </div>

                            <h3 className="text-xl font-bold text-slate-800 mb-6">{poll.title}</h3>

                            <div className="space-y-3">
                                {poll.options.map(opt => {
                                    const percent = totalVotes === 0 ? 0 : Math.round((opt.votes / totalVotes) * 100);
                                    return (
                                        <div key={opt.id} className="relative">
                                            {hasVoted ? (
                                                <div className="relative h-12 bg-slate-50 rounded-lg overflow-hidden border border-slate-200">
                                                    <div className="absolute top-0 left-0 h-full bg-indigo-100 transition-all duration-500" style={{ width: `${percent}%` }}></div>
                                                    <div className="absolute inset-0 flex items-center justify-between px-4">
                                                        <span className="font-bold text-slate-700 z-10">{opt.text}</span>
                                                        <span className="text-sm font-bold text-indigo-700 z-10">{percent}% ({opt.votes})</span>
                                                    </div>
                                                </div>
                                            ) : (
                                                <button onClick={() => handleVote(poll.id, opt.id)} className="w-full py-3 px-4 border border-slate-200 rounded-lg text-left font-bold text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 transition-all">{opt.text}</button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="mt-4 text-xs text-slate-400 font-bold uppercase tracking-wide">
                                Total de Votos: {totalVotes}
                            </div>
                        </div>
                    );
                })}
            </div>
        </>
      )}

      {/* MODAL CRIAR ENQUETE */}
      {isPollModalOpen && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
             <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-slate-800">Nova Enquete</h3>
                    <button onClick={() => setIsPollModalOpen(false)}><X className="h-5 w-5 text-slate-400 hover:text-slate-600" /></button>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Pergunta</label>
                        <input type="text" value={pollTitle} onChange={e => setPollTitle(e.target.value)} className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Ex: Qual o melhor horário?" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Opções</label>
                        <div className="space-y-2">
                            {pollOptions.map((opt, idx) => (
                                <input key={idx} type="text" value={opt} onChange={e => { const newOpts = [...pollOptions]; newOpts[idx] = e.target.value; setPollOptions(newOpts); }} className="w-full border border-slate-300 rounded-lg p-2 text-sm outline-none focus:border-indigo-500" placeholder={`Opção ${idx + 1}`} />
                            ))}
                        </div>
                        <button onClick={() => setPollOptions([...pollOptions, ''])} className="mt-2 text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"><Plus className="h-3 w-3" /> Adicionar Opção</button>
                    </div>
                </div>
                <div className="p-6 border-t border-slate-100 flex justify-end">
                    <button onClick={submitPoll} className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700">Criar Enquete</button>
                </div>
             </div>
          </div>
      )}

      {/* --- IMAGE VIEW MODAL --- */}
      {viewingImage && (
        <div className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setViewingImage(null)}>
          <button className="absolute top-4 right-4 bg-white/10 text-white p-2 rounded-full hover:bg-white/20 transition-colors" onClick={() => setViewingImage(null)}>
            <X className="h-6 w-6" />
          </button>
          <img src={viewingImage} className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
};

export default Feed;