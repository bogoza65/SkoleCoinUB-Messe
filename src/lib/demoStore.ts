// Centralized reactive demo data store
// This store persists demo data during a session for full feature parity

export interface DemoWallet {
  id: string;
  user_id: string;
  balance: number;
  total_earned: number;
  total_spent: number;
}

export interface DemoTransaction {
  id: string;
  wallet_id: string;
  amount: number;
  type: string;
  description: string;
  category: string | null;
  created_at: string;
  awarded_by: string | null;
  status: string;
  awarder_name?: string;
}

export interface DemoStudent {
  id: string;
  name: string;
  email: string;
  balance: number;
  totalEarned: number;
  classroomId?: string;
  classroomName?: string;
}

export interface DemoClassroom {
  id: string;
  name: string;
  classCode: string;
  teacherId: string | null;
  schoolId: string;
  createdAt: string;
  fridaEnabled: boolean;
}

export interface DemoReward {
  id: string;
  name: string;
  cost: number;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  stock: number | null;
  school_id: string;
}

export interface DemoRedemption {
  id: string;
  reward_id: string;
  student_id: string;
  status: 'pending' | 'approved' | 'rejected';
  notes: string | null;
  created_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
  used_at: string | null;
  used_by: string | null;
  reward?: {
    id: string;
    name: string;
    cost: number;
    description: string | null;
  };
  student?: {
    name: string;
    email: string;
  };
}

export interface DemoAssignment {
  id: string;
  classroom_id: string;
  title: string;
  description: string | null;
  subject: string;
  due_date: string;
  created_at: string;
  created_by: string;
}

export interface DemoCalendarEvent {
  id: string;
  school_id: string;
  classroom_id: string | null;
  title: string;
  description: string | null;
  event_type: string;
  start_time: string;
  end_time: string | null;
  location: string | null;
  created_at: string;
  created_by: string;
}

export interface DemoClassroomWallet {
  id: string;
  classroom_id: string;
  balance: number;
  total_earned: number;
  total_spent: number;
  created_at: string;
  updated_at: string;
}

export interface DemoClassroomRedemption {
  id: string;
  classroom_id: string;
  reward_id: string;
  redeemed_by: string;
  cost: number;
  status: string;
  created_at: string;
  used_at: string | null;
  reward?: {
    name: string;
    description: string | null;
    image_url: string | null;
  };
  redeemer?: {
    name: string;
  };
}

export interface DemoClassroomReward {
  id: string;
  classroom_id: string;
  name: string;
  description: string | null;
  cost: number;
  stock: number | null;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  created_by: string;
}

// Initial demo data
const initialWallet: DemoWallet = {
  id: 'demo-wallet-1',
  user_id: 'demo-student-1',
  balance: 150,
  total_earned: 320,
  total_spent: 170,
};

const initialTransactions: DemoTransaction[] = [
  {
    id: 'demo-tx-1',
    wallet_id: 'demo-wallet-1',
    amount: 50,
    type: 'earned',
    description: 'Flott innsats i matematikk',
    category: 'academic',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    awarded_by: 'demo-teacher-1',
    status: 'approved',
    awarder_name: 'Lars Lærer',
  },
  {
    id: 'demo-tx-2',
    wallet_id: 'demo-wallet-1',
    amount: 30,
    type: 'earned',
    description: 'Hjelpsom mot medstudenter',
    category: 'behavior',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    awarded_by: 'demo-teacher-1',
    status: 'approved',
    awarder_name: 'Lars Lærer',
  },
  {
    id: 'demo-tx-3',
    wallet_id: 'demo-wallet-1',
    amount: -50,
    type: 'spent',
    description: 'Innløsning: Ekstra friminutt',
    category: 'redemption',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    awarded_by: null,
    status: 'approved',
  },
];

