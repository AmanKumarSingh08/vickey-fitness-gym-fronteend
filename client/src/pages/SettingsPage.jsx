import { useState, useEffect } from "react";
import { Building2, KeyRound, Upload, Loader2, Check, Sun, Moon } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import { supabase } from "../lib/supabase";
import { Button } from "../components/ui/Button";
import { Input, Textarea } from "../components/ui/Field";
import { Skeleton } from "../components/ui/Skeleton";
function SettingsPage() {
  const { session } = useAuth();
  const { settings, refreshSettings, theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [form, setForm] = useState({
    gym_name: "",
    owner_name: "",
    logo_url: "",
    phone: "",
    email: "",
    address: "",
    currency: "\u20B9"
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pwd, setPwd] = useState({ current: "", new: "", confirm: "" });
  const [pwdLoading, setPwdLoading] = useState(false);
  useEffect(() => {
    if (settings) {
      setForm({
        gym_name: settings.gym_name,
        owner_name: settings.owner_name,
        logo_url: settings.logo_url,
        phone: settings.phone,
        email: settings.email,
        address: settings.address,
        currency: settings.currency
      });
    }
  }, [settings]);
  if (!settings) {
    return <div className="max-w-2xl mx-auto space-y-4"><Skeleton className="h-96 w-full" /></div>;
  }
  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    const { error } = await supabase.from("settings").update(form).eq("id", settings.id);
    if (error) toast("error", "Save failed", error.message);
    else {
      toast("success", "Settings Saved", "Gym profile updated");
      refreshSettings();
    }
    setSaving(false);
  };
  const handleLogo = async (file) => {
    if (!session || !file) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `${session.user.id}/logo.${ext}`;
      const { error: upErr } = await supabase.storage.from("member-photos").upload(path, file, { upsert: true });
      if (upErr) throw upErr;
      const { data: urlData } = supabase.storage.from("member-photos").getPublicUrl(path);
      setForm((f) => ({ ...f, logo_url: urlData.publicUrl }));
      await supabase.from("settings").update({ logo_url: urlData.publicUrl }).eq("id", settings.id);
      refreshSettings();
      toast("success", "Logo Updated");
    } catch {
      toast("error", "Upload failed");
    }
    setUploading(false);
  };
  const handleChangePassword = async () => {
    if (pwd.new !== pwd.confirm) {
      toast("error", "Passwords do not match");
      return;
    }
    if (pwd.new.length < 6) {
      toast("error", "Password too short", "Minimum 6 characters");
      return;
    }
    setPwdLoading(true);
    const { error } = await supabase.auth.updateUser({ password: pwd.new });
    if (error) toast("error", "Failed", error.message);
    else {
      toast("success", "Password Changed", "Your password has been updated");
      setPwd({ current: "", new: "", confirm: "" });
    }
    setPwdLoading(false);
  };
  return <div className="max-w-2xl mx-auto space-y-4 sm:space-y-6 animate-fade-in">
      {
    /* gym profile */
  }
      <div className="card p-4 sm:p-6">
        <div className="flex items-center gap-2 mb-5">
          <Building2 className="w-5 h-5 text-brand-500" />
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Gym Profile</h3>
        </div>

        <div className="flex items-center gap-4 mb-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center overflow-hidden shrink-0">
            {form.logo_url ? <img src={form.logo_url} alt="logo" className="w-full h-full object-cover" /> : <span className="text-white text-xl font-bold">{form.gym_name?.[0] ?? "V"}</span>}
          </div>
          <label className="cursor-pointer">
            <span className="inline-flex items-center gap-2 px-4 h-9 rounded-xl bg-gray-100 dark:bg-white/[0.06] hover:bg-gray-200 dark:hover:bg-white/[0.1] text-sm font-medium text-gray-700 dark:text-gray-200 transition">
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Upload Logo
            </span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleLogo(e.target.files[0])} />
          </label>
        </div>

        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Gym Name" value={form.gym_name} onChange={(e) => setForm((f) => ({ ...f, gym_name: e.target.value }))} />
            <Input label="Owner Name" value={form.owner_name} onChange={(e) => setForm((f) => ({ ...f, owner_name: e.target.value }))} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
            <Input label="Email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
          </div>
          <Textarea label="Address" value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Currency Symbol</label>
              <div className="flex gap-2">
                {["\u20B9", "$", "\u20AC", "\xA3"].map((c) => <button key={c} onClick={() => setForm((f) => ({ ...f, currency: c }))} className={`w-11 h-11 rounded-xl text-sm font-semibold transition ${form.currency === c ? "bg-brand-600 text-white" : "bg-gray-100 dark:bg-white/[0.06] text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/[0.1]"}`}>{c}</button>)}
              </div>
            </div>
          </div>
          <Button onClick={handleSave} disabled={saving} className="w-full sm:w-auto">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save Changes
          </Button>
        </div>
      </div>

      {
    /* appearance */
  }
      <div className="card p-4 sm:p-6">
        <div className="flex items-center gap-2 mb-5">
          <Sun className="w-5 h-5 text-brand-500" />
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Appearance</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => theme !== "light" && toggleTheme()} className={`flex items-center gap-3 p-4 rounded-xl border transition ${theme === "light" ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10" : "border-gray-200 dark:border-white/[0.08] hover:bg-gray-50 dark:hover:bg-white/[0.04]"}`}>
            <Sun className={`w-5 h-5 ${theme === "light" ? "text-brand-500" : "text-gray-400"}`} />
            <span className={`text-sm font-medium ${theme === "light" ? "text-brand-600 dark:text-brand-400" : "text-gray-600 dark:text-gray-300"}`}>Light Mode</span>
          </button>
          <button onClick={() => theme !== "dark" && toggleTheme()} className={`flex items-center gap-3 p-4 rounded-xl border transition ${theme === "dark" ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10" : "border-gray-200 dark:border-white/[0.08] hover:bg-gray-50 dark:hover:bg-white/[0.04]"}`}>
            <Moon className={`w-5 h-5 ${theme === "dark" ? "text-brand-500" : "text-gray-400"}`} />
            <span className={`text-sm font-medium ${theme === "dark" ? "text-brand-600 dark:text-brand-400" : "text-gray-600 dark:text-gray-300"}`}>Dark Mode</span>
          </button>
        </div>
      </div>

      {
    /* change password */
  }
      <div className="card p-4 sm:p-6">
        <div className="flex items-center gap-2 mb-5">
          <KeyRound className="w-5 h-5 text-brand-500" />
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Change Password</h3>
        </div>
        <div className="space-y-4">
          <Input label="New Password" type="password" value={pwd.new} onChange={(e) => setPwd((p) => ({ ...p, new: e.target.value }))} placeholder="••••••••" />
          <Input label="Confirm Password" type="password" value={pwd.confirm} onChange={(e) => setPwd((p) => ({ ...p, confirm: e.target.value }))} placeholder="••••••••" />
          <Button onClick={handleChangePassword} disabled={pwdLoading || !pwd.new} variant="secondary" className="w-full sm:w-auto">
            {pwdLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />} Update Password
          </Button>
        </div>
      </div>
    </div>;
}
export {
  SettingsPage
};
