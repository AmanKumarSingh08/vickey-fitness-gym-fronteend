import { useState, useMemo } from "react";
import { Search, Plus, Pencil, Trash2, RefreshCw, ChevronLeft, ChevronRight, Users, ArrowUpDown, Eye, Phone, MapPin, Wallet, CreditCard, X, ZoomIn, Download } from "lucide-react";
import { useGymData } from "../lib/useGymData";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useTheme } from "../context/ThemeContext";
import { supabase } from "../lib/supabase";
import { getMemberStatus, statusLabel, statusColor, statusDot, formatDate, formatCurrency, initials } from "../lib/utils";
import { Button } from "../components/ui/Button";
import { Input, Select } from "../components/ui/Field";
import { Modal } from "../components/ui/Modal";
import { Badge } from "../components/ui/Badge";
import { EmptyState } from "../components/ui/EmptyState";
import { TableSkeleton } from "../components/ui/Skeleton";
import { MemberForm } from "../components/MemberForm";
import { createNotification } from "../lib/notifications";
function MembersPage() {
  const { members, plans, loading, reload } = useGymData();
  const { session } = useAuth();
  const { toast } = useToast();
  const { currency } = useTheme();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortKey, setSortKey] = useState("membership_end_date");
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [showForm, setShowForm] = useState(false);
  const [editMember, setEditMember] = useState(null);
  const [viewMember, setViewMember] = useState(null);
  const [lightboxSrc, setLightboxSrc] = useState(null);
  const [renewMember, setRenewMember] = useState(null);
  const [deleteMember, setDeleteMember] = useState(null);
  const filtered = useMemo(() => {
    let list = members.filter((m) => {
      const q = search.toLowerCase();
      const matchSearch = !q || m.full_name.toLowerCase().includes(q) || m.phone_number.includes(q);
      const matchStatus = statusFilter === "all" || getMemberStatus(m) === statusFilter;
      return matchSearch && matchStatus;
    });
    list = [...list].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") cmp = a.full_name.localeCompare(b.full_name);
      else if (sortKey === "payment_status") cmp = a.payment_status.localeCompare(b.payment_status);
      else cmp = new Date(a[sortKey]).getTime() - new Date(b[sortKey]).getTime();
      return sortDir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [members, search, statusFilter, sortKey, sortDir]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);
  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => d === "asc" ? "desc" : "asc");
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  };
  const handleDelete = async () => {
    if (!deleteMember || !session) return;
    const { error } = await supabase.from("members").delete().eq("id", deleteMember.id);
    if (error) {
      toast("error", "Delete failed", error.message);
      return;
    }
    await createNotification(session.user.id, "member_deleted", "Member Deleted", `${deleteMember.full_name} was removed`);
    toast("success", "Member Deleted", `${deleteMember.full_name} has been removed`);
    setDeleteMember(null);
    reload();
  };
  if (loading) return <div className="max-w-7xl mx-auto"><TableSkeleton /></div>;
  return <div className="max-w-7xl mx-auto space-y-4 animate-fade-in">
      {
    /* toolbar */
  }
      <div className="card p-4 flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
    value={search}
    onChange={(e) => {
      setSearch(e.target.value);
      setPage(1);
    }}
    placeholder="Search by name or phone..."
    className="w-full h-10 pl-10 pr-4 rounded-xl bg-gray-50 dark:bg-white/[0.04] border border-gray-200 dark:border-white/[0.08] text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 transition"
  />
        </div>
        <div className="flex gap-3 sm:ml-auto">
          <Select value={statusFilter} onChange={(e) => {
    setStatusFilter(e.target.value);
    setPage(1);
  }} className="max-w-[180px]">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="expiring">Expiring Soon</option>
            <option value="expired">Expired</option>
            <option value="pending">Pending Payment</option>
          </Select>
          <Button onClick={() => {
    setEditMember(null);
    setShowForm(true);
  }}>
            <Plus className="w-4 h-4" /> <span className="hidden sm:inline">Add Member</span><span className="sm:hidden">Add</span>
          </Button>
        </div>
      </div>

      {
    /* table */
  }
      {filtered.length === 0 ? <div className="card">
          <EmptyState
    icon={<Users className="w-7 h-7" />}
    label="No members"
    title={search || statusFilter !== "all" ? "No matching members" : "No members yet"}
    description={search || statusFilter !== "all" ? "Try adjusting your search or filters." : "Add your first member to get started."}
    action={<Button onClick={() => {
      setEditMember(null);
      setShowForm(true);
    }}><Plus className="w-4 h-4" /> Add Member</Button>}
  />
        </div> : <>
          {
    /* Mobile card layout */
  }
          <div className="md:hidden space-y-3">
            {pageItems.map((m) => {
    const status = getMemberStatus(m);
    const plan = plans.find((p) => p.id === m.plan_id);
    return <div key={m.id} className="card p-4">
                  <div className="flex items-start gap-3">
                    {m.photo_url ? <img src={m.photo_url} alt={m.full_name} className="w-12 h-12 rounded-full object-cover shrink-0" /> : <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-sm font-semibold shrink-0">{initials(m.full_name)}</div>}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{m.full_name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{m.phone_number}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{plan?.name ?? "No plan"}</p>
                    </div>
                    <Badge className={statusColor(status)}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusDot(status)}`} />
                      {statusLabel(status)}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200/60 dark:border-white/[0.06]">
                    <div className="text-xs">
                      <span className="text-gray-400">Ends: </span>
                      <span className="text-gray-600 dark:text-gray-300">{formatDate(m.membership_end_date)}</span>
                    </div>
                    <span className={`text-xs font-medium ${m.payment_status === "paid" ? "text-emerald-600 dark:text-emerald-400" : m.payment_status === "partial" ? "text-amber-600 dark:text-amber-400" : "text-orange-600 dark:text-orange-400"}`}>
                      {m.payment_status === "paid" ? "Paid" : m.payment_status === "partial" ? `Partial (${formatCurrency(m.remaining_amount, currency)})` : "Pending"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 mt-3 pt-3 border-t border-gray-200/60 dark:border-white/[0.06]">
                    <button onClick={() => setViewMember(m)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-white/[0.04] active:scale-95 transition"><Eye className="w-3.5 h-3.5" /> View</button>
                    <button onClick={() => {
      setEditMember(m);
      setShowForm(true);
    }} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-white/[0.04] active:scale-95 transition"><Pencil className="w-3.5 h-3.5" /> Edit</button>
                    <button onClick={() => setRenewMember(m)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 active:scale-95 transition"><RefreshCw className="w-3.5 h-3.5" /> Renew</button>
                    <button onClick={() => setDeleteMember(m)} className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 active:scale-95 transition"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>;
  })}
          </div>

          {
    /* Desktop table layout */
  }
          <div className="card overflow-hidden hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200/60 dark:border-white/[0.06] text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    <th className="text-left px-4 py-3 font-medium cursor-pointer hover:text-gray-700 dark:hover:text-gray-200" onClick={() => toggleSort("name")}>
                      <span className="inline-flex items-center gap-1">Member <ArrowUpDown className="w-3 h-3" /></span>
                    </th>
                    <th className="text-left px-4 py-3 font-medium hidden md:table-cell">Contact</th>
                    <th className="text-left px-4 py-3 font-medium cursor-pointer hover:text-gray-700 dark:hover:text-gray-200 hidden lg:table-cell" onClick={() => toggleSort("membership_end_date")}>
                      <span className="inline-flex items-center gap-1">Ends On <ArrowUpDown className="w-3 h-3" /></span>
                    </th>
                    <th className="text-left px-4 py-3 font-medium cursor-pointer hover:text-gray-700 dark:hover:text-gray-200" onClick={() => toggleSort("payment_status")}>
                      <span className="inline-flex items-center gap-1">Payment <ArrowUpDown className="w-3 h-3" /></span>
                    </th>
                    <th className="text-left px-4 py-3 font-medium">Status</th>
                    <th className="text-right px-4 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200/60 dark:divide-white/[0.04]">
                  {pageItems.map((m) => {
    const status = getMemberStatus(m);
    const plan = plans.find((p) => p.id === m.plan_id);
    return <tr key={m.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition group">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {m.photo_url ? <img src={m.photo_url} alt={m.full_name} className="w-10 h-10 rounded-full object-cover shrink-0" /> : <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-xs font-semibold shrink-0">{initials(m.full_name)}</div>}
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{m.full_name}</p>
                              <p className="text-xs text-gray-400">{plan?.name ?? "No plan"}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell">
                          <p className="text-sm text-gray-600 dark:text-gray-300">{m.phone_number}</p>
                        </td>
                        <td className="px-4 py-3 hidden lg:table-cell">
                          <p className="text-sm text-gray-600 dark:text-gray-300">{formatDate(m.membership_end_date)}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium ${m.payment_status === "paid" ? "text-emerald-600 dark:text-emerald-400" : m.payment_status === "partial" ? "text-amber-600 dark:text-amber-400" : "text-orange-600 dark:text-orange-400"}`}>
                            {m.payment_status === "paid" ? "Paid" : m.payment_status === "partial" ? `Partial (${formatCurrency(m.remaining_amount, currency)})` : "Pending"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <Badge className={statusColor(status)}>
                            <span className={`w-1.5 h-1.5 rounded-full ${statusDot(status)}`} />
                            {statusLabel(status)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1 md:opacity-0 md:group-hover:opacity-100 transition">
                            <button onClick={() => setViewMember(m)} className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-white/[0.06] hover:text-brand-500 transition" title="View"><Eye className="w-4 h-4" /></button>
                            <button onClick={() => {
      setEditMember(m);
      setShowForm(true);
    }} className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-white/[0.06] hover:text-brand-500 transition" title="Edit"><Pencil className="w-4 h-4" /></button>
                            <button onClick={() => setRenewMember(m)} className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-white/[0.06] hover:text-emerald-500 transition" title="Renew"><RefreshCw className="w-4 h-4" /></button>
                            <button onClick={() => setDeleteMember(m)} className="p-2 rounded-lg text-gray-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-500 transition" title="Delete"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>;
  })}
                </tbody>
              </table>
            </div>
          </div>

          {
    /* pagination */
  }
          <div className="card flex items-center justify-between px-4 py-3">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-white/[0.06] disabled:opacity-40 disabled:pointer-events-none transition">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs text-gray-600 dark:text-gray-300 px-2">{page} / {totalPages}</span>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-white/[0.06] disabled:opacity-40 disabled:pointer-events-none transition">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>}

      {
    /* add/edit modal */
  }
      <Modal open={showForm} onClose={() => setShowForm(false)} title={editMember ? "Edit Member" : "Add Member"} size="lg">
        <MemberForm member={editMember} plans={plans} onSaved={() => {
    setShowForm(false);
    reload();
  }} onCancel={() => setShowForm(false)} />
      </Modal>

      {
    /* view modal */
  }
      <Modal open={!!viewMember} onClose={() => setViewMember(null)} title="Member Details" size="md">
        {viewMember && <MemberDetail member={viewMember} plans={plans} currency={currency} onEdit={() => {
    setEditMember(viewMember);
    setViewMember(null);
    setShowForm(true);
  }} onRenew={() => {
    setRenewMember(viewMember);
    setViewMember(null);
  }} onPhotoClick={(src) => setLightboxSrc(src)} />}
      </Modal>

      {
    /* renew modal */
  }
      <Modal open={!!renewMember} onClose={() => setRenewMember(null)} title="Renew Membership" size="md">
        {renewMember && <RenewForm member={renewMember} plans={plans} onDone={() => {
    setRenewMember(null);
    reload();
  }} onCancel={() => setRenewMember(null)} />}
      </Modal>

      {
    /* delete confirm */
  }
      <Modal open={!!deleteMember} onClose={() => setDeleteMember(null)} title="Delete Member" size="sm">
        {deleteMember && <div className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Are you sure you want to delete <span className="font-semibold text-gray-900 dark:text-white">{deleteMember.full_name}</span>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <Button variant="danger" onClick={handleDelete} className="flex-1"><Trash2 className="w-4 h-4" /> Delete</Button>
              <Button variant="secondary" onClick={() => setDeleteMember(null)}>Cancel</Button>
            </div>
          </div>}
      </Modal>

      {
    /* Full-screen image lightbox */
  }
      {lightboxSrc && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm animate-fade-in p-4" onClick={() => setLightboxSrc(null)}>
          <button className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition z-10" onClick={(e) => {
    e.stopPropagation();
    setLightboxSrc(null);
  }}>
            <X className="w-6 h-6" />
          </button>
          <a href={lightboxSrc} download className="absolute top-4 left-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition z-10" onClick={(e) => e.stopPropagation()} title="Download">
            <Download className="w-5 h-5" />
          </a>
          <img src={lightboxSrc} alt="Member photo" className="max-w-full max-h-full object-contain rounded-lg animate-scale-in cursor-zoom-out" onClick={(e) => e.stopPropagation()} />
        </div>}
    </div>;
}
function MemberDetail({ member, plans, currency, onEdit, onRenew, onPhotoClick }) {
  const status = getMemberStatus(member);
  const plan = plans.find((p) => p.id === member.plan_id);
  return <div className="space-y-5">
      <div className="flex items-center gap-4">
        {member.photo_url ? <button onClick={() => onPhotoClick(member.photo_url)} className="relative group shrink-0">
            <img src={member.photo_url} alt={member.full_name} className="w-16 h-16 rounded-2xl object-cover transition group-hover:opacity-80" />
            <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition bg-black/30 rounded-2xl">
              <ZoomIn className="w-5 h-5 text-white" />
            </span>
          </button> : <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-lg font-semibold">{initials(member.full_name)}</div>}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{member.full_name}</h3>
          <Badge className={statusColor(status)}><span className={`w-1.5 h-1.5 rounded-full ${statusDot(status)}`} />{statusLabel(status)}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <DetailRow icon={<Phone className="w-4 h-4" />} label="Phone" value={member.phone_number} />
        <DetailRow icon={<CreditCard className="w-4 h-4" />} label="Plan" value={plan?.name ?? "No plan"} />
        <DetailRow icon={<Users className="w-4 h-4" />} label="Joined" value={formatDate(member.joining_date)} />
        <DetailRow icon={<RefreshCw className="w-4 h-4" />} label="Start" value={formatDate(member.membership_start_date)} />
        <DetailRow icon={<X className="w-4 h-4" />} label="Ends" value={formatDate(member.membership_end_date)} />
        <DetailRow icon={<Wallet className="w-4 h-4" />} label="Payment" value={`${formatCurrency(member.amount_paid, currency)} / ${formatCurrency(member.payment_amount, currency)}`} />
      </div>

      {member.address && <DetailRow icon={<MapPin className="w-4 h-4" />} label="Address" value={member.address} />}
      {member.payment_method === "upi" && member.utr_number && <DetailRow icon={<Wallet className="w-4 h-4" />} label="UTR Number" value={member.utr_number} />}
      {member.notes && <div><p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Notes</p><p className="text-sm text-gray-700 dark:text-gray-300">{member.notes}</p></div>}

      <div className="flex gap-3 pt-2">
        <Button onClick={onEdit} className="flex-1"><Pencil className="w-4 h-4" /> Edit</Button>
        <Button variant="secondary" onClick={onRenew} className="flex-1"><RefreshCw className="w-4 h-4" /> Renew</Button>
      </div>
    </div>;
}
function DetailRow({ icon, label, value }) {
  return <div className="flex items-start gap-2.5">
      <div className="text-gray-400 mt-0.5">{icon}</div>
      <div>
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-sm text-gray-900 dark:text-white">{value}</p>
      </div>
    </div>;
}
function RenewForm({ member, plans, onDone, onCancel }) {
  const { session } = useAuth();
  const { toast } = useToast();
  const { currency } = useTheme();
  const [planId, setPlanId] = useState(member.plan_id ?? "");
  const [startDate, setStartDate] = useState((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
  const [amountPaid, setAmountPaid] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [saving, setSaving] = useState(false);
  const plan = plans.find((p) => p.id === planId);
  const endDate = useMemo(() => {
    if (!plan || !startDate) return "";
    const d = new Date(startDate);
    d.setDate(d.getDate() + plan.duration_days);
    return d.toISOString().slice(0, 10);
  }, [plan, startDate]);
  const handleRenew = async () => {
    if (!session || !plan) return;
    setSaving(true);
    const remaining = Math.max(0, plan.price - amountPaid);
    const status = amountPaid >= plan.price ? "paid" : amountPaid > 0 ? "partial" : "pending";
    const { error } = await supabase.from("members").update({
      plan_id: planId,
      membership_start_date: startDate,
      membership_end_date: endDate,
      payment_amount: plan.price,
      amount_paid: amountPaid,
      remaining_amount: remaining,
      payment_status: status,
      payment_method: paymentMethod
    }).eq("id", member.id);
    if (error) {
      toast("error", "Renewal failed", error.message);
    } else {
      await createNotification(session.user.id, "membership_renewed", "Membership Renewed", `${member.full_name}'s membership renewed for ${plan.duration_days} days`, member.id);
      if (status === "paid") await createNotification(session.user.id, "payment_received", "Payment Received", `${formatCurrency(amountPaid, currency)} received from ${member.full_name}`, member.id);
      toast("success", "Membership Renewed", `${member.full_name}'s membership has been renewed`);
      onDone();
    }
    setSaving(false);
  };
  return <div className="space-y-4">
      <div className="bg-brand-50 dark:bg-brand-500/10 rounded-xl p-3 text-sm text-brand-700 dark:text-brand-300">
        Renewing <span className="font-semibold">{member.full_name}</span>
      </div>
      <Select label="Membership Plan" value={planId} onChange={(e) => setPlanId(e.target.value)}>
        <option value="">Select a plan</option>
        {plans.map((p) => <option key={p.id} value={p.id}>{p.name} — {formatCurrency(p.price, currency)} ({p.duration_days}d)</option>)}
      </Select>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Start Date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        <div>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">End Date</label>
          <div className="h-11 px-3.5 flex items-center rounded-xl bg-gray-50 dark:bg-white/[0.04] border border-gray-200 dark:border-white/[0.08] text-sm text-gray-500">{endDate ? formatDate(endDate) : "\u2014"}</div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Amount Paid" type="number" value={amountPaid} onChange={(e) => setAmountPaid(Number(e.target.value))} />
        <Select label="Payment Method" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
          <option value="cash">Cash</option>
          <option value="upi">UPI</option>
        </Select>
      </div>
      <div className="flex gap-3 pt-2">
        <Button onClick={handleRenew} disabled={saving || !planId} className="flex-1"><RefreshCw className="w-4 h-4" /> {saving ? "Renewing..." : "Renew Membership"}</Button>
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </div>;
}
export {
  MembersPage
};
