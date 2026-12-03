// Supabase library import kar rahe hain
import { createClient } from "@supabase/supabase-js";

// Environment file se project URL read karna
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

// Environment file se publishable key read karna
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Supabase client create karna
// Isi client se database mein data bhejenge aur read karenge
export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);