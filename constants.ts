
import { Chapter, User, UserRole, Post, Poll } from './types';

// --- SUPER ADMIN (FIXED & PROTECTED) ---
export const SUPER_ADMIN_USER: User = {
  id: 'super-admin-001',
  name: 'Admin',
  surname: 'System',
  email: 'admin@admin.com',
  recoveryEmail: 'louisnoderson023@gmail.com',
  avatar: 'https://ui-avatars.com/api/?name=Super+Admin&background=000&color=fff',
  role: UserRole.SUPER_ADMIN,
  streakDays: 999,
  lessonsCompleted: 999,
  totalMinutes: 99999,
  permissions: {
    canCreateContent: true,
    canEditContent: true,
    canDeleteContent: true,
    canViewReports: true,
    canManageUsers: true
  }
};

export const TEMPLATE_USER: User = {
  id: 'u1',
  name: 'Novo Usuário',
  email: 'user@lango.plus',
  avatar: 'https://ui-avatars.com/api/?name=User&background=random',
  role: UserRole.STUDENT,
  streakDays: 0,
  lessonsCompleted: 0,
  totalMinutes: 0,
  birthDate: '1990-01-01',
  nativeLanguage: undefined, 
  targetLanguage: undefined
};

// Initial MOCK Users
export const INITIAL_USERS: User[] = [
  SUPER_ADMIN_USER,
  {
    id: 'u2', 
    name: 'Maria', 
    surname: 'Souza', 
    email: 'maria@example.com', 
    role: UserRole.STUDENT, 
    avatar: 'https://ui-avatars.com/api/?name=Maria', 
    streakDays: 3, 
    lessonsCompleted: 5, 
    totalMinutes: 45,
    gender: 'F', 
    birthDate: '1998-02-10'
  }
];

export const CHAPTERS: Chapter[] = [
  {
    id: 'c1',
    title: 'Capítulo 1: Fundamentos / Fondasyon',
    description: 'Aprenda os cumprimentos básicos, alfabeto e pronomes.',
    level: 'Iniciante',
    videoId: 'dQw4w9WgXcQ',
    quizzes: [],
    lessons: [
      {
        id: 'l1',
        title: 'Cumprimentos / Salitasyon',
        description: 'Como dizer olá, bom dia e boa noite.',
        youtubeId: 'dQw4w9WgXcQ', 
        content: 'No Haiti, cumprimentar é essencial. "Bonjou" é usado pela manhã, e "Bonswa" à tarde.',
        vocabulary: [
          { term: 'Bonjou', translation: 'Bom dia', pronunciation: 'Bon-ju' },
          { term: 'Bonswa', translation: 'Boa tarde/noite', pronunciation: 'Bon-suá' },
          { term: 'Sak pase?', translation: 'O que está acontecendo? (Informal)', pronunciation: 'Sak-pa-sê' }
        ],
        isCompleted: true
      },
      {
        id: 'l2',
        title: 'Pronomes Pessoais / Pwonon Pèsonèl',
        description: 'Eu, tu, ele, nós...',
        youtubeId: 'dQw4w9WgXcQ',
        content: 'Os pronomes em Crioulo Haitiano são invariáveis e muito simples.',
        vocabulary: [
          { term: 'Mwen', translation: 'Eu', pronunciation: 'Muen' },
          { term: 'Ou', translation: 'Você', pronunciation: 'U' },
          { term: 'Li', translation: 'Ele/Ela', pronunciation: 'Li' }
        ],
        isCompleted: true
      }
    ]
  },
  {
    id: 'c2',
    title: 'Capítulo 2: No Mercado / Nan Mache',
    description: 'Comprando frutas, negociando preços e números.',
    level: 'Intermediário',
    videoId: undefined,
    quizzes: [],
    lessons: [
      {
        id: 'l3',
        title: 'Frutas e Legumes',
        description: 'Vocabulário essencial de comida.',
        youtubeId: 'dQw4w9WgXcQ',
        content: 'Vamos aprender a pedir mangas, bananas e arroz.',
        vocabulary: [
          { term: 'Mango', translation: 'Manga', pronunciation: 'Man-gô' },
          { term: 'Diri', translation: 'Arroz', pronunciation: 'Di-ri' },
          { term: 'Pwa', translation: 'Feijão', pronunciation: 'Pua' }
        ],
        isCompleted: false
      },
      {
        id: 'l4',
        title: 'Números e Dinheiro',
        description: 'Como contar e pagar.',
        youtubeId: 'dQw4w9WgXcQ',
        content: 'Aprenda a moeda Haitiana (Gourde) e números básicos.',
        vocabulary: [
          { term: 'Goud', translation: 'Gourde (Moeda)', pronunciation: 'Gud' },
          { term: 'Konbyen?', translation: 'Quanto custa?', pronunciation: 'Kon-bien' }
        ],
        isCompleted: false
      }
    ]
  },
  {
    id: 'c3',
    title: 'Capítulo 3: Vida Social / Lavi Sosyal',
    description: 'Família, amigos e festas.',
    level: 'Avançado',
    videoId: undefined,
    quizzes: [],
    lessons: [
      {
        id: 'l5',
        title: 'Membros da Família',
        description: 'Pai, mãe, irmãos.',
        youtubeId: 'dQw4w9WgXcQ',
        content: 'Vocabulário sobre parentescos.',
        vocabulary: [
          { term: 'Manman', translation: 'Mãe', pronunciation: 'Man-man' },
          { term: 'Papa', translation: 'Pai', pronunciation: 'Pa-pa' }
        ],
        isCompleted: false
      }
    ]
  }
];

export const INITIAL_POSTS: Post[] = [
  {
    id: 'p1',
    authorId: 'u2',
    authorName: 'Maria Souza',
    authorAvatar: 'https://ui-avatars.com/api/?name=Maria',
    caption: 'Acabei de completar o Capítulo 1! Estou amando aprender Crioulo. Bonjou tout moun! 🇭🇹',
    imageUrl: 'https://picsum.photos/id/1015/600/400',
    timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
    likes: 5,
    likedBy: [],
    comments: []
  }
];

export const INITIAL_POLLS: Poll[] = [
  {
    id: 'poll1',
    authorId: 'super-admin-001',
    authorName: 'Admin',
    authorAvatar: 'https://ui-avatars.com/api/?name=Admin',
    title: 'Qual tema vocês querem na próxima aula?',
    options: [
      { id: 'opt1', text: 'Culinária Haitiana', votes: 12 },
      { id: 'opt2', text: 'Música e Cultura', votes: 8 },
      { id: 'opt3', text: 'Gramática Avançada', votes: 5 }
    ],
    votedUserIds: ['u2'],
    timestamp: new Date(Date.now() - 86400000).toISOString() // 1 day ago
  }
];