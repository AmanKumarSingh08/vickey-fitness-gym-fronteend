import { useMemo } from "react";
import { Bell, UserPlus, UserX, Pencil, Wallet, Clock, RefreshCw, CheckCheck, Trash2 } from "lucide-react";
import { useGymData } from "../lib/useGymData";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { supabase } from "../lib/supabase";
import { formatRelativeTime, formatDate } from "../lib/utils";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Skeleton } from "../components/ui/Skeleton";
const typeIcons = {
  member_added: { icon: UserPlus, color: "text-brand-500", bg: "bg-brand-500/10" },
  member_updated: { icon: Pencil, color: "text-cyan-500", bg: "bg-cyan-500/10" },
  member_deleted: { icon: UserX, color: "text-rose-500", bg: "bg-rose-500/10" },
  payment_received: { icon: Wallet, color: "text-emerald-500", bg: "bg-emerald-500/10" },
  payment_pending: { icon: Clock, color: "text-orange-500", bg: "bg-orange-500/10" },
  membership_expiring: { icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10" },
  membership_expired: { icon: UserX, color: "text-rose-500", bg: "bg-rose-500/10" },
  membership_renewed: { icon: RefreshCw, color: "text-emerald-500", bg: "bg-emerald-500/10" }
};
function NotificationsPage() {
  const { notifications, loading, reload } = useGymData();
  const { session } = useAuth();
  const { toast } = useToast();
  const grouped = useMemo(() => {
    const groups = {};
    for (const n of notifications) {
      const date = new Date(n.created_at).toDateString();
      (groups[date] ??= []).push(n);
    }
    return Object.entries(groups);
  }, [notifications]);
  const markAllRead = async () => {
    if (!session) return;
    const { error } = await supabase.from("notifications").update({ read: true }).eq("user_id", session.user.id).eq("read", false);
    if (error) {
      toast("error", "Failed", error.message);
      return;
    }
    toast("success", "All marked as read");
    reload();
  };
  const clearAll = async () => {
    if (!session) return;
    const { error } = await supabase.from("notifications").delete().eq("user_id", session.user.id);
    if (error) {
      toast("error", "Failed", error.message);
      return;
    }
    toast("success", "Notifications cleared");
    reload();
  };
  if (loading) {
    return <div className="max-w-3xl mx-auto space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>;
  }
  const unread = notifications.filter((n) => !n.read).length;
  return <div className="max-w-3xl mx-auto space-y-4 animate-fade-in">
      <div className="card p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5 text-brand-500" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{notifications.length} notifications</p>
            <p className="text-xs text-gray-500">{unread} unread</p>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          {unread > 0 && <Button variant="outline" size="sm" onClick={markAllRead}><CheckCheck className="w-4 h-4" /> <span className="hidden sm:inline">Mark all read</span></Button>}
          {notifications.length > 0 && <Button variant="ghost" size="sm" onClick={clearAll}><Trash2 className="w-4 h-4" /> <span className="hidden sm:inline">Clear all</span></Button>}
        </div>
      </div>

      {notifications.length === 0 ? <div className="card">
          <EmptyState icon={<Bell className="w-7 h-7" />} label="Empty" title="No notifications" description="Notifications about members, payments, and memberships will appear here." />
        </div> : grouped.map(([date, items]) => <div key={date}>
            <p className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2 px-1">
              {new Date(date).toDateString() === (/* @__PURE__ */ new Date()).toDateString() ? "Today" : formatDate(date)}
            </p>
            <div className="card overflow-hidden">
              <div className="divide-y divide-gray-200/60 dark:divide-white/[0.04]">
                {items.map((n) => {
    const cfg = typeIcons[n.type] ?? { icon: Bell, color: "text-gray-500", bg: "bg-gray-500/10" };
    const Icon = cfg.icon;
    return <div key={n.id} className={`flex items-start gap-3 px-5 py-4 ${!n.read ? "bg-brand-50/50 dark:bg-brand-500/[0.04]" : ""}`}>
                      <div className={`w-9 h-9 rounded-xl ${cfg.bg} flex items-center justify-center shrink-0`}>
                        <Icon className={`w-4 h-4 ${cfg.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{n.title}</p>
                          {!n.read && <span className="w-2 h-2 rounded-full bg-brand-500 shrink-0" />}
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{n.message}</p>
                        <p className="text-[10px] text-gray-400 mt-1">{formatRelativeTime(n.created_at)}</p>
                      </div>
                    </div>;
  })}
              </div>
            </div>
          </div>)}
    </div>;
}
export {
  NotificationsPage
};