const initialStudents: DemoStudent[] = [
  { id: 'demo-student-1', name: 'Emma Hansen', email: 'emma@demo.no', balance: 150, totalEarned: 320, classroomId: 'demo-class-1', classroomName: '10A' },
  { id: 'demo-student-2', name: 'Oliver Johansen', email: 'oliver@demo.no', balance: 85, totalEarned: 210, classroomId: 'demo-class-1', classroomName: '10A' },
  { id: 'demo-student-3', name: 'Nora Andersen', email: 'nora@demo.no', balance: 200, totalEarned: 450, classroomId: 'demo-class-2', classroomName: '10B' },
  { id: 'demo-student-4', name: 'William Larsen', email: 'william@demo.no', balance: 45, totalEarned: 120, classroomId: 'demo-class-2', classroomName: '10B' },
  { id: 'demo-student-5', name: 'Sofie Berg', email: 'sofie@demo.no', balance: 175, totalEarned: 380, classroomId: 'demo-class-1', classroomName: '10A' },
];

const initialClassrooms: DemoClassroom[] = [
  { id: 'demo-class-1', name: '10A', classCode: 'ABC123', teacherId: 'demo-teacher-1', schoolId: 'demo-school', createdAt: new Date().toISOString(), fridaEnabled: true },
  { id: 'demo-class-2', name: '10B', classCode: 'DEF456', teacherId: 'demo-teacher-1', schoolId: 'demo-school', createdAt: new Date().toISOString(), fridaEnabled: true },
];

const initialRewards: DemoReward[] = [
  { id: 'demo-reward-1', name: 'Ekstra friminutt', cost: 50, description: '15 minutter ekstra pause', image_url: null, is_active: true, stock: null, school_id: 'demo-school' },
  { id: 'demo-reward-2', name: 'Leksefri dag', cost: 100, description: 'En dag uten lekser', image_url: null, is_active: true, stock: 5, school_id: 'demo-school' },
  { id: 'demo-reward-3', name: 'Velg musikk i timen', cost: 30, description: 'Velg bakgrunnsmusikk i en time', image_url: null, is_active: true, stock: null, school_id: 'demo-school' },
  { id: 'demo-reward-4', name: 'Sitte hvor du vil', cost: 25, description: 'Velg plass i klasserommet for en dag', image_url: null, is_active: true, stock: null, school_id: 'demo-school' },
];

const initialClassroomWallets: DemoClassroomWallet[] = [
  { id: 'demo-cw-1', classroom_id: 'demo-class-1', balance: 250, total_earned: 500, total_spent: 250, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'demo-cw-2', classroom_id: 'demo-class-2', balance: 100, total_earned: 200, total_spent: 100, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
];

const initialRedemptions: DemoRedemption[] = [
  {
    id: 'demo-redemption-1',
    reward_id: 'demo-reward-1',
    student_id: 'demo-student-2',
    status: 'pending',
    notes: null,
    created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    reviewed_at: null,
    reviewed_by: null,
    used_at: null,
    used_by: null,
    reward: { id: 'demo-reward-1', name: 'Ekstra friminutt', cost: 50, description: '15 minutter ekstra pause' },
    student: { name: 'Oliver Johansen', email: 'oliver@demo.no' },
  },
  {
    id: 'demo-redemption-2',
    reward_id: 'demo-reward-2',
    student_id: 'demo-student-3',
    status: 'pending',
    notes: null,
    created_at: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    reviewed_at: null,
    reviewed_by: null,
    used_at: null,
    used_by: null,
    reward: { id: 'demo-reward-2', name: 'Leksefri dag', cost: 100, description: 'En dag uten lekser' },
    student: { name: 'Nora Andersen', email: 'nora@demo.no' },
  },
];

const initialAssignments: DemoAssignment[] = [
  {
    id: 'demo-assignment-1',
    classroom_id: 'demo-class-1',
    title: 'Matematikk: Kapittel 5',
    description: 'Les side 45-52 og gjør oppgave 1-10',
    subject: 'Matematikk',
    due_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2).toISOString(),
    created_at: new Date().toISOString(),
    created_by: 'demo-teacher-1',
  },
  {
    id: 'demo-assignment-2',
    classroom_id: 'demo-class-1',
    title: 'Norsk: Bokrapport',
    description: 'Skriv en bokrapport på minst 300 ord om boken du har lest',
    subject: 'Norsk',
    due_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5).toISOString(),
    created_at: new Date().toISOString(),
    created_by: 'demo-teacher-1',
  },
  {
    id: 'demo-assignment-3',
    classroom_id: 'demo-class-1',
    title: 'Naturfag: Planteliv',
    description: 'Observer en plante hjemme og noter veksten over en uke',
    subject: 'Naturfag',
    due_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
    created_at: new Date().toISOString(),
    created_by: 'demo-teacher-1',
  },
];

