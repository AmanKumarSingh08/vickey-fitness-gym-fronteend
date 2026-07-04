import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useTheme } from "../context/ThemeContext";
import { Input, Textarea, Select } from "./ui/Field";
import { Button } from "./ui/Button";
import { createNotification } from "../lib/notifications";
import { Upload, Loader2, X } from "lucide-react";
function MemberForm({ member, plans, onSaved, onCancel }) {
  const { session } = useAuth();
  const { toast } = useToast();
  const { currency } = useTheme();
  const isEdit = !!member;
  const [form, setForm] = useState({
    full_name: "",
    phone_number: "",
    address: "",
    photo_url: "",
    joining_date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
    plan_id: "",
    membership_start_date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
    membership_end_date: "",
    payment_amount: 0,
    payment_status: "pending",
    payment_method: "cash",
    utr_number: "",
    amount_paid: 0,
    notes: ""
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  useEffect(() => {
    if (member) {
      setForm({
        full_name: member.full_name,
        phone_number: member.phone_number,
        address: member.address,
        photo_url: member.photo_url,
        joining_date: member.joining_date,
        plan_id: member.plan_id ?? "",
        membership_start_date: member.membership_start_date,
        membership_end_date: member.membership_end_date,
        payment_amount: member.payment_amount,
        payment_status: member.payment_status,
        payment_method: member.payment_method,
        utr_number: member.utr_number,
        amount_paid: member.amount_paid,
        notes: member.notes
      });
    }
  }, [member]);
  useEffect(() => {
    if (form.plan_id && form.membership_start_date && !isEdit) {
      const plan = plans.find((p) => p.id === form.plan_id);
      if (plan) {
        const start = new Date(form.membership_start_date);
        start.setDate(start.getDate() + plan.duration_days);
        setForm((f) => ({ ...f, membership_end_date: start.toISOString().slice(0, 10), payment_amount: plan.price }));
      }
    }
  }, [form.plan_id, form.membership_start_date, plans, isEdit]);
  useEffect(() => {
    const remaining = Math.max(0, form.payment_amount - form.amount_paid);
    let status = "pending";
    if (form.amount_paid >= form.payment_amount && form.payment_amount > 0) status = "paid";
    else if (form.amount_paid > 0) status = "partial";
    setForm((f) => ({ ...f, remaining_amount: remaining, payment_status: status }));
  }, [form.payment_amount, form.amount_paid]);
  const handlePhoto = async (file) => {
    if (!session || !file) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `${session.user.id}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("member-photos").upload(path, file, { upsert: true });
      if (upErr) throw upErr;
      const { data: urlData } = supabase.storage.from("member-photos").getPublicUrl(path);
      setForm((f) => ({ ...f, photo_url: urlData.publicUrl }));
    } catch {
      toast("error", "Upload failed", "Could not upload photo");
    }
    setUploading(false);
  };
  const validate = () => {
    const e = {};
    if (!form.full_name.trim()) e.full_name = "Name is required";
    if (!form.phone_number.trim()) e.phone_number = "Phone is required";
    else if (!/^\d{10}$/.test(form.phone_number.replace(/\D/g, "").slice(-10))) e.phone_number = "Enter a valid phone number";
    if (!form.joining_date) e.joining_date = "Required";
    if (!form.membership_start_date) e.membership_start_date = "Required";
    if (!form.membership_end_date) e.membership_end_date = "Required";
    if (form.payment_method === "upi" && !form.utr_number.trim()) e.utr_number = "UTR number required for UPI";
    if (form.amount_paid < 0) e.amount_paid = "Cannot be negative";
    setErrors(e);
    return Object.keys(e).length === 0;
  };
  const handleSave = async () => {
    if (!session || !validate()) return;
    setSaving(true);
    const payload = {
      ...form,
      plan_id: form.plan_id || null,
      payment_amount: Number(form.payment_amount) || 0,
      amount_paid: Number(form.amount_paid) || 0,
      remaining_amount: Math.max(0, (Number(form.payment_amount) || 0) - (Number(form.amount_paid) || 0))
    };
    if (isEdit) {
      const { error } = await supabase.from("members").update(payload).eq("id", member.id);
      if (error) {
        toast("error", "Update failed", error.message);
      } else {
        await createNotification(session.user.id, "member_updated", "Member Updated", `${form.full_name}'s profile was updated`, member.id);
        toast("success", "Member Updated", `${form.full_name} has been updated`);
        onSaved();
      }
    } else {
      const { data, error } = await supabase.from("members").insert({ ...payload, user_id: session.user.id }).select().maybeSingle();
      if (error) {
        toast("error", "Add failed", error.message);
      } else {
        await createNotification(session.user.id, "member_added", "Member Added", `${form.full_name} joined the gym`, data?.id);
        if (payload.payment_status === "paid") {
          await createNotification(session.user.id, "payment_received", "Payment Received", `${formatCurrency(payload.amount_paid, currency)} received from ${form.full_name}`, data?.id);
        } else if (payload.payment_status === "pending") {
          await createNotification(session.user.id, "payment_pending", "Payment Pending", `${form.full_name} has a pending payment`, data?.id);
        }
        toast("success", "Member Added", `${form.full_name} has been added`);
        onSaved();
      }
    }
    setSaving(false);
  };
  return <div className="space-y-4">
      {
    /* photo upload */
  }
      <div className="flex items-center gap-4">
        <div className="relative">
          {form.photo_url ? <img src={form.photo_url} alt="preview" className="w-20 h-20 rounded-2xl object-cover" /> : <div className="w-20 h-20 rounded-2xl bg-gray-100 dark:bg-white/[0.04] flex items-center justify-center text-gray-400">
              <Upload className="w-6 h-6" />
            </div>}
          {form.photo_url && <button type="button" onClick={() => setForm((f) => ({ ...f, photo_url: "" }))} className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center shadow">
              <X className="w-3.5 h-3.5" />
            </button>}
        </div>
        <label className="cursor-pointer">
          <span className="inline-flex items-center gap-2 px-4 h-10 rounded-xl bg-gray-100 dark:bg-white/[0.06] hover:bg-gray-200 dark:hover:bg-white/[0.1] text-sm font-medium text-gray-700 dark:text-gray-200 transition">
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            {form.photo_url ? "Change Photo" : "Upload Photo"}
          </span>
          <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handlePhoto(e.target.files[0])} />
        </label>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Input label="Full Name" value={form.full_name} onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))} error={errors.full_name} placeholder="John Doe" />
        <Input label="Phone Number" value={form.phone_number} onChange={(e) => setForm((f) => ({ ...f, phone_number: e.target.value }))} error={errors.phone_number} placeholder="9876543210" />
      </div>

      <Textarea label="Address" value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} placeholder="Street, City, State" />

      <div className="grid sm:grid-cols-2 gap-4">
        <Input label="Joining Date" type="date" value={form.joining_date} onChange={(e) => setForm((f) => ({ ...f, joining_date: e.target.value }))} error={errors.joining_date} />
        <Select label="Membership Plan" value={form.plan_id} onChange={(e) => setForm((f) => ({ ...f, plan_id: e.target.value }))}>
          <option value="">Select a plan</option>
          {plans.map((p) => <option key={p.id} value={p.id}>{p.name} — {formatCurrency(p.price, currency)} ({p.duration_days}d)</option>)}
        </Select>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Input label="Membership Start Date" type="date" value={form.membership_start_date} onChange={(e) => setForm((f) => ({ ...f, membership_start_date: e.target.value }))} error={errors.membership_start_date} />
        <Input label="Membership End Date" type="date" value={form.membership_end_date} onChange={(e) => setForm((f) => ({ ...f, membership_end_date: e.target.value }))} error={errors.membership_end_date} />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Input label="Payment Amount" type="number" value={form.payment_amount} onChange={(e) => setForm((f) => ({ ...f, payment_amount: Number(e.target.value) }))} />
        <Input label="Amount Paid" type="number" value={form.amount_paid} onChange={(e) => setForm((f) => ({ ...f, amount_paid: Number(e.target.value) }))} error={errors.amount_paid} />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Select label="Payment Method" value={form.payment_method} onChange={(e) => setForm((f) => ({ ...f, payment_method: e.target.value }))}>
          <option value="cash">Cash</option>
          <option value="upi">UPI</option>
        </Select>
        <div>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Payment Status</label>
          <div className="h-11 px-3.5 flex items-center rounded-xl bg-gray-50 dark:bg-white/[0.04] border border-gray-200 dark:border-white/[0.08] text-sm">
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${form.payment_status === "paid" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400" : form.payment_status === "partial" ? "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400" : "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400"}`}>
              {form.payment_status === "paid" ? "Paid" : form.payment_status === "partial" ? "Partial" : "Pending"}
            </span>
            <span className="ml-auto text-xs text-gray-400">Auto-calculated</span>
          </div>
        </div>
      </div>

      {form.payment_method === "upi" && <Input label="UTR Number" value={form.utr_number} onChange={(e) => setForm((f) => ({ ...f, utr_number: e.target.value }))} error={errors.utr_number} placeholder="Transaction reference number" />}

      <Textarea label="Notes" value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} placeholder="Optional notes..." />

      <div className="flex gap-3 pt-2">
        <Button onClick={handleSave} disabled={saving} className="flex-1">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : isEdit ? "Save Changes" : "Add Member"}
        </Button>
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </div>;
}
function formatCurrency(n, c) {
  return `${c}${n.toLocaleString("en-IN")}`;
}
export {
  MemberForm
};
