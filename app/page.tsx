import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { homePath } from "@/lib/auth/home-path";

export const instant = false;

// proxy.ts answers "/" before this page runs (see homePath). This is only a fallback, and it
// opts out of caching so a signed-out redirect can never be served to signed-in students.
export default async function Home() {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = user
    ? await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle()
    : { data: null };
  redirect(homePath(!!user, profile?.role));
}