const initialCalendarEvents: DemoCalendarEvent[] = [
  {
    id: 'demo-event-1',
    school_id: 'demo-school',
    classroom_id: null,
    title: 'Skolesamling',
    description: 'Felles samling i aulaen',
    event_type: 'activity',
    start_time: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
    end_time: new Date(Date.now() + 1000 * 60 * 60 * 25).toISOString(),
    location: 'Aulaen',
    created_at: new Date().toISOString(),
    created_by: 'demo-admin-1',
  },
  {
    id: 'demo-event-2',
    school_id: 'demo-school',
    classroom_id: 'demo-class-1',
    title: 'Matteprøve',
    description: 'Kapittel 4-5',
    event_type: 'exam',
    start_time: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3).toISOString(),
    end_time: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3 + 1000 * 60 * 60).toISOString(),
    location: 'Klasserom 10A',
    created_at: new Date().toISOString(),
    created_by: 'demo-teacher-1',
  },
  {
    id: 'demo-event-3',
    school_id: 'demo-school',
    classroom_id: null,
    title: 'Idrettsdag',
    description: 'Aktiviteter ute hele dagen',
    event_type: 'activity',
    start_time: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10).toISOString(),
    end_time: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10 + 1000 * 60 * 60 * 6).toISOString(),
    location: 'Skolegården',
    created_at: new Date().toISOString(),
    created_by: 'demo-admin-1',
  },
];

// Initial classroom redemptions
const initialClassroomRedemptions: DemoClassroomRedemption[] = [];

// Initial classroom rewards (teacher-created rewards for classroom treasury)
const initialClassroomRewardsData: DemoClassroomReward[] = [
  { id: 'demo-cr-1', classroom_id: 'demo-class-1', name: 'Film i timen', description: 'Se en film sammen som klasse', cost: 150, stock: null, image_url: null, is_active: true, created_at: new Date().toISOString(), created_by: 'demo-teacher-1' },
  { id: 'demo-cr-2', classroom_id: 'demo-class-1', name: 'Spill-time', description: 'En hel time med brettspill', cost: 100, stock: 2, image_url: null, is_active: true, created_at: new Date().toISOString(), created_by: 'demo-teacher-1' },
];

// Mutable demo state (session-based)
let demoWalletData = { ...initialWallet };
let demoTransactionsData = [...initialTransactions];
let demoStudentsData = [...initialStudents];
let demoClassroomsData = [...initialClassrooms];
let demoRewardsData = [...initialRewards];
let demoRedemptionsData = [...initialRedemptions];
let demoAssignmentsData = [...initialAssignments];
let demoCalendarEventsData = [...initialCalendarEvents];
let demoClassroomWalletsData = [...initialClassroomWallets];
let demoClassroomRedemptionsData = [...initialClassroomRedemptions];
let demoClassroomRewardsData = [...initialClassroomRewardsData];

// Listeners for reactivity
type Listener = () => void;
const listeners: Set<Listener> = new Set();

export const subscribeToDemoStore = (listener: Listener): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const notifyListeners = () => {
  listeners.forEach(l => l());
};

