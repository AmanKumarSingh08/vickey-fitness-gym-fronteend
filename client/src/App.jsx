import { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import { LoginPage } from "./pages/LoginPage";
import { Sidebar } from "./components/Sidebar";
import { Topbar } from "./components/Topbar";
import { DashboardPage } from "./pages/DashboardPage";
import { MembersPage } from "./pages/MembersPage";
import { PlansPage } from "./pages/PlansPage";
import { ReportsPage } from "./pages/ReportsPage";
import { NotificationsPage } from "./pages/NotificationsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { supabase } from "./lib/supabase";
import { Loader2 } from "lucide-react";
function AppShell() {
  const { session, loading } = useAuth();
  const [page, setPage] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  useEffect(() => {
    if (!session) return;
    const loadCount = async () => {
      const { count } = await supabase.from("notifications").select("*", { count: "exact", head: true }).eq("user_id", session.user.id).eq("read", false);
      setUnreadCount(count ?? 0);
    };
    loadCount();
    const channel = supabase.channel("notifications").on("postgres_changes", { event: "*", schema: "public", table: "notifications", filter: `user_id=eq.${session.user.id}` }, loadCount).subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [session]);
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#0a0b0f]">
        <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
      </div>;
  }
  if (!session) return <LoginPage />;
  return <div className="min-h-screen flex bg-gray-50 dark:bg-[#0a0b0f]">
      <Sidebar
    current={page}
    onNavigate={setPage}
    mobileOpen={mobileOpen}
    onCloseMobile={() => setMobileOpen(false)}
    unreadCount={unreadCount}
  />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar current={page} onOpenMobile={() => setMobileOpen(true)} onNavigate={setPage} />
        <main className="flex-1 p-4 lg:p-6 overflow-x-hidden safe-bottom">
          {page === "dashboard" && <DashboardPage onNavigate={setPage} />}
          {page === "members" && <MembersPage />}
          {page === "plans" && <PlansPage />}
          {page === "reports" && <ReportsPage />}
          {page === "notifications" && <NotificationsPage />}
          {page === "settings" && <SettingsPage />}
        </main>
      </div>
    </div>;
}
function App() {
  return <AuthProvider>
      <ThemeProvider>
        <ToastProvider>
          <AppShell />
        </ToastProvider>
      </ThemeProvider>
    </AuthProvider>;
}
export {
  App as default
};
