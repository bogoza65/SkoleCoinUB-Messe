import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Trade Fair Demo Store - Simplified, resettable demo state for trade fairs
// Separate from main demoStore to avoid interference

export interface TradeFairStudent {
  id: string;
  name: string;
  avatar: string;
  balance: number;
  totalEarned: number;
}

export interface TradeFairTransaction {
  id: string;
  studentId: string;
  amount: number;
  category: string;
  description: string;
  createdAt: string;
  awardedBy: string;
}

export interface TradeFairReward {
  id: string;
  name: string;
  description: string;
  cost: number;
  emoji: string;
}

export interface TradeFairRedemption {
  id: string;
  studentId: string;
  rewardId: string;
  rewardName: string;
  cost: number;
  status: 'active' | 'used';
  createdAt: string;
}

export interface TradeFairAssignment {
  id: string;
  title: string;
  subject: string;
  description: string;
  dueDate: string;
  createdAt: string;
}

// Coin categories
export const DEMO_CATEGORIES = [
  { id: 'homework', name: 'Lekser', emoji: '📚', description: 'Godt arbeid med lekser' },
  { id: 'behavior', name: 'Oppførsel', emoji: '⭐', description: 'Fin oppførsel i timen' },
  { id: 'participation', name: 'Deltakelse', emoji: '🙋', description: 'Aktiv deltakelse' },
  { id: 'helping', name: 'Hjelpsomhet', emoji: '🤝', description: 'Hjelpsom mot andre' },
  { id: 'achievement', name: 'Prestasjon', emoji: '🏆', description: 'Flott prestasjon' },
];

// Initial students
const initialStudents: TradeFairStudent[] = [
  { id: 'tf-student-1', name: 'Emma Hansen', avatar: '👧', balance: 85, totalEarned: 85 },
  { id: 'tf-student-2', name: 'Oliver Berg', avatar: '👦', balance: 120, totalEarned: 120 },
  { id: 'tf-student-3', name: 'Nora Olsen', avatar: '👧', balance: 45, totalEarned: 45 },
  { id: 'tf-student-4', name: 'William Larsen', avatar: '👦', balance: 200, totalEarned: 200 },
  { id: 'tf-student-5', name: 'Sofie Andersen', avatar: '👧', balance: 65, totalEarned: 65 },
];

// Initial transactions for student 1 (the demo student)
const initialTransactions: TradeFairTransaction[] = [
  {
    id: 'tf-tx-1',
    studentId: 'tf-student-1',
    amount: 10,
    category: 'homework',
    description: 'Flott innsats med matteleksen',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    awardedBy: 'Lærer Kari',
  },
  {
    id: 'tf-tx-2',
    studentId: 'tf-student-1',
    amount: 10,
    category: 'behavior',
    description: 'Fin oppførsel i timen',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    awardedBy: 'Lærer Kari',
  },
  {
    id: 'tf-tx-3',
    studentId: 'tf-student-1',
    amount: 10,
    category: 'helping',
    description: 'Hjelpsom mot en medelev',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    awardedBy: 'Lærer Kari',
  },
];

// Initial rewards
const initialRewards: TradeFairReward[] = [
  { id: 'tf-reward-1', name: 'Ekstra friminutt', description: '15 minutter ekstra pause', cost: 50, emoji: '⏰' },
  { id: 'tf-reward-2', name: 'Velg musikk', description: 'Velg bakgrunnsmusikk i en time', cost: 30, emoji: '🎵' },
  { id: 'tf-reward-3', name: 'Sitte hvor du vil', description: 'Velg plass i klasserommet', cost: 25, emoji: '💺' },
  { id: 'tf-reward-4', name: 'Leksefri dag', description: 'Én dag uten lekser!', cost: 100, emoji: '🎉' },
  { id: 'tf-reward-5', name: 'Spill i timen', description: '15 minutter med brettspill', cost: 40, emoji: '🎲' },
];

// Initial assignments
const initialAssignments: TradeFairAssignment[] = [
  {
    id: 'tf-assign-1',
    title: 'Kapittel 5 - Brøk',
    subject: 'Matematikk',
    description: 'Les side 45-52 og gjør oppgave 1-10',
    dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2).toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: 'tf-assign-2',
    title: 'Bokrapport',
    subject: 'Norsk',
    description: 'Skriv en bokrapport på minst 200 ord',
    dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5).toISOString(),
    createdAt: new Date().toISOString(),
  },
];

// Initial redemptions
const initialRedemptions: TradeFairRedemption[] = [];

export interface PendingCoinNotification {
  amount: number;
  studentName: string;
}

interface TradeFairDemoStore {
  // State
  students: TradeFairStudent[];
  transactions: TradeFairTransaction[];
  rewards: TradeFairReward[];
  redemptions: TradeFairRedemption[];
  assignments: TradeFairAssignment[];
  selectedStudentId: string | null;
  