// Getters
export const getDemoWallet = () => demoWalletData;
export const getDemoTransactions = () => demoTransactionsData;
export const getDemoStudents = () => demoStudentsData;
export const getDemoClassrooms = () => demoClassroomsData;
export const getDemoRewards = () => demoRewardsData;
export const getDemoRedemptions = () => demoRedemptionsData;
export const getDemoAssignments = () => demoAssignmentsData;
export const getDemoCalendarEvents = () => demoCalendarEventsData;
export const getDemoClassroomWallets = () => demoClassroomWalletsData;
export const getDemoClassroomRedemptions = () => demoClassroomRedemptionsData;
export const getDemoClassroomRewards = () => demoClassroomRewardsData;

// Helper to generate IDs
const generateId = () => `demo-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

// Actions - Wallet & Transactions
export const awardDemoCoins = (studentId: string, amount: number, description: string, category?: string) => {
  const student = demoStudentsData.find(s => s.id === studentId);
  if (!student) return null;

  // Update student balance
  student.balance += amount;
  student.totalEarned += amount;

  // If it's the demo student wallet, update wallet too
  if (studentId === 'demo-student-1') {
    demoWalletData.balance += amount;
    demoWalletData.total_earned += amount;
  }

  // Add transaction
  const transaction: DemoTransaction = {
    id: generateId(),
    wallet_id: studentId === 'demo-student-1' ? 'demo-wallet-1' : `wallet-${studentId}`,
    amount,
    type: 'earned',
    description,
    category: category || null,
    created_at: new Date().toISOString(),
    awarded_by: 'demo-teacher-1',
    status: 'approved',
    awarder_name: 'Lars Lærer',
  };

  demoTransactionsData = [transaction, ...demoTransactionsData];
  notifyListeners();
  return transaction.id;
};

// Actions - Classroom Wallet
export const awardDemoClassroomCoins = (classroomId: string, amount: number, description: string) => {
  const walletIndex = demoClassroomWalletsData.findIndex(w => w.classroom_id === classroomId);
  
  if (walletIndex === -1) {
    // Create wallet if it doesn't exist
    const newWallet: DemoClassroomWallet = {
      id: generateId(),
      classroom_id: classroomId,
      balance: amount,
      total_earned: amount,
      total_spent: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    demoClassroomWalletsData = [...demoClassroomWalletsData, newWallet];
  } else {
    // Create a new array with updated wallet to trigger reactivity
    demoClassroomWalletsData = demoClassroomWalletsData.map((w, i) => 
      i === walletIndex 
        ? { 
            ...w, 
            balance: w.balance + amount, 
            total_earned: w.total_earned + amount, 
            updated_at: new Date().toISOString() 
          } 
        : w
    );
  }
  
  notifyListeners();
  return generateId();
};

// Actions - Redemptions
export const redeemDemoReward = (rewardId: string, studentId: string) => {
  const reward = demoRewardsData.find(r => r.id === rewardId);
  const student = demoStudentsData.find(s => s.id === studentId);
  
  if (!reward || !student) return null;
  if (student.balance < reward.cost) return null;

  const redemption: DemoRedemption = {
    id: generateId(),
    reward_id: rewardId,
    student_id: studentId,
    status: 'pending',
    notes: null,
    created_at: new Date().toISOString(),
    reviewed_at: null,
    reviewed_by: null,
    used_at: null,
    used_by: null,
    reward: { id: reward.id, name: reward.name, cost: reward.cost, description: reward.description },
    student: { name: student.name, email: student.email },
  };

  demoRedemptionsData = [redemption, ...demoRedemptionsData];
  notifyListeners();
  return redemption.id;
};

export const approveDemoRedemption = (requestId: string) => {
  const redemption = demoRedemptionsData.find(r => r.id === requestId);
  if (!redemption || redemption.status !== 'pending') return false;

  const student = demoStudentsData.find(s => s.id === redemption.student_id);
  const reward = demoRewardsData.find(r => r.id === redemption.reward_id);

  if (!student || !reward) return false;

  // Deduct coins
  student.balance -= reward.cost;
  
  if (redemption.student_id === 'demo-student-1') {
    demoWalletData.balance -= reward.cost;
    demoWalletData.total_spent += reward.cost;
  }

  // Add spent transaction
  const transaction: DemoTransaction = {
    id: generateId(),
    wallet_id: redemption.student_id === 'demo-student-1' ? 'demo-wallet-1' : `wallet-${redemption.student_id}`,
    amount: -reward.cost,
    type: 'spent',
    description: `Innløsning: ${reward.name}`,
    category: 'redemption',
    created_at: new Date().toISOString(),
    awarded_by: null,
    status: 'approved',
  };

  demoTransactionsData = [transaction, ...demoTransactionsData];

  // Update redemption status
  redemption.status = 'approved';
  redemption.reviewed_at = new Date().toISOString();
  redemption.reviewed_by = 'demo-teacher-1';

  notifyListeners();
  return true;
};

export const rejectDemoRedemption = (requestId: string, notes?: string) => {
  const redemption = demoRedemptionsData.find(r => r.id === requestId);
  if (!redemption || redemption.status !== 'pending') return false;

  redemption.status = 'rejected';
  redemption.reviewed_at = new Date().toISOString();
  redemption.reviewed_by = 'demo-teacher-1';
  redemption.notes = notes || null;

  notifyListeners();
  return true;
};

export const markDemoRedemptionUsed = (requestId: string) => {
  const redemption = demoRedemptionsData.find(r => r.id === requestId);
  if (!redemption || redemption.status !== 'approved' || redemption.used_at) return false;

  redemption.used_at = new Date().toISOString();
  redemption.used_by = 'demo-teacher-1';

  notifyListeners();
  return true;
};

// Actions - Classrooms
export const updateDemoClassroom = (id: string, updates: Partial<DemoClassroom>) => {
  const index = demoClassroomsData.findIndex(c => c.id === id);
  if (index === -1) return false;

  // Create a new array with the updated classroom to trigger reactivity
  demoClassroomsData = demoClassroomsData.map((c, i) => 
    i === index ? { ...c, ...updates } : c
  );
  
  notifyListeners();
  return true;
};

// Helper to generate IDs for classroom redemptions
const generateRedemptionId = () => `demo-cr-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

