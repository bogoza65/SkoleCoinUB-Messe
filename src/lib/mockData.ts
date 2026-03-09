import { User, School, Classroom, Wallet, CoinTransaction, Reward, RedemptionRequest, AuditLog, DemoAccount } from './types';

// Demo accounts for easy login
export const demoAccounts: DemoAccount[] = [
  { email: 'elev@demo.no', password: 'demo123', name: 'Emma Elev', role: 'student' },
  { email: 'laerer@demo.no', password: 'demo123', name: 'Lars Lærer', role: 'teacher' },
  { email: 'admin@demo.no', password: 'demo123', name: 'Anna Admin', role: 'admin' },
];

// Schools
export const schools: School[] = [
  { id: 'school-1', name: 'Nordvik Ungdomsskole', location: 'Oslo', createdAt: new Date('2024-01-01') },
];

// Classrooms
export const classrooms: Classroom[] = [
  { id: 'class-1', schoolId: 'school-1', name: '9A', createdAt: new Date('2024-01-01') },
  { id: 'class-2', schoolId: 'school-1', name: '9B', createdAt: new Date('2024-01-01') },
  { id: 'class-3', schoolId: 'school-1', name: '10A', createdAt: new Date('2024-01-01') },
];

// Users
export const users: User[] = [
  // Admin
  { id: 'user-admin', name: 'Anna Admin', email: 'admin@demo.no', role: 'admin', schoolId: 'school-1', createdAt: new Date('2024-01-01') },
  // Teachers
  { id: 'user-teacher-1', name: 'Lars Lærer', email: 'laerer@demo.no', role: 'teacher', schoolId: 'school-1', createdAt: new Date('2024-01-15') },
  { id: 'user-teacher-2', name: 'Kari Klasselærer', email: 'kari@demo.no', role: 'teacher', schoolId: 'school-1', createdAt: new Date('2024-01-15') },
  // Students
  { id: 'user-student-1', name: 'Emma Elev', email: 'elev@demo.no', role: 'student', schoolId: 'school-1', createdAt: new Date('2024-02-01') },
  { id: 'user-student-2', name: 'Ole Olsen', email: 'ole@demo.no', role: 'student', schoolId: 'school-1', createdAt: new Date('2024-02-01') },
  { id: 'user-student-3', name: 'Maja Moen', email: 'maja@demo.no', role: 'student', schoolId: 'school-1', createdAt: new Date('2024-02-01') },
  { id: 'user-student-4', name: 'Erik Eriksen', email: 'erik@demo.no', role: 'student', schoolId: 'school-1', createdAt: new Date('2024-02-01') },
  { id: 'user-student-5', name: 'Sara Strand', email: 'sara@demo.no', role: 'student', schoolId: 'school-1', createdAt: new Date('2024-02-01') },
  { id: 'user-student-6', name: 'Jonas Jensen', email: 'jonas@demo.no', role: 'student', schoolId: 'school-1', createdAt: new Date('2024-02-01') },
  { id: 'user-student-7', name: 'Nora Nilsen', email: 'nora@demo.no', role: 'student', schoolId: 'school-1', createdAt: new Date('2024-02-01') },
  { id: 'user-student-8', name: 'Magnus Martinsen', email: 'magnus@demo.no', role: 'student', schoolId: 'school-1', createdAt: new Date('2024-02-01') },
  { id: 'user-student-9', name: 'Ida Iversen', email: 'ida@demo.no', role: 'student', schoolId: 'school-1', createdAt: new Date('2024-02-01') },
  { id: 'user-student-10', name: 'Henrik Hansen', email: 'henrik@demo.no', role: 'student', schoolId: 'school-1', createdAt: new Date('2024-02-01') },
];

// Wallets
export const wallets: Wallet[] = [
  { id: 'wallet-1', userId: 'user-student-1', balance: 245 },
  { id: 'wallet-2', userId: 'user-student-2', balance: 180 },
  { id: 'wallet-3', userId: 'user-student-3', balance: 320 },
  { id: 'wallet-4', userId: 'user-student-4', balance: 95 },
  { id: 'wallet-5', userId: 'user-student-5', balance: 410 },
  { id: 'wallet-6', userId: 'user-student-6', balance: 150 },
  { id: 'wallet-7', userId: 'user-student-7', balance: 275 },
  { id: 'wallet-8', userId: 'user-student-8', balance: 60 },
  { id: 'wallet-9', userId: 'user-student-9', balance: 195 },
  { id: 'wallet-10', userId: 'user-student-10', balance: 130 },
];

// Transactions
export const transactions: CoinTransaction[] = [
  { id: 'tx-1', schoolId: 'school-1', studentId: 'user-student-1', teacherId: 'user-teacher-1', amount: 50, reason: 'Flott innsats på gruppearbeid', status: 'approved', createdAt: new Date('2024-12-01'), teacherName: 'Lars Lærer' },
  { id: 'tx-2', schoolId: 'school-1', studentId: 'user-student-1', teacherId: 'user-teacher-2', amount: 25, reason: 'Hjulpet klassekamerat', status: 'approved', createdAt: new Date('2024-12-05'), teacherName: 'Kari Klasselærer' },
  { id: 'tx-3', schoolId: 'school-1', studentId: 'user-student-1', teacherId: 'user-teacher-1', amount: 100, reason: 'Topp prestasjon på prøve', status: 'approved', createdAt: new Date('2024-12-10'), teacherName: 'Lars Lærer' },
  { id: 'tx-4', schoolId: 'school-1', studentId: 'user-student-1', teacherId: 'user-teacher-1', amount: 30, reason: 'God oppførsel', status: 'approved', createdAt: new Date('2024-12-15'), teacherName: 'Lars Lærer' },
  { id: 'tx-5', schoolId: 'school-1', studentId: 'user-student-1', teacherId: 'user-teacher-2', amount: 40, reason: 'Aktiv deltakelse i timen', status: 'approved', createdAt: new Date('2024-12-20'), teacherName: 'Kari Klasselærer' },
  { id: 'tx-6', schoolId: 'school-1', studentId: 'user-student-2', teacherId: 'user-teacher-1', amount: 75, reason: 'Kreativ problemløsning', status: 'approved', createdAt: new Date('2024-12-18'), teacherName: 'Lars Lærer' },
  { id: 'tx-7', schoolId: 'school-1', studentId: 'user-student-3', teacherId: 'user-teacher-1', amount: 120, reason: 'Vinner av klassens quiz', status: 'approved', createdAt: new Date('2024-12-19'), teacherName: 'Lars Lærer' },
];

