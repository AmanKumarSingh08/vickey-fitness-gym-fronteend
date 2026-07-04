function getMemberStatus(member) {
  const today = /* @__PURE__ */ new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(member.membership_end_date);
  const diffDays = Math.ceil((end.getTime() - today.getTime()) / (1e3 * 60 * 60 * 24));
  if (member.payment_status === "pending") return "pending";
  if (diffDays < 0) return "expired";
  if (diffDays <= 7) return "expiring";
  return "active";
}
function statusLabel(status) {
  switch (status) {
    case "active":
      return "Active";
    case "expiring":
      return "Expiring Soon";
    case "expired":
      return "Expired";
    case "pending":
      return "Pending Payment";
  }
}
function statusColor(status) {
  switch (status) {
    case "active":
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400";
    case "expiring":
      return "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400";
    case "expired":
      return "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400";
    case "pending":
      return "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400";
  }
}
function statusDot(status) {
  switch (status) {
    case "active":
      return "bg-emerald-500";
    case "expiring":
      return "bg-amber-500";
    case "expired":
      return "bg-rose-500";
    case "pending":
      return "bg-orange-500";
  }
}
function formatDate(dateStr) {
  if (!dateStr) return "\u2014";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
function formatCurrency(amount, currency = "\u20B9") {
  return `${currency}${(amount || 0).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}
function formatRelativeTime(dateStr) {
  const now = /* @__PURE__ */ new Date();
  const d = new Date(dateStr);
  const diff = Math.floor((now.getTime() - d.getTime()) / 1e3);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}
function daysUntil(dateStr) {
  const today = /* @__PURE__ */ new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(dateStr);
  return Math.ceil((end.getTime() - today.getTime()) / (1e3 * 60 * 60 * 24));
}
function initials(name) {
  return name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
}
export {
  daysUntil,
  formatCurrency,
  formatDate,
  formatRelativeTime,
  getMemberStatus,
  initials,
  statusColor,
  statusDot,
  statusLabel
};
