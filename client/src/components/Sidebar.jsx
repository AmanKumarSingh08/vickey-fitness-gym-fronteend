import { LayoutDashboard, Users, CreditCard, FileBarChart, Bell, Settings, LogOut, Dumbbell, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
const navItems = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "members", label: "Members", icon: Users },
  { key: "plans", label: "Membership Plans", icon: CreditCard },
  { key: "reports", label: "Reports", icon: FileBarChart },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "settings", label: "Settings", icon: Settings }
];
function Sidebar({ current, onNavigate, mobileOpen, onCloseMobile, unreadCount }) {
  const { signOut } = useAuth();
  const { settings } = useTheme();
  return <>
      {
    /* mobile overlay */
  }
      {mobileOpen && <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 lg:hidden" onClick={onCloseMobile} />}

      <aside className={`fixed lg:sticky top-0 left-0 h-screen w-64 z-40 flex flex-col glass border-r border-gray-200/60 dark:border-white/[0.06] transition-transform duration-300 ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        {
    /* brand */
  }
        <div className="flex items-center gap-3 px-5 h-16 border-b border-gray-200/60 dark:border-white/[0.06]">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shrink-0">
            {settings?.logo_url ? <img src={settings.logo_url} alt="logo" className="w-full h-full rounded-xl object-cover" /> : <Dumbbell className="w-5 h-5 text-white" />}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{settings?.gym_name ?? "Vickey Fitness"}</p>
            <p className="text-[10px] text-gray-500 dark:text-gray-500">Owner Dashboard</p>
          </div>
          <button onClick={onCloseMobile} className="ml-auto lg:hidden text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {
    /* nav */
  }
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
    const active = current === item.key;
    const Icon = item.icon;
    return <button
      key={item.key}
      onClick={() => {
        onNavigate(item.key);
        onCloseMobile();
      }}
      className={`w-full flex items-center gap-3 px-3 h-11 rounded-xl text-sm font-medium transition-all duration-200 group relative ${active ? "bg-brand-600 text-white shadow-soft" : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/[0.06] hover:text-gray-900 dark:hover:text-white"}`}
    >
                <Icon className={`w-5 h-5 shrink-0 ${active ? "" : "text-gray-400 dark:text-gray-500 group-hover:text-brand-500"}`} />
                <span className="flex-1 text-left">{item.label}</span>
                {item.key === "notifications" && unreadCount > 0 && <span className="bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>}
              </button>;
  })}
        </nav>

        {
    /* logout */
  }
        <div className="p-3 border-t border-gray-200/60 dark:border-white/[0.06]">
          <button
    onClick={signOut}
    className="w-full flex items-center gap-3 px-3 h-11 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 transition"
  >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>
    </>;
}
export {
  Sidebar
};
