import { redirect } from "next/navigation";
import { getCurrentUserProfile, type CurrentUserProfile } from "@/lib/auth/get-current-user";

export async function requireAdminProfile(): Promise<CurrentUserProfile> {
  const profile = await getCurrentUserProfile();

  if (!profile) {
    redirect("/login");
  }

  if (profile.role !== "admin") {
    redirect("/dashboard");
  }

  return profile;
}