// Actions - Classroom Redemptions
export const redeemDemoClassroomReward = (classroomId: string, rewardId: string): { success: boolean; redemptionId?: string; error?: string } => {
  const reward = demoRewardsData.find(r => r.id === rewardId);
  if (!reward) {
    return { success: false, error: 'Belønning ikke funnet' };
  }

  const walletIndex = demoClassroomWalletsData.findIndex(w => w.classroom_id === classroomId);
  if (walletIndex === -1) {
    return { success: false, error: 'Klassekasse ikke funnet' };
  }

  const wallet = demoClassroomWalletsData[walletIndex];
  if (wallet.balance < reward.cost) {
    return { success: false, error: `Ikke nok saldo. Trenger ${reward.cost} coins, har ${wallet.balance}` };
  }

  // Check stock
  if (reward.stock !== null && reward.stock <= 0) {
    return { success: false, error: 'Belønningen er utsolgt' };
  }

  // Deduct coins from classroom wallet
  demoClassroomWalletsData = demoClassroomWalletsData.map((w, i) => 
    i === walletIndex 
      ? { 
          ...w, 
          balance: w.balance - reward.cost, 
          total_spent: w.total_spent + reward.cost,
          updated_at: new Date().toISOString() 
        } 
      : w
  );

  // Reduce stock if limited
  if (reward.stock !== null) {
    demoRewardsData = demoRewardsData.map(r => 
      r.id === rewardId ? { ...r, stock: (r.stock ?? 1) - 1 } : r
    );
  }

  // Create classroom redemption record
  const redemptionId = generateRedemptionId();
  const redemption: DemoClassroomRedemption = {
    id: redemptionId,
    classroom_id: classroomId,
    reward_id: rewardId,
    redeemed_by: 'demo-teacher-1',
    cost: reward.cost,
    status: 'active',
    created_at: new Date().toISOString(),
    used_at: null,
    reward: { name: reward.name, description: reward.description, image_url: reward.image_url },
    redeemer: { name: 'Lars Lærer' },
  };

  demoClassroomRedemptionsData = [redemption, ...demoClassroomRedemptionsData];
  notifyListeners();
  return { success: true, redemptionId };
};

