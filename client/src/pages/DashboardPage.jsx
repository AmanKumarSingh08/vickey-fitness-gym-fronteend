import { useMemo } from "react";
import { Users, UserCheck, UserX, Clock, Wallet, CalendarPlus, TrendingUp, TrendingDown, DollarSign, UserPlus, RefreshCw, FileBarChart, ArrowRight, Bell } from "lucide-react";
import { useGymData } from "../lib/useGymData";
import { useTheme } from "../context/ThemeContext";
import { getMemberStatus, statusLabel, statusColor, statusDot, formatDate, formatCurrency, formatRelativeTime, initials } from "../lib/utils";
import { StatCardSkeleton, TableSkeleton, Skeleton } from "../components/ui/Skeleton";
import { EmptyState } from "../components/ui/EmptyState";
import { BarChart, DonutChart } from "../components/Charts";
function DashboardPage({ onNavigate }) {
  const { members, plans, notifications, loading } = useGymData();
  const { currency } = useTheme();
  const stats = useMemo(() => {
    const today = /* @__PURE__ */ new Date();
    today.setHours(0, 0, 0, 0);
    const thisMonth = today.getMonth();
    const thisYear = today.getFullYear();
    const lastMonth = new Date(thisYear, thisMonth - 1, 1);
    const lastMonthEnd = new Date(thisYear, thisMonth, 0);
    let active = 0, expired = 0, expiring = 0, pending = 0, todayJoin = 0;
    let monthRevenue = 0, lastMonthRevenue = 0, totalRevenue = 0;
    for (const m of members) {
      const status = getMemberStatus(m);
      if (status === "active") active++;
      if (status === "expired") expired++;
      if (status === "expiring") expiring++;
      if (status === "pending") pending++;
      const joinDate = new Date(m.joining_date);
      if (joinDate.toDateString() === today.toDateString()) todayJoin++;
      const created = new Date(m.created_at);
      if (created.getMonth() === thisMonth && created.getFullYear() === thisYear) monthRevenue += m.amount_paid;
      if (created >= lastMonth && created <= lastMonthEnd) lastMonthRevenue += m.amount_paid;
      totalRevenue += m.amount_paid;
    }
    return {
      total: members.length,
      active,
      expired,
      expiring,
      pending,
      todayJoin,
      monthRevenue,
      lastMonthRevenue,
      totalRevenue
    };
  }, [members]);
  const revenueChart = useMemo(() => {
    const now = /* @__PURE__ */ new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = d.toLocaleDateString("en", { month: "short" });
      const value = members.filter((m) => {
        const c = new Date(m.created_at);
        return c.getMonth() === d.getMonth() && c.getFullYear() === d.getFullYear();
      }).reduce((s, m) => s + m.amount_paid, 0);
      months.push({ label, value });
    }
    return months;
  }, [members]);
  const membershipChart = useMemo(() => {
    const counts = {};
    for (const m of members) {
      const plan = plans.find((p) => p.id === m.plan_id);
      const name = plan?.name ?? "No Plan";
      counts[name] = (counts[name] ?? 0) + 1;
    }
    const colors = ["#329dff", "#f59e0b", "#10b981", "#8b5cf6", "#ec4899", "#06b6d4"];
    return Object.entries(counts).map(([label, value], i) => ({ label, value, color: colors[i % colors.length] }));
  }, [members, plans]);
  const recentMembers = members.slice(0, 5);
  const recentNotifications = notifications.slice(0, 4);
  if (loading) {
    return <div className="space-y-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <StatCardSkeleton key={i} />)}
        </div>
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2"><Skeleton className="h-64 w-full" /></div>
          <Skeleton className="h-64 w-full" />
        </div>
        <TableSkeleton />
      </div>;
  }
  const cards = [
    { label: "Total Members", value: stats.total, icon: Users, color: "text-brand-500", bg: "bg-brand-500/10" },
    { label: "Active Members", value: stats.active, icon: UserCheck, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Expired Members", value: stats.expired, icon: UserX, color: "text-rose-500", bg: "bg-rose-500/10" },
    { label: "Expiring Soon", value: stats.expiring, icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10" },
    { label: "Pending Payments", value: stats.pending, icon: Wallet, color: "text-orange-500", bg: "bg-orange-500/10" },
    { label: "Today's Joinings", value: stats.todayJoin, icon: CalendarPlus, color: "text-cyan-500", bg: "bg-cyan-500/10" },
    { label: "This Month Revenue", value: formatCurrency(stats.monthRevenue, currency), icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Prev. Month Revenue", value: formatCurrency(stats.lastMonthRevenue, currency), icon: TrendingDown, color: "text-gray-500", bg: "bg-gray-500/10" }
  ];
  return <div className="space-y-4 sm:space-y-6 max-w-7xl mx-auto animate-fade-in">
      {
    /* stat cards */
  }
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {cards.map((c) => {
    const Icon = c.icon;
    return <div key={c.label} className="card p-4 sm:p-5 hover:shadow-glow transition-shadow duration-300">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl ${c.bg} flex items-center justify-center`}>
                  <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${c.color}`} />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white truncate">{c.value}</p>
              <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 mt-1 leading-tight">{c.label}</p>
            </div>;
  })}
      </div>

      {
    /* total revenue banner */
  }
      <div className="card p-6 bg-gradient-to-br from-brand-600 to-brand-800 border-0 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-brand-100">Total Revenue</p>
            <p className="text-3xl font-bold mt-1">{formatCurrency(stats.totalRevenue, currency)}</p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center">
            <DollarSign className="w-7 h-7" />
          </div>
        </div>
      </div>

      {
    /* charts */
  }
      <div className="grid lg:grid-cols-3 gap-3 sm:gap-4">
        <div className="card p-4 sm:p-6 lg:col-span-2">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">Revenue Overview</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">Last 6 months</p>
          <BarChart data={revenueChart} />
        </div>
        <div className="card p-4 sm:p-6">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">Membership Distribution</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">By plan</p>
          {membershipChart.length > 0 ? <div className="overflow-x-auto"><DonutChart data={membershipChart} /></div> : <div className="h-[160px] flex items-center justify-center text-sm text-gray-400">No data yet</div>}
        </div>
      </div>

      {
    /* quick actions */
  }
      <div className="card p-4 sm:p-6">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button onClick={() => onNavigate("members")} className="flex items-center gap-3 p-4 rounded-xl bg-brand-50 dark:bg-brand-500/10 hover:bg-brand-100 dark:hover:bg-brand-500/20 transition group">
            <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center"><UserPlus className="w-5 h-5 text-white" /></div>
            <div className="text-left"><p className="text-sm font-semibold text-gray-900 dark:text-white">Add Member</p><p className="text-xs text-gray-500">Register a new member</p></div>
            <ArrowRight className="w-4 h-4 text-gray-400 ml-auto group-hover:translate-x-1 transition" />
          </button>
          <button onClick={() => onNavigate("members")} className="flex items-center gap-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition group">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center"><RefreshCw className="w-5 h-5 text-white" /></div>
            <div className="text-left"><p className="text-sm font-semibold text-gray-900 dark:text-white">Renew Membership</p><p className="text-xs text-gray-500">Extend a member's plan</p></div>
            <ArrowRight className="w-4 h-4 text-gray-400 ml-auto group-hover:translate-x-1 transition" />
          </button>
          <button onClick={() => onNavigate("reports")} className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100 dark:hover:bg-amber-500/20 transition group">
            <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center"><FileBarChart className="w-5 h-5 text-white" /></div>
            <div className="text-left"><p className="text-sm font-semibold text-gray-900 dark:text-white">Open Reports</p><p className="text-xs text-gray-500">View analytics & export</p></div>
            <ArrowRight className="w-4 h-4 text-gray-400 ml-auto group-hover:translate-x-1 transition" />
          </button>
        </div>
      </div>

      {
    /* recent members + notifications */
  }
      <div className="grid lg:grid-cols-3 gap-3 sm:gap-4">
        <div className="card lg:col-span-2 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200/60 dark:border-white/[0.06]">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Recent Members</h3>
            <button onClick={() => onNavigate("members")} className="text-xs text-brand-500 hover:text-brand-600 font-medium flex items-center gap-1">View all <ArrowRight className="w-3 h-3" /></button>
          </div>
          {recentMembers.length === 0 ? <EmptyState icon={<Users className="w-7 h-7" />} label="No members" title="No members yet" description="Add your first member to see them here." /> : <div className="divide-y divide-gray-200/60 dark:divide-white/[0.04]">
              {recentMembers.map((m) => {
    const status = getMemberStatus(m);
    return <div key={m.id} className="flex items-center gap-3 px-6 py-3.5 hover:bg-gray-50 dark:hover:bg-white/[0.02] transition">
                    {m.photo_url ? <img src={m.photo_url} alt={m.full_name} className="w-10 h-10 rounded-full object-cover" /> : <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-xs font-semibold">{initials(m.full_name)}</div>}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{m.full_name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{m.phone_number}</p>
                    </div>
                    <span className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusColor(status)}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusDot(status)}`} />
                      {statusLabel(status)}
                    </span>
                    <span className="text-xs text-gray-400 hidden md:block">{formatDate(m.membership_end_date)}</span>
                  </div>;
  })}
            </div>}
        </div>

        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200/60 dark:border-white/[0.06]">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Latest Notifications</h3>
            <button onClick={() => onNavigate("notifications")} className="text-xs text-brand-500 hover:text-brand-600 font-medium">View all</button>
          </div>
          {recentNotifications.length === 0 ? <EmptyState icon={<Bell className="w-7 h-7" />} label="No notifications" title="All caught up" /> : <div className="divide-y divide-gray-200/60 dark:divide-white/[0.04]">
              {recentNotifications.map((n) => <div key={n.id} className="px-6 py-3.5">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{n.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{n.message}</p>
                  <p className="text-[10px] text-gray-400 mt-1">{formatRelativeTime(n.created_at)}</p>
                </div>)}
            </div>}
        </div>
      </div>
    </div>;
}
export {
  DashboardPage
};
