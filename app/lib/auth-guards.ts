import { redirect } from "@tanstack/react-router";
import { supabase } from "./supabase";

export async function requireAuth() {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) {
    throw redirect({
      to: "/login",
      search: {
        redirect: location.pathname,
      },
    });
  }
  return session;
}

export async function requireRole(
  allowedRoles: ("job_seeker" | "company" | "admin")[]
) {
  const session = await requireAuth();

  // We need to fetch the role from the profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", session.user.id)
    .single();

  if (!profile || !allowedRoles.includes(profile.role)) {
    throw redirect({
      to: "/dashboard",
    });
  }
  return { session, profile };
}
