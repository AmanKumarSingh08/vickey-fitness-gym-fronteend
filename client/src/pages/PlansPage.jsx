import { useState } from "react";
import { Plus, Pencil, Trash2, CreditCard, Loader2, Calendar, DollarSign } from "lucide-react";
import { useGymData } from "../lib/useGymData";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useTheme } from "../context/ThemeContext";
import { supabase } from "../lib/supabase";
import { Button } from "../components/ui/Button";
import { Input, Textarea } from "../components/ui/Field";
import { Modal } from "../components/ui/Modal";
import { EmptyState } from "../components/ui/EmptyState";
import { Skeleton } from "../components/ui/Skeleton";
import { formatCurrency } from "../lib/utils";
function PlansPage() {
  const { plans, members, loading, reload } = useGymData();
  const { session } = useAuth();
  const { toast } = useToast();
  const { currency } = useTheme();
  const [showForm, setShowForm] = useState(false);
  const [editPlan, setEditPlan] = useState(null);
  const [deletePlan, setDeletePlan] = useState(null);
  const memberCount = (planId) => members.filter((m) => m.plan_id === planId).length;
  const handleDelete = async () => {
    if (!deletePlan || !session) return;
    const { error } = await supabase.from("membership_plans").delete().eq("id", deletePlan.id);
    if (error) {
      toast("error", "Delete failed", error.message);
      return;
    }
    toast("success", "Plan Deleted", `${deletePlan.name} has been removed`);
    setDeletePlan(null);
    reload();
  };
  if (loading) {
    return <div className="max-w-7xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48 w-full" />)}
      </div>;
  }
  return <div className="max-w-7xl mx-auto space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500 dark:text-gray-400">{plans.length} {plans.length === 1 ? "plan" : "plans"}</p>
        <Button onClick={() => {
    setEditPlan(null);
    setShowForm(true);
  }}><Plus className="w-4 h-4" /> <span className="hidden sm:inline">New Plan</span><span className="sm:hidden">New</span></Button>
      </div>

      {plans.length === 0 ? <div className="card">
          <EmptyState
    icon={<CreditCard className="w-7 h-7" />}
    label="No plans"
    title="No membership plans yet"
    description="Create plans that members can subscribe to. The dashboard uses these automatically."
    action={<Button onClick={() => {
      setEditPlan(null);
      setShowForm(true);
    }}><Plus className="w-4 h-4" /> New Plan</Button>}
  />
        </div> : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {plans.map((p) => <div key={p.id} className="card p-4 sm:p-5 group hover:shadow-glow transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-white" />
                </div>
                <div className="flex gap-1 sm:opacity-0 sm:group-hover:opacity-100 transition">
                  <button onClick={() => {
    setEditPlan(p);
    setShowForm(true);
  }} className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-white/[0.06] hover:text-brand-500 transition"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => setDeletePlan(p)} className="p-2 rounded-lg text-gray-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-500 transition"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">{p.name}</h3>
              <p className="text-2xl font-bold text-brand-600 dark:text-brand-400 mt-2">{formatCurrency(p.price, currency)}</p>
              <div className="flex items-center gap-4 mt-3 text-xs text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {p.duration_days} days</span>
                <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> {memberCount(p.id)} members</span>
              </div>
              {p.description && <p className="text-sm text-gray-500 dark:text-gray-400 mt-3 line-clamp-2">{p.description}</p>}
            </div>)}
        </div>}

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editPlan ? "Edit Plan" : "New Plan"} size="sm">
        <PlanForm plan={editPlan} onSaved={() => {
    setShowForm(false);
    reload();
  }} onCancel={() => setShowForm(false)} />
      </Modal>

      <Modal open={!!deletePlan} onClose={() => setDeletePlan(null)} title="Delete Plan" size="sm">
        {deletePlan && <div className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Delete <span className="font-semibold text-gray-900 dark:text-white">{deletePlan.name}</span>? Members on this plan will be unassigned but not deleted.
            </p>
            <div className="flex gap-3">
              <Button variant="danger" onClick={handleDelete} className="flex-1"><Trash2 className="w-4 h-4" /> Delete</Button>
              <Button variant="secondary" onClick={() => setDeletePlan(null)}>Cancel</Button>
            </div>
          </div>}
      </Modal>
    </div>;
}
function PlanForm({ plan, onSaved, onCancel }) {
  const { session } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState(plan?.name ?? "");
  const [duration, setDuration] = useState(plan?.duration_days ?? 30);
  const [price, setPrice] = useState(plan?.price ?? 0);
  const [description, setDescription] = useState(plan?.description ?? "");
  const [saving, setSaving] = useState(false);
  const handleSave = async () => {
    if (!session) return;
    if (!name.trim()) {
      toast("error", "Name required");
      return;
    }
    if (duration <= 0) {
      toast("error", "Duration must be positive");
      return;
    }
    setSaving(true);
    if (plan) {
      const { error } = await supabase.from("membership_plans").update({ name, duration_days: duration, price, description }).eq("id", plan.id);
      if (error) toast("error", "Update failed", error.message);
      else {
        toast("success", "Plan Updated", `${name} has been updated`);
        onSaved();
      }
    } else {
      const { error } = await supabase.from("membership_plans").insert({ user_id: session.user.id, name, duration_days: duration, price, description });
      if (error) toast("error", "Create failed", error.message);
      else {
        toast("success", "Plan Created", `${name} has been created`);
        onSaved();
      }
    }
    setSaving(false);
  };
  return <div className="space-y-4">
      <Input label="Plan Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Monthly, Quarterly, Annual" />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Duration (days)" type="number" value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
        <Input label="Price" type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} />
      </div>
      <Textarea label="Description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What's included in this plan?" />
      <div className="flex gap-3 pt-2">
        <Button onClick={handleSave} disabled={saving} className="flex-1">{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : plan ? "Save Changes" : "Create Plan"}</Button>
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </div>;
}
export {
  PlansPage
};
