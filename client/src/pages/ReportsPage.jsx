import { useMemo, useState } from "react";
import { FileBarChart, Download, FileText, TrendingUp, UserX, UserCheck, Wallet, DollarSign } from "lucide-react";
import { useGymData } from "../lib/useGymData";
import { useTheme } from "../context/ThemeContext";
import { getMemberStatus, formatDate, formatCurrency } from "../lib/utils";
import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";
import { BarChart } from "../components/Charts";
function ReportsPage() {
  const { members, plans, loading } = useGymData();
  const { currency, settings } = useTheme();
  const [year, setYear] = useState((/* @__PURE__ */ new Date()).getFullYear());
  const data = useMemo(() => {
    let active = 0, expired = 0, expiring = 0, pending = 0;
    let totalRevenue = 0, yearRevenue = 0, monthRevenue = 0;
    const planRevenue = {};
    const planMembers = {};
    const monthlyRevenue = [];
    const now = /* @__PURE__ */ new Date();
    for (let i = 0; i < 12; i++) {
      const d = new Date(year, i, 1);
      const label = d.toLocaleDateString("en", { month: "short" });
      const value = members.filter((m) => {
        const c = new Date(m.created_at);
        return c.getMonth() === i && c.getFullYear() === year;
      }).reduce((s, m) => s + m.amount_paid, 0);
      monthlyRevenue.push({ label, value });
      yearRevenue += value;
      if (d.getMonth() === now.getMonth()) monthRevenue = value;
    }
    for (const m of members) {
      const status = getMemberStatus(m);
      if (status === "active") active++;
      if (status === "expired") expired++;
      if (status === "expiring") expiring++;
      if (status === "pending") pending++;
      totalRevenue += m.amount_paid;
      const plan = plans.find((p) => p.id === m.plan_id);
      const name = plan?.name ?? "No Plan";
      planRevenue[name] = (planRevenue[name] ?? 0) + m.amount_paid;
      planMembers[name] = (planMembers[name] ?? 0) + 1;
    }
    return { active, expired, expiring, pending, totalRevenue, yearRevenue, monthRevenue, monthlyRevenue, planRevenue, planMembers };
  }, [members, plans, year]);
  const exportCSV = () => {
    const rows = [
      ["Member", "Phone", "Plan", "Joining Date", "Start Date", "End Date", "Payment Amount", "Amount Paid", "Remaining", "Status", "Payment Method"],
      ...members.map((m) => {
        const plan = plans.find((p) => p.id === m.plan_id);
        return [
          m.full_name,
          m.phone_number,
          plan?.name ?? "",
          m.joining_date,
          m.membership_start_date,
          m.membership_end_date,
          m.payment_amount,
          m.amount_paid,
          m.remaining_amount,
          getMemberStatus(m),
          m.payment_method
        ].join(",");
      })
    ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vickey-fitness-members-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const exportPDF = () => {
    const gymName = settings?.gym_name ?? "Vickey Fitness";
    const win = window.open("", "_blank");
    if (!win) return;
    const html = `
      <html><head><title>${gymName} \u2014 Report</title>
      <style>
        body { font-family: Inter, Arial, sans-serif; padding: 40px; color: #1a1a1a; }
        h1 { font-size: 24px; margin-bottom: 4px; }
        .sub { color: #666; font-size: 13px; margin-bottom: 24px; }
        .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
        .stat { border: 1px solid #e5e5e5; border-radius: 12px; padding: 16px; }
        .stat .label { font-size: 11px; color: #888; text-transform: uppercase; }
        .stat .value { font-size: 20px; font-weight: 700; margin-top: 4px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th { text-align: left; padding: 8px; border-bottom: 2px solid #e5e5e5; color: #666; text-transform: uppercase; font-size: 10px; }
        td { padding: 8px; border-bottom: 1px solid #f0f0f0; }
        .footer { margin-top: 32px; font-size: 11px; color: #999; text-align: center; }
      </style></head><body>
      <h1>${gymName}</h1>
      <div class="sub">Members Report \xB7 Generated on ${(/* @__PURE__ */ new Date()).toLocaleString()}</div>
      <div class="stats">
        <div class="stat"><div class="label">Total Members</div><div class="value">${members.length}</div></div>
        <div class="stat"><div class="label">Active</div><div class="value">${data.active}</div></div>
        <div class="stat"><div class="label">Expired</div><div class="value">${data.expired}</div></div>
        <div class="stat"><div class="label">Total Revenue</div><div class="value">${formatCurrency(data.totalRevenue, currency)}</div></div>
      </div>
      <table>
        <thead><tr><th>Name</th><th>Phone</th><th>Plan</th><th>End Date</th><th>Paid</th><th>Status</th></tr></thead>
        <tbody>
          ${members.map((m) => {
      const plan = plans.find((p) => p.id === m.plan_id);
      return `<tr><td>${m.full_name}</td><td>${m.phone_number}</td><td>${plan?.name ?? "\u2014"}</td><td>${formatDate(m.membership_end_date)}</td><td>${formatCurrency(m.amount_paid, currency)}</td><td>${getMemberStatus(m)}</td></tr>`;
    }).join("")}
        </tbody>
      </table>
      <div class="footer">${gymName} \xB7 Generated by Vickey Fitness Management System</div>
      </body></html>`;
    win.document.write(html);
    win.document.close();
    setTimeout(() => win.print(), 500);
  };
  if (loading) {
    return <div className="max-w-7xl mx-auto space-y-4"><Skeleton className="h-96 w-full" /></div>;
  }
  const cards = [
    { label: "Monthly Revenue", value: formatCurrency(data.monthRevenue, currency), icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: `${year} Revenue`, value: formatCurrency(data.yearRevenue, currency), icon: DollarSign, color: "text-brand-500", bg: "bg-brand-500/10" },
    { label: "Active Members", value: data.active, icon: UserCheck, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Expired Members", value: data.expired, icon: UserX, color: "text-rose-500", bg: "bg-rose-500/10" },
    { label: "Pending Payments", value: data.pending, icon: Wallet, color: "text-orange-500", bg: "bg-orange-500/10" },
    { label: "Total Revenue", value: formatCurrency(data.totalRevenue, currency), icon: DollarSign, color: "text-brand-500", bg: "bg-brand-500/10" }
  ];
  return <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6 animate-fade-in">
      {
    /* export bar */
  }
      <div className="card p-4 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <FileBarChart className="w-5 h-5 text-brand-500" />
          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">Reports & Analytics</p>
            <p className="text-xs text-gray-500">Export your gym data</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportCSV}><Download className="w-4 h-4" /> CSV</Button>
          <Button variant="outline" size="sm" onClick={exportPDF}><FileText className="w-4 h-4" /> PDF</Button>
        </div>
      </div>

      {
    /* stat cards */
  }
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {cards.map((c) => {
    const Icon = c.icon;
    return <div key={c.label} className="card p-4 sm:p-5">
              <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl ${c.bg} flex items-center justify-center mb-3`}>
                <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${c.color}`} />
              </div>
              <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white truncate">{c.value}</p>
              <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 mt-1 leading-tight">{c.label}</p>
            </div>;
  })}
      </div>

      {
    /* monthly revenue chart */
  }
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Monthly Revenue — {year}</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">Revenue collected per month</p>
          </div>
          <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="h-9 px-3 rounded-lg bg-gray-50 dark:bg-white/[0.04] border border-gray-200 dark:border-white/[0.08] text-sm text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500/40">
            {[(/* @__PURE__ */ new Date()).getFullYear(), (/* @__PURE__ */ new Date()).getFullYear() - 1].map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <BarChart data={data.monthlyRevenue} height={220} />
      </div>

      {
    /* revenue by plan */
  }
      <div className="card p-6">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Revenue by Membership Plan</h3>
        {Object.keys(data.planRevenue).length === 0 ? <p className="text-sm text-gray-400 py-8 text-center">No revenue data yet</p> : <div className="space-y-3">
            {Object.entries(data.planRevenue).map(([name, rev]) => {
    const max = Math.max(...Object.values(data.planRevenue), 1);
    return <div key={name}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm text-gray-700 dark:text-gray-300">{name} <span className="text-xs text-gray-400">({data.planMembers[name]} members)</span></span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(rev, currency)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-100 dark:bg-white/[0.04] overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-600 transition-all duration-500" style={{ width: `${rev / max * 100}%` }} />
                  </div>
                </div>;
  })}
          </div>}
      </div>

      {
    /* members table summary */
  }
      <div className="card overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-gray-200/60 dark:border-white/[0.06]">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Members Summary</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px]">
            <thead>
              <tr className="border-b border-gray-200/60 dark:border-white/[0.06] text-xs text-gray-500 uppercase tracking-wider">
                <th className="text-left px-6 py-3 font-medium">Member</th>
                <th className="text-left px-6 py-3 font-medium hidden md:table-cell">Plan</th>
                <th className="text-left px-6 py-3 font-medium hidden lg:table-cell">End Date</th>
                <th className="text-left px-6 py-3 font-medium">Paid</th>
                <th className="text-left px-6 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200/60 dark:divide-white/[0.04]">
              {members.slice(0, 20).map((m) => {
    const plan = plans.find((p) => p.id === m.plan_id);
    const status = getMemberStatus(m);
    return <tr key={m.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition">
                    <td className="px-6 py-3 text-sm font-medium text-gray-900 dark:text-white">{m.full_name}</td>
                    <td className="px-6 py-3 text-sm text-gray-600 dark:text-gray-300 hidden md:table-cell">{plan?.name ?? "\u2014"}</td>
                    <td className="px-6 py-3 text-sm text-gray-600 dark:text-gray-300 hidden lg:table-cell">{formatDate(m.membership_end_date)}</td>
                    <td className="px-6 py-3 text-sm text-gray-600 dark:text-gray-300">{formatCurrency(m.amount_paid, currency)}</td>
                    <td className="px-6 py-3 text-sm capitalize text-gray-600 dark:text-gray-300">{status}</td>
                  </tr>;
  })}
            </tbody>
          </table>
        </div>
      </div>
    </div>;
}
export {
  ReportsPage
};