// Actions - Assignments
export const demoAssignments = {
  get: () => demoAssignmentsData.map(a => ({
    id: a.id,
    classroomId: a.classroom_id,
    classroomName: demoClassroomsData.find(c => c.id === a.classroom_id)?.name,
    title: a.title,
    description: a.description,
    subject: a.subject,
    dueDate: a.due_date,
    createdAt: a.created_at,
    createdBy: a.created_by,
  })),
};

export const addDemoAssignment = (assignment: any) => {
  const demoAssignment: DemoAssignment = {
    id: assignment.id,
    classroom_id: assignment.classroomId,
    title: assignment.title,
    description: assignment.description,
    subject: assignment.subject,
    due_date: assignment.dueDate,
    created_at: assignment.createdAt,
    created_by: assignment.createdBy,
  };
  demoAssignmentsData = [demoAssignment, ...demoAssignmentsData];
  notifyListeners();
};

export const updateDemoAssignment = (id: string, updates: any) => {
  const assignment = demoAssignmentsData.find(a => a.id === id);
  if (!assignment) return;

  if (updates.title !== undefined) assignment.title = updates.title;
  if (updates.description !== undefined) assignment.description = updates.description;
  if (updates.subject !== undefined) assignment.subject = updates.subject;
  if (updates.dueDate !== undefined) assignment.due_date = updates.dueDate;

  notifyListeners();
};

export const deleteDemoAssignment = (id: string) => {
  demoAssignmentsData = demoAssignmentsData.filter(a => a.id !== id);
  notifyListeners();
};

// Actions - Calendar Events
export const demoCalendarEvents = {
  get: () => demoCalendarEventsData.map(e => ({
    id: e.id,
    schoolId: e.school_id,
    classroomId: e.classroom_id,
    classroomName: e.classroom_id ? demoClassroomsData.find(c => c.id === e.classroom_id)?.name : undefined,
    title: e.title,
    description: e.description,
    eventType: e.event_type,
    startTime: e.start_time,
    endTime: e.end_time,
    location: e.location,
    createdAt: e.created_at,
    createdBy: e.created_by,
  })),
};

export const addDemoCalendarEvent = (event: any) => {
  const demoEvent: DemoCalendarEvent = {
    id: event.id,
    school_id: event.schoolId,
    classroom_id: event.classroomId,
    title: event.title,
    description: event.description,
    event_type: event.eventType,
    start_time: event.startTime,
    end_time: event.endTime,
    location: event.location,
    created_at: event.createdAt,
    created_by: event.createdBy,
  };
  demoCalendarEventsData = [demoEvent, ...demoCalendarEventsData];
  notifyListeners();
};

export const updateDemoCalendarEvent = (id: string, updates: any) => {
  const event = demoCalendarEventsData.find(e => e.id === id);
  if (!event) return;

  if (updates.title !== undefined) event.title = updates.title;
  if (updates.description !== undefined) event.description = updates.description;
  if (updates.eventType !== undefined) event.event_type = updates.eventType;
  if (updates.startTime !== undefined) event.start_time = updates.startTime;
  if (updates.endTime !== undefined) event.end_time = updates.endTime;
  if (updates.location !== undefined) event.location = updates.location;
  if (updates.classroomId !== undefined) event.classroom_id = updates.classroomId;

  notifyListeners();
};

export const deleteDemoCalendarEvent = (id: string) => {
  demoCalendarEventsData = demoCalendarEventsData.filter(e => e.id !== id);
  notifyListeners();
};

