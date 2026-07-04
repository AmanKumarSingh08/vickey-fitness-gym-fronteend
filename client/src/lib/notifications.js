import { supabase } from "./supabase";
async function createNotification(userId, type, title, message, memberId) {
  await supabase.from("notifications").insert({
    user_id: userId,
    type,
    title,
    message,
    member_id: memberId ?? null
  });
}
export {
  createNotification
};
