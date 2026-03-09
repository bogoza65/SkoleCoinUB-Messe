import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ErrorModal } from "@/components/ErrorModal";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import ForSchools from "./pages/ForSchools";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AppRedirect from "./pages/AppRedirect";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentWallet from "./pages/student/StudentWallet";
import StudentRewards from "./pages/student/StudentRewards";
import StudentFrida from "./pages/student/StudentFrida";
import StudentActivityCenter from "./pages/student/StudentActivityCenter";
import StudentAssignments from "./pages/student/StudentAssignments";
import StudentSettings from "./pages/student/StudentSettings";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import TeacherStudents from "./pages/teacher/TeacherStudents";
import TeacherGrantCoins from "./pages/teacher/TeacherGrantCoins";
import TeacherRedemptions from "./pages/teacher/TeacherRedemptions";
import TeacherSettings from "./pages/teacher/TeacherSettings";
import TeacherAssignments from "./pages/teacher/TeacherAssignments";
import TeacherCalendar from "./pages/teacher/TeacherCalendar";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminRewards from "./pages/admin/AdminRewards";
import AdminSchool from "./pages/admin/AdminSchool";
import AdminClassrooms from "./pages/admin/AdminClassrooms";
import AdminStudents from "./pages/admin/AdminStudents";
import AdminAuditLog from "./pages/admin/AdminAuditLog";
import AdminSettings from "./pages/admin/AdminSettings";
import SuperAdminDashboard from "./pages/superadmin/SuperAdminDashboard";
import SuperAdminSchools from "./pages/superadmin/SuperAdminSchools";
import SuperAdminUsers from "./pages/superadmin/SuperAdminUsers";
import SuperAdminSettings from "./pages/superadmin/SuperAdminSettings";
import NotFound from "./pages/NotFound";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import TradeFairDemo from "./pages/demo/TradeFairDemo";
import PitchDemo from "./pages/demo/PitchDemo";
import TestLogin from "./pages/TestLogin";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <ErrorModal />
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Index />} />
            <Route path="/for-skoler" element={<ForSchools />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/app" element={<AppRedirect />} />
            <Route path="/demo" element={<TradeFairDemo />} />
            <Route path="/pitch" element={<PitchDemo />} />
            <Route path="/test" element={<TestLogin />} />
            <Route path="/personvern" element={<Privacy />} />
            <Route path="/vilkar" element={<Terms />} />
            
            {/* Student routes - protected for students only */}
            <Route path="/app/student" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            } />
            <Route path="/app/student/wallet" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentWallet />
              </ProtectedRoute>
            } />
            <Route path="/app/student/rewards" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentRewards />
              </ProtectedRoute>
            } />
            <Route path="/app/student/frida" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentFrida />
              </ProtectedRoute>
            } />
            <Route path="/app/student/activity" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentActivityCenter />
              </ProtectedRoute>
            } />
            <Route path="/app/student/assignments" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentAssignments />
              </ProtectedRoute>
            } />
            <Route path="/app/student/settings" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentSettings />
              </ProtectedRoute>
            } />
            
            {/* Teacher routes - protected for teachers only */}
            <Route path="/app/teacher" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherDashboard />
              </ProtectedRoute>
            } />
            <Route path="/app/teacher/students" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherStudents />
              </ProtectedRoute>
            } />
            <Route path="/app/teacher/grant" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherGrantCoins />
              </ProtectedRoute>
            } />
            <Route path="/app/teacher/approvals" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherRedemptions />
              </ProtectedRoute>
            } />
            <Route path="/app/teacher/assignments" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherAssignments />
              </ProtectedRoute>
            } />
            <Route path="/app/teacher/calendar" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherCalendar />
              </ProtectedRoute>
            } />
            <Route path="/app/teacher/settings" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherSettings />
              </ProtectedRoute>
            } />
            
            {/* Admin routes - protected for admins only */}
            <Route path="/app/admin" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/app/admin/school" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminSchool />
              </ProtectedRoute>
            } />
            <Route path="/app/admin/rewards" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminRewards />
              </ProtectedRoute>
            } />
            <Route path="/app/admin/users" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminUsers />
              </ProtectedRoute>
            } />
            <Route path="/app/admin/classrooms" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminClassrooms />
              </ProtectedRoute>
            } />
            <Route path="/app/admin/students" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminStudents />
              </ProtectedRoute>
            } />
            <Route path="/app/admin/audit" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminAuditLog />
              </ProtectedRoute>
            } />
            <Route path="/app/admin/settings" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminSettings />
              </ProtectedRoute>
            } />
            
            {/* Super Admin routes - protected for superadmin only */}
            <Route path="/superadmin" element={
              <ProtectedRoute allowedRoles={['superadmin']}>
                <SuperAdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/superadmin/schools" element={
              <ProtectedRoute allowedRoles={['superadmin']}>
                <SuperAdminSchools />
              </ProtectedRoute>
            } />
            <Route path="/superadmin/users" element={
              <ProtectedRoute allowedRoles={['superadmin']}>
                <SuperAdminUsers />
              </ProtectedRoute>
            } />
            <Route path="/superadmin/settings" element={
              <ProtectedRoute allowedRoles={['superadmin']}>
                <SuperAdminSettings />
              </ProtectedRoute>
            } />
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