  // Pending coin notification for student view
  pendingCoinNotification: PendingCoinNotification | null;
  clearPendingCoinNotification: () => void;
  
  // Current demo role
  demoRole: 'select' | 'teacher' | 'student';
  setDemoRole: (role: 'select' | 'teacher' | 'student') => void;
  
  // Actions
  awardCoins: (studentId: string, category: string, description: string) => void;
  redeemReward: (rewardId: string) => boolean;
  addAssignment: (assignment: Omit<TradeFairAssignment, 'id' | 'createdAt'>) => void;
  deleteAssignment: (id: string) => void;
  setSelectedStudent: (id: string | null) => void;
  
  // Reset
  resetDemo: () => void;
  
  // Getters for student view (uses first student as "logged in" student)
  getStudentBalance: () => number;
  getStudentTransactions: () => TradeFairTransaction[];
  getStudentRedemptions: () => TradeFairRedemption[];
}

const generateId = () => `tf-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

// The demo student is the first student
const DEMO_STUDENT_ID = 'tf-student-1';

export const useTradeFairDemoStore = create<TradeFairDemoStore>()(persist((set, get) => ({
  // Initial state
  students: initialStudents.map(s => ({ ...s })),
  transactions: initialTransactions.map(t => ({ ...t })),
  rewards: initialRewards.map(r => ({ ...r })),
  redemptions: initialRedemptions.map(r => ({ ...r })),
  assignments: initialAssignments.map(a => ({ ...a })),
  selectedStudentId: null,
  demoRole: 'select',
  pendingCoinNotification: null,
  
  setDemoRole: (role) => set({ demoRole: role }),
  
  clearPendingCoinNotification: () => set({ pendingCoinNotification: null }),
  
  awardCoins: (studentId, category, description) => {
    const student = get().students.find(s => s.id === studentId);
    if (!student) return;
    
    const categoryData = DEMO_CATEGORIES.find(c => c.id === category);
    const amount = 10; // Fixed 10 coins for trade fair demo
    
    // Update student balance and set pending notification if it's the demo student
    set(state => ({
      students: state.students.map(s =>
        s.id === studentId
          ? { ...s, balance: s.balance + amount, totalEarned: s.totalEarned + amount }
          : s
      ),
      transactions: [
        {
          id: generateId(),
          studentId,
          amount,
          category,
          description: description || categoryData?.description || 'Godt arbeid!',
          createdAt: new Date().toISOString(),
          awardedBy: 'Lærer Kari',
        },
        ...state.transactions,
      ],
      // Set pending notification if coins were given to the demo student
      pendingCoinNotification: studentId === DEMO_STUDENT_ID 
        ? { amount, studentName: student.name }
        : state.pendingCoinNotification,
    }));
  },
  
  redeemReward: (rewardId) => {
    const state = get();
    const reward = state.rewards.find(r => r.id === rewardId);
    const student = state.students.find(s => s.id === DEMO_STUDENT_ID);
    
    if (!reward || !student || student.balance < reward.cost) {
      return false;
    }
    
    set(state => ({
      students: state.students.map(s =>
        s.id === DEMO_STUDENT_ID
          ? { ...s, balance: s.balance - reward.cost }
          : s
      ),
      redemptions: [
        {
          id: generateId(),
          studentId: DEMO_STUDENT_ID,
          rewardId: reward.id,
          rewardName: reward.name,
          cost: reward.cost,
          status: 'active',
          createdAt: new Date().toISOString(),
        },
        ...state.redemptions,
      ],
    }));
    
    return true;
  },
  
  addAssignment: (assignment) => {
    set(state => ({
      assignments: [
        {
          id: generateId(),
          ...assignment,
          createdAt: new Date().toISOString(),
        },
        ...state.assignments,
      ],
    }));
  },
  
  deleteAssignment: (id) => {
    set(state => ({
      assignments: state.assignments.filter(a => a.id !== id),
    }));
  },
  
  setSelectedStudent: (id) => set({ selectedStudentId: id }),
  
  resetDemo: () => set({
    students: initialStudents.map(s => ({ ...s })),
    transactions: initialTransactions.map(t => ({ ...t })),
    rewards: initialRewards.map(r => ({ ...r })),
    redemptions: initialRedemptions.map(r => ({ ...r })),
    assignments: initialAssignments.map(a => ({ ...a })),
    selectedStudentId: null,
    demoRole: 'select',
    pendingCoinNotification: null,
  }),
  
  getStudentBalance: () => {
    const student = get().students.find(s => s.id === DEMO_STUDENT_ID);
    return student?.balance || 0;
  },
  
  getStudentTransactions: () => {
    return get().transactions.filter(t => t.studentId === DEMO_STUDENT_ID);
  },
  
  getStudentRedemptions: () => {
    return get().redemptions.filter(r => r.studentId === DEMO_STUDENT_ID);
  },
}), { name: 'trade-fair-demo' }));

export const DEMO_STUDENT_NAME = 'Emma Hansen';
