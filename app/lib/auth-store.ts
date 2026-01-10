import { create } from "zustand";
import { User, Session } from "@supabase/supabase-js";

interface AuthState {
  user: User | null;
  session: Session | null;
  role: "job_seeker" | "company" | "admin" | null;
  setAuth: (session: Session | null) => void;
  setRole: (role: "job_seeker" | "company" | "admin" | null) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  session: null,
  role: null,
  loading: true,
  setAuth: (session) => set({ session, user: session?.user ?? null }),
  setRole: (role) => set({ role }),
  setLoading: (loading) => set({ loading }),
}));
