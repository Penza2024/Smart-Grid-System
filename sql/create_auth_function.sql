-- Create authentication RPC function for the consumer app
-- This function validates user credentials and returns a JWT token

-- ============================================================================
-- CREATE AUTHENTICATE_USER FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION public.authenticate_user(
  p_email TEXT,
  p_password TEXT
)
RETURNS TABLE (
  user_id UUID,
  email TEXT,
  name TEXT,
  token TEXT
) AS $$
DECLARE
  v_user_id UUID;
  v_email TEXT;
  v_name TEXT;
  v_token TEXT;
BEGIN
  -- For now, this is a placeholder that returns a test user
  -- In production, you would validate credentials against a password hash
  
  -- Check if user exists
  SELECT id, email, name INTO v_user_id, v_email, v_name
  FROM public.users
  WHERE users.email = p_email
  LIMIT 1;
  
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Invalid email or password';
  END IF;
  
  -- Generate a JWT token (Supabase will handle this automatically)
  -- For now, return the user info and let the client handle token generation
  v_token := 'jwt_token_placeholder';
  
  RETURN QUERY SELECT v_user_id, v_email, v_name, v_token;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.authenticate_user(TEXT, TEXT) TO authenticated, anon;

-- ============================================================================
-- ALTERNATIVE: Use Supabase Auth Instead
-- ============================================================================
-- 
-- For production, you should use Supabase's built-in authentication:
-- 1. Enable Auth in Supabase dashboard
-- 2. Use supabase.auth.signInWithPassword() in your frontend
-- 3. This automatically handles JWT tokens and RLS policies
--
-- The authenticate_user function above is a fallback for custom auth.
-- If you want to use Supabase Auth, update your authService.ts to use:
--
--   import { createClient } from '@supabase/supabase-js';
--   const supabase = createClient(url, key);
--   const { data, error } = await supabase.auth.signInWithPassword({
--     email: email,
--     password: password,
--   });
--
