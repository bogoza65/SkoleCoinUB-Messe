import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserRole, AuthContextType } from '@/lib/types';
import { supabase } from '@/integrations/supabase/client';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Super admin emails - checked during auth to grant superadmin role
// SECURITY: Only this email has superadmin access
const SUPER_ADMIN_EMAILS = [
  'admin@skolecoin.no',
];

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

const DEMO_USERS: Record<UserRole, User> = {
  student: {
    id: 'demo-student',
    name: 'Demo Elev',
    email: 'demo@student.no',
    role: 'student',
    schoolId: 'demo-school',
    createdAt: new Date(),
  },
  teacher: {
    id: 'demo-teacher',
    name: 'Demo Lærer',
    email: 'demo@teacher.no',
    role: 'teacher',
    schoolId: 'demo-school',
    createdAt: new Date(),
  },
  admin: {
    id: 'demo-admin',
    name: 'Demo Admin',
    email: 'demo@admin.no',
    role: 'admin',
    schoolId: 'demo-school',
    createdAt: new Date(),
  },
  superadmin: {
    id: 'demo-superadmin',
    name: 'Demo Super Admin',
    email: 'demo@superadmin.no',
    role: 'superadmin',
    schoolId: '',
    createdAt: new Date(),
  },
};

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const fetchUserData = async (userId: string): Promise<User | null> => {
    try {
      // Fetch profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
        return null;
      }

      if (!profile) {
        console.error('No profile found for user');
        return null;
      }

      // Check if user is a super admin by email FIRST
      const isSuperAdmin = SUPER_ADMIN_EMAILS.includes(profile.email.toLowerCase());
      
      let role: UserRole;
      
      if (isSuperAdmin) {
        role = 'superadmin';
      } else {
        // Fetch role from DB for non-super admins
        // Use .select() without maybeSingle to handle potential multiple rows
        const { data: roleData, error: roleError } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', userId);

        if (roleError) {
          console.error('Error fetching role:', roleError);
          return null;
        }

        if (!roleData || roleData.length === 0) {
          console.warn('No role found for user', userId, '- defaulting to student');
          role = 'student';
        } else {
          // Use the first role found (prioritize teacher/admin over student)
          const roles = roleData.map(r => r.role);
          if (roles.includes('admin')) {
            role = 'admin';
          } else if (roles.includes('teacher')) {
            role = 'teacher';
          } else {
            role = (roles[0] || 'student') as UserRole;
          }
          console.log('User roles found:', roles, '-> using:', role);
        }
      }

      return {
        id: userId,
        name: profile.name,
        email: profile.email,
        role,
        schoolId: profile.school_id || '',
        createdAt: new Date(profile.created_at),
      };
    } catch (error) {
      console.error('Error fetching user data:', error);
      return null;
    }
  };

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      // Only synchronous state updates here - no async calls directly!
      if (event === 'SIGNED_OUT') {
        setUser(null);
        setIsLoading(false);
      } else if (session?.user) {
        // Defer Supabase calls with setTimeout to prevent deadlock
        setTimeout(() => {
          fetchUserData(session.user.id).then((userData) => {
            setUser(userData);
            setIsLoading(false);
          });
        }, 0);
      } else {
        setIsLoading(false);
      }
    });

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchUserData(session.user.id).then((userData) => {
          setUser(userData);
          setIsLoading(false);
        });
      } else {
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (identifier: string, password: string): Promise<void> => {
    setIsLoading(true);
    
    try {
      // Use edge function for username/email login
      const { data, error: fnError } = await supabase.functions.invoke('login-with-identifier', {
        body: { identifier, password },
      });

      if (fnError) {
        setIsLoading(false);
        throw new Error('Feil e-post/brukernavn eller passord');
      }

      if (data.error) {
        setIsLoading(false);
        throw new Error(data.error);
      }

      // Set the session from the edge function response
      if (data.session) {
        const { error: sessionError } = await supabase.auth.setSession({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        });

        if (sessionError) {
          setIsLoading(false);
          throw new Error('Feil ved innlogging');
        }
      }
      
      // User data will be set by onAuthStateChange listener
    } catch (error) {
      setIsLoading(false);
      throw error;
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string
  ): Promise<void> => {
    setIsLoading(true);
    
    // SECURITY: Never pass role from client - all users start as students
    // Elevated roles must be assigned by admins via admin-create-user edge function
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          // Role is intentionally NOT passed - server always assigns 'student'
        },
      },
    });

    if (error) {
      setIsLoading(false);
      throw new Error(error.message);
    }
    
    // User data will be set by onAuthStateChange listener
  };

  const logout = async () => {
    if (isDemoMode) {
      setUser(null);
      setIsDemoMode(false);
      return;
    }
    await supabase.auth.signOut();
    setUser(null);
  };

  const loginAsDemo = (role: UserRole) => {
    setUser(DEMO_USERS[role]);
    setIsDemoMode(true);
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading, isDemoMode, loginAsDemo }}>
      {children}
    </AuthContext.Provider>
  );
};
