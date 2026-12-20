import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import { useAuth } from "./store/Auth";
import { Loading, ErrorState } from "./components/UI";
import Shell from "./layouts/Shell";
import AdminShell from "./layouts/AdminShell";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import { Courses, CourseEditor, CourseDetail } from "./pages/Courses";
import Lectures from "./pages/Lectures";
import Upload from "./pages/Upload";
import Processing from "./pages/Processing";
import Lecture from "./pages/Lecture";
import { Quizzes, QuizPlayer, QuizResult } from "./pages/Quizzes";
import { Flashcards, Progress, GlobalSearch } from "./pages/Study";
import { Settings, Onboarding, Admin } from "./pages/Settings";
function Protected() {
  const { user, loading, error } = useAuth();
  if (loading) return <Loading />;
  if (error && error.response?.status !== 401)
    return <ErrorState error={error} retry={() => window.location.reload()} />;
  if (!user) return <Navigate to="/login" replace />;
  return user.role === "admin" ? <Navigate to="/admin" replace /> : <Outlet />;
}
function ProtectedAdmin() {
  const { user, loading, error } = useAuth();
  if (loading) return <Loading />;
  if (error && error.response?.status !== 401)
    return <ErrorState error={error} retry={() => window.location.reload()} />;
  if (!user) return <Navigate to="/admin/login" replace />;
  return user.role === "admin" ? <Outlet /> : <Navigate to="/dashboard" replace />;
}
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route
          path="/admin/login"
          element={<Auth key="admin-login" mode="admin-login" />}
        />
        {["login", "register", "forgot-password", "reset-password"].map(
          (mode) => (
            <Route
              path={`/${mode}`}
              key={mode}
              element={<Auth key={mode} mode={mode} />}
            />
          ),
        )}
        <Route element={<Protected />}>
          <Route path="/onboarding" element={<Onboarding />} />
          <Route element={<Shell />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/new" element={<CourseEditor />} />
            <Route path="/courses/:id" element={<CourseDetail />} />
            <Route path="/courses/:id/edit" element={<CourseEditor />} />
            <Route path="/lectures" element={<Lectures />} />
            <Route path="/upload" element={<Upload />} />
            <Route path="/lectures/:id" element={<Lecture />} />
            <Route path="/lectures/:id/processing" element={<Processing />} />
            <Route path="/quizzes" element={<Quizzes />} />
            <Route path="/quizzes/:id" element={<QuizPlayer />} />
            <Route path="/attempts/:id" element={<QuizResult />} />
            <Route path="/flashcards" element={<Flashcards />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/search" element={<GlobalSearch />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>
        <Route element={<ProtectedAdmin />}>
          <Route element={<AdminShell />}>
            <Route path="/admin" element={<Admin />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