// Rewards
export const rewards: Reward[] = [
  { id: 'reward-1', schoolId: 'school-1', title: 'Ekstra friminutt', description: '15 minutter ekstra pause etter lunsj', cost: 50, stock: null, active: true, createdAt: new Date('2024-01-01') },
  { id: 'reward-2', schoolId: 'school-1', title: 'Leksefri kveld', description: 'Slippe lekser én dag', cost: 100, stock: 10, active: true, createdAt: new Date('2024-01-01') },
  { id: 'reward-3', schoolId: 'school-1', title: 'Velg sitteplass', description: 'Velg din egen plass i klasserommet i en uke', cost: 75, stock: 5, active: true, createdAt: new Date('2024-01-01') },
  { id: 'reward-4', schoolId: 'school-1', title: 'Gavekort kantine', description: 'Gratis lunsj i kantina', cost: 150, stock: 20, active: true, createdAt: new Date('2024-01-01') },
  { id: 'reward-5', schoolId: 'school-1', title: 'Kinobillett', description: 'Gavekort til én kinobillett', cost: 300, stock: 8, active: true, createdAt: new Date('2024-01-01') },
  { id: 'reward-6', schoolId: 'school-1', title: 'Æresmedalje', description: 'Gullmedalje og diplom for fremragende innsats', cost: 500, stock: 3, active: true, createdAt: new Date('2024-01-01') },
];

// Redemption requests
export const redemptionRequests: RedemptionRequest[] = [
  { id: 'redeem-1', schoolId: 'school-1', studentId: 'user-student-1', rewardId: 'reward-1', cost: 50, status: 'approved', teacherId: 'user-teacher-1', createdAt: new Date('2024-12-10'), reward: rewards[0], studentName: 'Emma Elev' },
  { id: 'redeem-2', schoolId: 'school-1', studentId: 'user-student-2', rewardId: 'reward-2', cost: 100, status: 'pending', teacherId: null, createdAt: new Date('2024-12-22'), reward: rewards[1], studentName: 'Ole Olsen' },
  { id: 'redeem-3', schoolId: 'school-1', studentId: 'user-student-3', rewardId: 'reward-4', cost: 150, status: 'pending', teacherId: null, createdAt: new Date('2024-12-23'), reward: rewards[3], studentName: 'Maja Moen' },
];

// Audit logs
export const auditLogs: AuditLog[] = [
  { id: 'log-1', schoolId: 'school-1', actorUserId: 'user-teacher-1', action: 'GRANT_COINS', entityType: 'transaction', entityId: 'tx-1', metadata: { amount: 50, studentId: 'user-student-1' }, createdAt: new Date('2024-12-01'), actorName: 'Lars Lærer' },
  { id: 'log-2', schoolId: 'school-1', actorUserId: 'user-teacher-1', action: 'APPROVE_REDEMPTION', entityType: 'redemption', entityId: 'redeem-1', metadata: { rewardId: 'reward-1', studentId: 'user-student-1' }, createdAt: new Date('2024-12-10'), actorName: 'Lars Lærer' },
  { id: 'log-3', schoolId: 'school-1', actorUserId: 'user-admin', action: 'CREATE_REWARD', entityType: 'reward', entityId: 'reward-6', metadata: { title: 'Æresmedalje' }, createdAt: new Date('2024-12-15'), actorName: 'Anna Admin' },
];

// Helper functions to get data
export const getUserByEmail = (email: string): User | undefined => {
  return users.find(u => u.email === email);
};

export const getWalletByUserId = (userId: string): Wallet | undefined => {
  return wallets.find(w => w.userId === userId);
};

export const getTransactionsByStudentId = (studentId: string): CoinTransaction[] => {
  return transactions.filter(t => t.studentId === studentId);
};

export const getRewardsBySchoolId = (schoolId: string): Reward[] => {
  return rewards.filter(r => r.schoolId === schoolId && r.active);
};

export const getRedemptionsByStudentId = (studentId: string): RedemptionRequest[] => {
  return redemptionRequests.filter(r => r.studentId === studentId);
};

export const getPendingRedemptions = (schoolId: string): RedemptionRequest[] => {
  return redemptionRequests.filter(r => r.schoolId === schoolId && r.status === 'pending');
};

export const getStudentsBySchoolId = (schoolId: string): User[] => {
  return users.filter(u => u.schoolId === schoolId && u.role === 'student');
};

export const getAuditLogsBySchoolId = (schoolId: string): AuditLog[] => {
  return auditLogs.filter(l => l.schoolId === schoolId);
};
