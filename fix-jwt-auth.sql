-- Fix JWT authentication to work with PostgREST
-- PostgREST requires proper JWT tokens, not simple hashes

-- First, install pgcrypto if not already installed
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create a function to generate proper JWT tokens
CREATE OR REPLACE FUNCTION generate_jwt_token(user_id UUID, meter_number TEXT)
RETURNS TEXT AS $$
DECLARE
  jwt_secret TEXT;
  header JSON;
  payload JSON;
  header_encoded TEXT;
  payload_encoded TEXT;
  signature TEXT;
BEGIN
  -- Get JWT secret from environment (set in docker-compose.yml)
  jwt_secret := current_setting('app.jwt_secret', true);
  
  -- If no secret is set, use a default (NOT for production!)
  IF jwt_secret IS NULL OR jwt_secret = '' THEN
    jwt_secret := 'super-secret-jwt-token-with-at-least-32-characters-long';
  END IF;
  
  -- Create JWT header
  header := json_build_object(
    'alg', 'HS256',
    'typ', 'JWT'
  );
  
  -- Create JWT payload
  payload := json_build_object(
    'sub', user_id,
    'meter_number', meter_number,
    'role', 'authenticated',
    'iat', extract(epoch from now())::integer,
    'exp', extract(epoch from now() + interval '24 hours')::integer
  );
  
  -- Base64url encode header and payload
  header_encoded := translate(encode(header::text::bytea, 'base64'), E'+/=\n', '-_');
  payload_encoded := translate(encode(payload::text::bytea, 'base64'), E'+/=\n', '-_');
  
  -- Create signature
  signature := translate(
    encode(
      hmac(header_encoded || '.' || payload_encoded, jwt_secret, 'sha256'),
      'base64'
    ),
    E'+/=\n',
    '-_'
  );
  
  -- Return complete JWT
  RETURN header_encoded || '.' || payload_encoded || '.' || signature;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update authenticate_user to return proper JWT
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
  
  -- Generate proper JWT token
  v_token := generate_jwt_token(v_user.id, v_user.meter_number);
  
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant permissions
GRANT EXECUTE ON FUNCTION authenticate_user(TEXT, TEXT) TO anon;
GRANT EXECUTE ON FUNCTION generate_jwt_token(UUID, TEXT) TO anon;

-- Test the function
SELECT authenticate_user('METER-001', 'password123');
