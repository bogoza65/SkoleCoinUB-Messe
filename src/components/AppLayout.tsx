import { ReactNode } from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/lib/types';
import { CoinIcon } from '@/components/CoinIcon';
import skolecoinLogoDark from '@/assets/skolecoin-logo-dark-bg.png';
import { ThemedBackground } from '@/components/themes/ThemedBackground';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SEOHead } from '@/components/SEOHead';
import { 
  Home, 
  Wallet, 
  Gift, 
  Users, 
  Coins, 
  CheckSquare, 
  Settings,
  Building,
  FileText,
  LogOut,
  Menu,
  X,
  Bot,
  BookOpen,
  CalendarDays,
  Bell
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { useUnreadNotificationCount, useUnclaimedCoinNotifications } from '@/hooks/useNotifications';
import { usePendingRedemptions } from '@/hooks/useRedemptions';
import { useClassrooms } from '@/hooks/useClassrooms';

// SEO configuration for each route
const getSEOForRoute = (pathname: string, role: string): { title: string; description: string } => {
  const roleLabels: Record<string, string> = {
    student: 'Elev',
    teacher: 'Lærer',
    admin: 'Administrator'
  };
  
  const routeSEO: Record<string, { title: string; description: string }> = {
    '/app/student': { title: 'Min oversikt', description: 'Se din SkoleCoin-saldo, aktivitet og belønninger.' },
    '/app/student/activity': { title: 'Aktivitetssenter', description: 'Se dine siste coins og varsler.' },
    '/app/student/assignments': { title: 'Mine lekser', description: 'Oversikt over lekser og oppgaver.' },
    '/app/student/wallet': { title: 'Min lommebok', description: 'Se din SkoleCoin-saldo og transaksjonshistorikk.' },
    '/app/student/rewards': { title: 'Belønninger', description: 'Se tilgjengelige belønninger og løs inn coins.' },
    '/app/student/frida': { title: 'Frida AI-assistent', description: 'Få hjelp med lekser fra Frida.' },
    '/app/student/settings': { title: 'Innstillinger', description: 'Tilpass din SkoleCoin-opplevelse.' },
    '/app/teacher': { title: 'Læreroversikt', description: 'Oversikt over dine klasser og elever.' },
    '/app/teacher/students': { title: 'Mine elever', description: 'Se og administrer elever i dine klasser.' },
    '/app/teacher/grant': { title: 'Tildel coins', description: 'Gi coins til elever for god innsats.' },
    '/app/teacher/approvals': { title: 'Godkjenninger', description: 'Godkjenn eller avslå belønningsforespørsler.' },
    '/app/teacher/assignments': { title: 'Lekser', description: 'Opprett og administrer lekser.' },
    '/app/teacher/calendar': { title: 'Kalender', description: 'Se og opprett hendelser i skolekalenderen.' },
    '/app/teacher/settings': { title: 'Innstillinger', description: 'Administrer dine klasserom og innstillinger.' },
    '/app/admin': { title: 'Administratoroversikt', description: 'Oversikt over skolens SkoleCoin-aktivitet.' },
    '/app/admin/students': { title: 'Alle elever', description: 'Administrer alle elever på skolen.' },
    '/app/admin/school': { title: 'Skoleinnstillinger', description: 'Administrer skolens informasjon.' },
    '/app/admin/classrooms': { title: 'Klasser', description: 'Opprett og administrer klasser.' },
    '/app/admin/rewards': { title: 'Belønninger', description: 'Opprett og administrer skolens belønninger.' },
    '/app/admin/users': { title: 'Brukere', description: 'Administrer brukere på skolen.' },
    '/app/admin/audit': { title: 'Revisjonslogg', description: 'Se logg over alle handlinger i systemet.' },
    '/app/admin/settings': { title: 'Innstillinger', description: 'Administrer systeminnstillinger.' },
  };
  
  const seo = routeSEO[pathname] || { 
    title: `${roleLabels[role] || 'Portal'}portal`, 
    description: 'Din SkoleCoin-portal for belønninger og aktivitet.' 
  };
  
  return seo;
};

interface AppLayoutProps {
  children: ReactNode;
  requiredRole?: UserRole | UserRole[];
}

// Component to show notification badge
const NotificationBadge = ({ count }: { count: number }) => {
  if (count === 0) return null;
  return (
    <Badge className="absolute -top-1 -right-1 h-5 min-w-5 p-0 flex items-center justify-center bg-gold text-black text-xs font-bold">
      {count > 99 ? '99+' : count}
    </Badge>
  );
};

const getStudentLinks = (fridaEnabled: boolean) => {
  const links = [
    { to: '/app/student', icon: Home, label: 'Oversikt' },
    { to: '/app/student/activity', icon: Bell, label: 'Aktivitetssenter', showBadge: true },
    { to: '/app/student/assignments', icon: BookOpen, label: 'Lekser' },
    { to: '/app/student/wallet', icon: Wallet, label: 'Lommebok' },
    { to: '/app/student/rewards', icon: Gift, label: 'Belønninger' },
  ];
  
  // Only show Frida link if enabled for the student's classroom
  if (fridaEnabled) {
    links.push({ to: '/app/student/frida', icon: Bot, label: 'Frida' });
  }
  
  // Always add settings at the end
  links.push({ to: '/app/student/settings', icon: Settings, label: 'Innstillinger' });
  
  return links;
};

const teacherLinks = [
  { to: '/app/teacher', icon: Home, label: 'Oversikt' },
  { to: '/app/teacher/students', icon: Users, label: 'Elever' },
  { to: '/app/teacher/grant', icon: Coins, label: 'Tildel coins' },
  { to: '/app/teacher/approvals', icon: CheckSquare, label: 'Godkjenninger', showTeacherBadge: true },
  { to: '/app/teacher/assignments', icon: BookOpen, label: 'Lekser' },
  { to: '/app/teacher/calendar', icon: CalendarDays, label: 'Kalender' },
  { to: '/app/teacher/settings', icon: Settings, label: 'Innstillinger' },
];

const adminLinks = [
  { to: '/app/admin', icon: Home, label: 'Oversikt' },
  { to: '/app/admin/students', icon: Users, label: 'Elever' },
  { to: '/app/admin/school', icon: Building, label: 'Skole' },
  { to: '/app/admin/classrooms', icon: Users, label: 'Klasser' },
  { to: '/app/admin/rewards', icon: Gift, label: 'Belønninger' },
  { to: '/app/admin/users', icon: Users, label: 'Brukere' },
  { to: '/app/admin/audit', icon: FileText, label: 'Audit logg' },
  { to: '/app/admin/settings', icon: Settings, label: 'Innstillinger' },
];

// Wrapper component to use hooks
const AppLayoutContent = ({ children, requiredRole }: AppLayoutProps) => {
  const { user, logout, isLoading } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Get student's classroom to check if Frida is enabled
  const { myClassroom } = useClassrooms();
  const fridaEnabled = myClassroom?.classroom?.fridaEnabled !== false;
  
  // Notification counts
  const unreadCount = useUnreadNotificationCount();
  const unclaimedCoins = useUnclaimedCoinNotifications();
  const { data: pendingRedemptions = [] } = usePendingRedemptions();
  
  const studentNotificationCount = unclaimedCoins.length + (unreadCount - unclaimedCoins.length);
  const teacherPendingCount = pendingRedemptions.length;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <CoinIcon size="xl" animated />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole) {
    const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    if (!roles.includes(user.role)) {
      return <Navigate to={`/app/${user.role}`} replace />;
    }
  }

  // Get links based on role - student links depend on fridaEnabled
  const studentLinks = getStudentLinks(fridaEnabled);
  
  const links = 
    user.role === 'student' ? studentLinks :
    user.role === 'teacher' ? teacherLinks :
    adminLinks;

  const roleLabel = 
    user.role === 'student' ? 'Elev' :
    user.role === 'teacher' ? 'Lærer' :
    'Administrator';

  const getBadgeCount = (link: ReturnType<typeof getStudentLinks>[0] | typeof teacherLinks[0]) => {
    if ('showBadge' in link && link.showBadge && user.role === 'student') {
      return studentNotificationCount;
    }
    if ('showTeacherBadge' in link && link.showTeacherBadge && user.role === 'teacher') {
      return teacherPendingCount;
    }
    return 0;
  };

  const isStudent = user.role === 'student';

  // Get SEO configuration for current route
  const seoConfig = getSEOForRoute(location.pathname, user.role);

  return (
    <>
      <SEOHead 
        title={seoConfig.title}
        description={seoConfig.description}
        noIndex
      />
      <div className="min-h-screen bg-background flex relative">
        {/* Themed background for students */}
        {isStudent && <ThemedBackground />}
      {/* Sidebar */}
      <aside 
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-sidebar text-sidebar-foreground flex flex-col transition-transform duration-200 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-sidebar-border">
          <Link to="/" className="flex items-center">
            <img src={skolecoinLogoDark} alt="SkoleCoin" className="h-6 w-auto" />
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {links.map((link) => {
            const isActive = location.pathname === link.to;
            const badgeCount = getBadgeCount(link);
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 text-sm transition-colors relative',
                  isActive 
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground' 
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                )}
              >
                <div className="relative">
                  <link.icon className={cn('w-5 h-5', isActive && 'text-gold')} />
                  <NotificationBadge count={badgeCount} />
                </div>
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* User section */}
        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-sidebar-accent flex items-center justify-center font-semibold text-gold">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{user.name}</p>
              <p className="text-xs text-sidebar-foreground/60">{roleLabel}</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            className="w-full justify-start text-sidebar-foreground/70 hover:text-sidebar-foreground"
            onClick={logout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logg ut
          </Button>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="flex-1 lg:ml-64">
        {/* Mobile header */}
        <header className="h-16 bg-card border-b border-border flex items-center justify-between px-4 lg:hidden">
          <button onClick={() => setSidebarOpen(true)}>
            <Menu className="w-6 h-6" />
          </button>
          <CoinIcon size="sm" />
          <div className="w-6" />
        </header>

        <div className="p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
    </>
  );
};

const AppLayout = (props: AppLayoutProps) => {
  return <AppLayoutContent {...props} />;
};

export default AppLayout;
