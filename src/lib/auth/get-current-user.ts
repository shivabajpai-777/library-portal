import { createClient } from "@/lib/supabase/server";

export type UserRole = "admin" | "member";

export interface CurrentUserProfile {
  id: string;
  email: string | null;
  fullName: string;
  role: UserRole;
}

export async function getCurrentUserProfile(): Promise<CurrentUserProfile | null> {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile) {
    return null;
  }

  const resolvedRole: UserRole = profile.role === "admin" ? "admin" : "member";
  const resolvedName =
    profile.full_name && profile.full_name.trim().length > 0
      ? profile.full_name.trim()
      : user.email?.split("@")[0] ?? "Member";

  return {
    id: profile.id,
    email: user.email ?? null,
    fullName: resolvedName,
    role: resolvedRole,
  };
}
