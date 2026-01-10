import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // Warn but don't crash if checking on server side might differ, but generally required.
  console.warn("Supabase keys missing in environment variables.");
}

export const supabase = createClient(supabaseUrl || "", supabaseAnonKey || "");
