-- Recreate authentication function and test user

-- Add columns if they don't exist
ALTER TABLE users ADD COLUMN IF NOT EXISTS meter_number TEXT UNIQUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS password TEXT;

-- Create authentication function
CREATE OR REPLACE FUNCTION authenticate_user(p_meter_number TEXT, p_password TEXT)
RETURNS json AS $$
DECLARE
  v_user users;
  v_token TEXT;
BEGIN
  SELECT * INTO v_user FROM users WHERE meter_number = p_meter_number;
  
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Invalid meter number or password';
  END IF;
  
  IF v_user.password != p_password THEN
    RAISE EXCEPTION 'Invalid meter number or password';
  END IF;
  
  v_token := encode(digest(v_user.id::text || now()::text, 'sha256'), 'hex');
  
  RETURN json_build_object(
    'user', json_build_object(
      'id', v_user.id,
      'meter_number', v_user.meter_number,
      'name', v_user.name,
      'email', v_user.email
    ),
    'token', v_token
  );
END;
$$ LANGUAGE plpgsql;

-- Grant permissions
GRANT EXECUTE ON FUNCTION authenticate_user(TEXT, TEXT) TO anon;

-- Insert test user
INSERT INTO users (meter_number, password, email, name) 
VALUES ('METER-001', 'password123', 'meter001@smartgrid.local', 'Test User')
ON CONFLICT (meter_number) DO NOTHING;

-- Verify
SELECT 'Setup complete' as status;
