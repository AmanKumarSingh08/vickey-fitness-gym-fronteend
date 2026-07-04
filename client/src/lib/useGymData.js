import { useEffect, useState, useCallback } from "react";
import { supabase } from "./supabase";
import { useAuth } from "../context/AuthContext";
function useGymData() {
  const { session } = useAuth();
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const loadAll = useCallback(async () => {
    if (!session) return;
    const [membersRes, plansRes, notifRes] = await Promise.all([
      supabase.from("members").select("*").eq("user_id", session.user.id).order("created_at", { ascending: false }),
      supabase.from("membership_plans").select("*").eq("user_id", session.user.id).order("created_at", { ascending: false }),
      supabase.from("notifications").select("*").eq("user_id", session.user.id).order("created_at", { ascending: false })
    ]);
    setMembers(membersRes.data ?? []);
    setPlans(plansRes.data ?? []);
    setNotifications(notifRes.data ?? []);
    setLoading(false);
  }, [session]);
  useEffect(() => {
    loadAll();
    if (!session) return;
    const channel = supabase.channel("gym-data").on("postgres_changes", { event: "*", schema: "public", table: "members", filter: `user_id=eq.${session.user.id}` }, loadAll).on("postgres_changes", { event: "*", schema: "public", table: "membership_plans", filter: `user_id=eq.${session.user.id}` }, loadAll).on("postgres_changes", { event: "*", schema: "public", table: "notifications", filter: `user_id=eq.${session.user.id}` }, loadAll).subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadAll, session]);
  return { members, plans, notifications, loading, reload: loadAll };
}
export {
  useGymData
};