// Actions - Classroom Rewards (teacher-created rewards for classroom treasury)
export const addDemoClassroomReward = (reward: Omit<DemoClassroomReward, 'id' | 'created_at' | 'is_active'>) => {
  const id = generateId();
  const newReward: DemoClassroomReward = {
    id,
    ...reward,
    is_active: true,
    created_at: new Date().toISOString(),
  };
  demoClassroomRewardsData = [newReward, ...demoClassroomRewardsData];
  notifyListeners();
  return id;
};

export const updateDemoClassroomReward = (id: string, updates: Partial<DemoClassroomReward>) => {
  demoClassroomRewardsData = demoClassroomRewardsData.map(r => 
    r.id === id ? { ...r, ...updates } : r
  );
  notifyListeners();
};

export const deleteDemoClassroomReward = (id: string) => {
  demoClassroomRewardsData = demoClassroomRewardsData.filter(r => r.id !== id);
  notifyListeners();
};

// Redeem a classroom-specific reward (from classroom_rewards, not admin rewards)
export const redeemDemoClassroomClassReward = (classroomId: string, rewardId: string): { success: boolean; redemptionId?: string; error?: string } => {
  const reward = demoClassroomRewardsData.find(r => r.id === rewardId);
  if (!reward) {
    return { success: false, error: 'Belønning ikke funnet' };
  }

  const walletIndex = demoClassroomWalletsData.findIndex(w => w.classroom_id === classroomId);
  if (walletIndex === -1) {
    return { success: false, error: 'Klassekasse ikke funnet' };
  }

  const wallet = demoClassroomWalletsData[walletIndex];
  if (wallet.balance < reward.cost) {
    return { success: false, error: `Ikke nok saldo. Trenger ${reward.cost} coins, har ${wallet.balance}` };
  }

  // Check stock
  if (reward.stock !== null && reward.stock <= 0) {
    return { success: false, error: 'Belønningen er utsolgt' };
  }

  // Deduct coins from classroom wallet
  demoClassroomWalletsData = demoClassroomWalletsData.map((w, i) => 
    i === walletIndex 
      ? { 
          ...w, 
          balance: w.balance - reward.cost, 
          total_spent: w.total_spent + reward.cost,
          updated_at: new Date().toISOString() 
        } 
      : w
  );

  // Reduce stock if limited
  if (reward.stock !== null) {
    demoClassroomRewardsData = demoClassroomRewardsData.map(r => 
      r.id === rewardId ? { ...r, stock: (r.stock ?? 1) - 1 } : r
    );
  }

  // Create classroom redemption record
  const redemptionId = generateId();
  const redemption: DemoClassroomRedemption = {
    id: redemptionId,
    classroom_id: classroomId,
    reward_id: rewardId,
    redeemed_by: 'demo-teacher-1',
    cost: reward.cost,
    status: 'active',
    created_at: new Date().toISOString(),
    used_at: null,
    reward: { name: reward.name, description: reward.description, image_url: reward.image_url },
    redeemer: { name: 'Lars Lærer' },
  };

  demoClassroomRedemptionsData = [redemption, ...demoClassroomRedemptionsData];
  notifyListeners();
  return { success: true, redemptionId };
};

// Reset demo data (for logout)
export const resetDemoStore = () => {
  demoWalletData = { ...initialWallet };
  demoTransactionsData = [...initialTransactions];
  demoStudentsData = initialStudents.map(s => ({ ...s }));
  demoClassroomsData = initialClassrooms.map(c => ({ ...c }));
  demoRewardsData = [...initialRewards];
  demoRedemptionsData = initialRedemptions.map(r => ({ ...r }));
  demoAssignmentsData = [...initialAssignments];
  demoCalendarEventsData = [...initialCalendarEvents];
  demoClassroomWalletsData = [...initialClassroomWallets];
  demoClassroomRedemptionsData = [...initialClassroomRedemptions];
  demoClassroomRewardsData = [...initialClassroomRewardsData];
  notifyListeners();
};
