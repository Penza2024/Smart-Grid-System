import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'http://localhost:3000';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRlc3QiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxNTc0OTIwMCwiZXhwIjoxOTMxMzI1MjAwfQ.CRXP3CSJqr0GYw27nssvNkqsATwVd4AI8Ug6won27s8';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
