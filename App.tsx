import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Learn from './pages/Learn';
import LessonPlayer from './pages/LessonPlayer';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import CompleteProfile from './pages/CompleteProfile';
import Feed from './pages/Feed';
import { User, UserRole, Chapter, LogEntry, Post, Poll, Comment } from './types';
import { CHAPTERS, INITIAL_USERS, SUPER_ADMIN_USER, INITIAL_POSTS, INITIAL_POLLS } from './constants';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // GLOBAL STATE
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [chapters, setChapters] = useState<Chapter[]>(CHAPTERS);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  
  // FEED & POLLS STATE
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [polls, setPolls] = useState<Poll[]>(INITIAL_POLLS);

  // --- LOGGING ---
  const addLog = (action: string, details: string, severity: 'INFO' | 'WARNING' | 'CRITICAL' = 'INFO', targetUser?: string) => {
    const newLog: LogEntry = {
        id: Date.now().toString(),
        timestamp: new Date().toLocaleString(),
        action,
        details,
        user: currentUser?.name || 'Sistema',
        userEmail: currentUser?.email || 'system',
        targetUser,
        severity
    };
    setLogs(prev => [newLog, ...prev]);
  };

  const handleLogin = (user: User) => {
    if (user.role === UserRole.SUPER_ADMIN) {
        setCurrentUser(SUPER_ADMIN_USER);
    } else {
        const existingUser = users.find(u => u.email === user.email);
        if (existingUser) {
            setCurrentUser(existingUser);
        } else {
            setCurrentUser(user);
            setUsers(prev => [...prev, user]);
        }
    }
    addLog('LOGIN', `Login realizado por ${user.email}`, 'INFO');
  };

  const handleLogout = () => {
    if (currentUser) {
        addLog('LOGOUT', `Logout realizado por ${currentUser.email}`, 'INFO');
    }
    setCurrentUser(null);
  };

  const handleUpdateUser = (updates: Partial<User>) => {
    if (currentUser) {
      const updatedUser = { ...currentUser, ...updates };
      setCurrentUser(updatedUser);
      setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
    }
  };

  const updateChapters = (newChapters: Chapter[]) => {
    setChapters(newChapters);
    addLog('CONTENT_UPDATE', 'Lista de capítulos atualizada', 'INFO');
  };

  // --- FEED & POLLS HANDLERS ---
  
  const handleCreatePost = (newPost: Omit<Post, 'id' | 'timestamp' | 'likes' | 'likedBy' | 'comments'>) => {
      const postId = `p${Date.now()}`;
      const post: Post = {
          ...newPost,
          id: postId,
          timestamp: new Date().toISOString(),
          likes: 0,
          likedBy: [],
          comments: []
      };
      setPosts(prev => [post, ...prev]); // Newest first

      return {
          status: "ok",
          mensagem: "Post criado com sucesso",
          postId: postId
      };
  };

  const handleUpdatePost = (updatedPost: Post) => {
      setPosts(prev => prev.map(p => p.id === updatedPost.id ? updatedPost : p));
      addLog('POST_UPDATE', `Post ${updatedPost.id} editado`, 'INFO');
  };

  const handleDeletePost = (postId: string) => {
      setPosts(prev => prev.filter(p => p.id !== postId));
      addLog('POST_DELETE', `Post ${postId} excluído`, 'WARNING');
  };

  // --- COMMENT HANDLERS (New) ---
  
  const handleAddComment = (postId: string, content: string, user: User) => {
      const newComment: Comment = {
          id: `c-${Date.now()}`,
          authorId: user.id,
          authorName: user.name + (user.surname ? ` ${user.surname}` : ''),
          authorAvatar: user.avatar,
          content: content,
          timestamp: new Date().toISOString()
      };

      setPosts(prev => prev.map(post => {
          if (post.id === postId) {
              return { ...post, comments: [newComment, ...(post.comments || [])] };
          }
          return post;
      }));
  };

  const handleDeleteComment = (postId: string, commentId: string) => {
      setPosts(prev => prev.map(post => {
          if (post.id === postId) {
              return { ...post, comments: (post.comments || []).filter(c => c.id !== commentId) };
          }
          return post;
      }));
      addLog('COMMENT_DELETE', `Comentário excluído no post ${postId}`, 'INFO');
  };

  const handleEditComment = (postId: string, commentId: string, newContent: string) => {
      setPosts(prev => prev.map(post => {
          if (post.id === postId) {
              return { 
                  ...post, 
                  comments: (post.comments || []).map(c => c.id === commentId ? { ...c, content: newContent } : c)
              };
          }
          return post;
      }));
      addLog('COMMENT_EDIT', `Comentário editado no post ${postId}`, 'INFO');
  };

  const handleCreatePoll = (newPoll: Omit<Poll, 'id' | 'timestamp' | 'votedUserIds' | 'options'> & { options: string[] }) => {
      const pollId = `poll${Date.now()}`;
      const poll: Poll = {
          id: pollId,
          authorId: newPoll.authorId,
          authorName: newPoll.authorName,
          authorAvatar: newPoll.authorAvatar,
          title: newPoll.title,
          options: newPoll.options.map((opt, idx) => ({
              id: `opt${idx}-${Date.now()}`,
              text: opt,
              votes: 0
          })),
          votedUserIds: [],
          timestamp: new Date().toISOString()
      };
      setPolls(prev => [poll, ...prev]);
      
      return { status: "ok", mensagem: "Enquete criada com sucesso", pollId };
  };

  const handleUpdatePoll = (updatedPoll: Poll) => {
      setPolls(prev => prev.map(p => p.id === updatedPoll.id ? updatedPoll : p));
      addLog('POLL_UPDATE', `Enquete ${updatedPoll.id} editada`, 'INFO');
  };

  const handleDeletePoll = (pollId: string) => {
      setPolls(prev => prev.filter(p => p.id !== pollId));
      addLog('POLL_DELETE', `Enquete ${pollId} excluída`, 'WARNING');
  };

  const handleVotePoll = (pollId: string, optionId: string, userId: string) => {
      const poll = polls.find(p => p.id === pollId);
      
      if (!poll) return { status: "erro", mensagem: "Enquete não encontrada" };

      if (poll.votedUserIds.includes(userId)) {
          return {
              status: "erro",
              mensagem: "Você já votou nesta enquete"
          };
      }

      // Update State
      let updatedResults: Record<string, number> = {};
      
      setPolls(prev => prev.map(p => {
          if (p.id === pollId) {
              const updatedOptions = p.options.map(opt => {
                  if (opt.id === optionId) {
                      return { ...opt, votes: opt.votes + 1 };
                  }
                  return opt;
              });
              
              // Prepare result object for return
              updatedOptions.forEach(opt => {
                  updatedResults[opt.text] = opt.votes;
              });

              return {
                  ...p,
                  options: updatedOptions,
                  votedUserIds: [...p.votedUserIds, userId]
              };
          }
          return p;
      }));

      return {
          status: "ok",
          mensagem: "Voto registrado",
          resultado: updatedResults
      };
  };

  // --- ADMIN MANAGEMENT FUNCTIONS ---
  const handleUpdateUserList = (updatedUser: User) => {
    if (updatedUser.role === UserRole.SUPER_ADMIN && currentUser?.id !== SUPER_ADMIN_USER.id) {
       addLog('SECURITY_ALERT', `Tentativa não autorizada de modificar Super Admin`, 'CRITICAL');
       alert("Erro: O Super Admin não pode ser modificado.");
       return;
    }
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    addLog('USER_UPDATE', `Usuário ${updatedUser.email} atualizado`, 'WARNING', updatedUser.email);
  };

  const handleDeleteUser = (userId: string) => {
    const userToDelete = users.find(u => u.id === userId);
    if (!userToDelete) return;

    if (userToDelete.role === UserRole.SUPER_ADMIN) {
       addLog('SECURITY_ALERT', `Tentativa de excluir Super Admin`, 'CRITICAL');
       alert("Erro: O Super Admin não pode ser excluído.");
       return;
    }
    setUsers(prev => prev.filter(u => u.id !== userId));
    addLog('USER_DELETE', `Usuário ${userToDelete.email} excluído`, 'CRITICAL');
  };

  const isProfileComplete = (user: User) => {
    if (user.role === UserRole.SUPER_ADMIN || user.role === UserRole.ADMIN) return true;
    return user.surname && user.gender && user.birthDate;
  };

  const isAdmin = (user: User) => user.role === UserRole.ADMIN || user.role === UserRole.SUPER_ADMIN;

  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        
        <Route 
          path="/complete-profile" 
          element={
            currentUser ? (
               isAdmin(currentUser) ? <Navigate to="/admin" replace /> : (
                  <CompleteProfile user={currentUser} onUpdateUser={handleUpdateUser} />
               )
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />

        <Route 
          path="/onboarding" 
          element={
            currentUser ? (
               isAdmin(currentUser) ? <Navigate to="/admin" replace /> : (
                 isProfileComplete(currentUser) ? (
                   <Onboarding onUpdateUser={handleUpdateUser} />
                 ) : (
                   <Navigate to="/complete-profile" replace />
                 )
               )
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
        
        {/* --- STUDENT ROUTES --- */}
        <Route 
          path="/" 
          element={
            currentUser ? (
              isAdmin(currentUser) ? <Navigate to="/admin" replace /> : (
                isProfileComplete(currentUser) ? (
                   <Layout user={currentUser} onLogout={handleLogout}><Home /></Layout>
                ) : (
                   <Navigate to="/complete-profile" replace />
                )
              )
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
        
        <Route 
          path="/dashboard" 
          element={
            currentUser ? (
               isAdmin(currentUser) ? <Navigate to="/admin" replace /> : (
                  isProfileComplete(currentUser) ? (
                    <Layout user={currentUser} onLogout={handleLogout}><Dashboard user={currentUser} /></Layout>
                  ) : (
                    <Navigate to="/complete-profile" replace />
                  )
               )
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
        
        <Route 
          path="/learn" 
          element={
            currentUser ? (
               isAdmin(currentUser) ? <Navigate to="/admin" replace /> : (
                   isProfileComplete(currentUser) ? (
                     <Layout user={currentUser} onLogout={handleLogout}>
                       <Learn user={currentUser} chapters={chapters} />
                     </Layout>
                   ) : (
                     <Navigate to="/complete-profile" replace />
                   )
               )
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
        
        <Route 
          path="/lesson/:id" 
          element={
            currentUser ? (
               isAdmin(currentUser) ? <Navigate to="/admin" replace /> : (
                  isProfileComplete(currentUser) ? (
                    <Layout user={currentUser} onLogout={handleLogout}>
                       <LessonPlayer user={currentUser} chapters={chapters} />
                    </Layout>
                  ) : (
                    <Navigate to="/complete-profile" replace />
                  )
               )
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />

        <Route 
          path="/community" 
          element={
            currentUser ? (
               isAdmin(currentUser) ? <Navigate to="/admin" replace /> : (
                  isProfileComplete(currentUser) ? (
                    <Layout user={currentUser} onLogout={handleLogout}>
                       <Feed 
                          user={currentUser}
                          posts={posts}
                          polls={polls}
                          onCreatePost={handleCreatePost}
                          onUpdatePost={handleUpdatePost}
                          onDeletePost={handleDeletePost}
                          onCreatePoll={handleCreatePoll}
                          onDeletePoll={handleDeletePoll}
                          onVotePoll={handleVotePoll}
                          onAddComment={handleAddComment}
                          onDeleteComment={handleDeleteComment}
                          onEditComment={handleEditComment}
                       />
                    </Layout>
                  ) : (
                    <Navigate to="/complete-profile" replace />
                  )
               )
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />

        {/* --- ADMIN ROUTES --- */}
        <Route 
          path="/admin" 
          element={
            currentUser && isAdmin(currentUser) ? (
              <Layout user={currentUser} onLogout={handleLogout}>
                <AdminDashboard 
                    user={currentUser} 
                    chapters={chapters} 
                    onUpdateChapters={updateChapters}
                    logs={logs}
                    onAddLog={addLog}
                    users={users}
                    onUpdateUserList={handleUpdateUserList}
                    onDeleteUser={handleDeleteUser}
                    
                    // COMMUNITY PROPS
                    posts={posts}
                    onCreatePost={handleCreatePost}
                    onUpdatePost={handleUpdatePost}
                    onDeletePost={handleDeletePost}
                    polls={polls}
                    onCreatePoll={handleCreatePoll}
                    onUpdatePoll={handleUpdatePoll}
                    onDeletePoll={handleDeletePoll}
                    onDeleteComment={handleDeleteComment}
                    onAddComment={handleAddComment}
                />
              </Layout>
            ) : (
              <Navigate to="/" replace />
            )
          } 
        />

        <Route path="*" element={<Navigate to={currentUser && isAdmin(currentUser) ? "/admin" : "/"} replace />} />
      </Routes>
    </HashRouter>
  );
};

export default App;