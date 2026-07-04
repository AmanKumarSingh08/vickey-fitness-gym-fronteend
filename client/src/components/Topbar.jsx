import { Menu, Sun, Moon, Bell } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
const titles = {
  dashboard: "Dashboard",
  members: "Members",
  plans: "Membership Plans",
  reports: "Reports",
  notifications: "Notifications",
  settings: "Settings"
};
function Topbar({ current, onOpenMobile, onNavigate }) {
  const { theme, toggleTheme } = useTheme();
  return <header className="sticky top-0 z-20 h-16 glass border-b border-gray-200/60 dark:border-white/[0.06] flex items-center px-4 lg:px-6 gap-3 sm:gap-4" style={{ paddingTop: "env(safe-area-inset-top)", height: "calc(4rem + env(safe-area-inset-top))" }}>
      <button onClick={onOpenMobile} className="lg:hidden p-2 -ml-2 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-white/[0.06]">
        <Menu className="w-5 h-5" />
      </button>
      <h1 className="text-lg font-bold text-gray-900 dark:text-white">{titles[current]}</h1>

      <div className="ml-auto flex items-center gap-2">
        <button
    onClick={() => onNavigate("notifications")}
    className="relative p-2.5 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/[0.06] transition"
  >
          <Bell className="w-5 h-5" />
        </button>
        <button
    onClick={toggleTheme}
    className="p-2.5 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/[0.06] transition"
  >
          {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>
    </header>;
}
export {
  Topbar
};
