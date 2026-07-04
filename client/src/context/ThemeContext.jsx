import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "./AuthContext";
const ThemeContext = createContext(void 0);
function ThemeProvider({ children }) {
  const { session } = useAuth();
  const [theme, setTheme] = useState("dark");
  const [settings, setSettings] = useState(null);
  const applyTheme = (t) => {
    setTheme(t);
    if (t === "dark") document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  };
  useEffect(() => {
    applyTheme("dark");
  }, []);
  const refreshSettings = async () => {
    if (!session) return;
    const { data } = await supabase.from("settings").select("*").eq("user_id", session.user.id).maybeSingle();
    if (data) {
      setSettings(data);
      applyTheme(data.theme);
    } else {
      const { data: created } = await supabase.from("settings").insert({ user_id: session.user.id, theme: "dark" }).select().maybeSingle();
      if (created) setSettings(created);
    }
  };
  useEffect(() => {
    if (session) refreshSettings();
  }, [session]);
  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    applyTheme(next);
    if (session && settings) {
      supabase.from("settings").update({ theme: next }).eq("id", settings.id).then(() => {
        setSettings({ ...settings, theme: next });
      });
    }
  };
  return <ThemeContext.Provider value={{ theme, toggleTheme, settings, refreshSettings, currency: settings?.currency ?? "\u20B9" }}>
      {children}
    </ThemeContext.Provider>;
}
function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
export {
  ThemeProvider,
  useTheme
};
