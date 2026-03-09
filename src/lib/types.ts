// User roles
export type UserRole = 'student' | 'teacher' | 'admin' | 'superadmin';

// User type
export interface User {
  id: string;
  name: string;
  email: string;
  username?: string;
  role: UserRole;
  schoolId: string;
  createdAt: Date;
}

// School type
export interface School {
  id: string;
  name: string;
  location: string;
  createdAt: Date;
}

// Classroom type
export interface Classroom {
  id: string;
  schoolId: string;
  name: string;
  createdAt: Date;
}

// Wallet type
export interface Wallet {
  id: string;
  userId: string;
  balance: number;
}

// Transaction status
export type TransactionStatus = 'approved' | 'pending' | 'rejected';

// Coin transaction type
export interface CoinTransaction {
  id: string;
  schoolId: string;
  studentId: string;
  teacherId: string;
  amount: number;
  reason: string;
  status: TransactionStatus;
  createdAt: Date;
  teacherName?: string;
}

// Reward type
export interface Reward {
  id: string;
  schoolId: string;
  title: string;
  description: string;
  cost: number;
  stock: number | null;
  active: boolean;
  createdAt: Date;
}

// Redemption request status
export type RedemptionStatus = 'pending' | 'approved' | 'rejected';

// Redemption request type
export interface RedemptionRequest {
  id: string;
  schoolId: string;
  studentId: string;
  rewardId: string;
  cost: number;
  status: RedemptionStatus;
  teacherId: string | null;
  createdAt: Date;
  reward?: Reward;
  studentName?: string;
}

// Audit log type
export interface AuditLog {
  id: string;
  schoolId: string;
  actorUserId: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata: Record<string, unknown>;
  createdAt: Date;
  actorName?: string;
}

// Auth context type
export interface AuthContextType {
  user: User | null;
  login: (identifier: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  isDemoMode: boolean;
  loginAsDemo: (role: UserRole) => void;
}

// Demo account type
export interface DemoAccount {
  email: string;
  password: string;
  name: string;
  role: UserRole;
}
