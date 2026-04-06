const SUPABASE_URL = (import.meta as any).env?.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';
const EDGE_FUNCTION_URL = `${SUPABASE_URL}/functions/v1`;

// eslint-disable-next-line no-console
console.log('[Edge Client] Initialized with EDGE_FUNCTION_URL:', EDGE_FUNCTION_URL || 'NOT SET');

async function makeRequest<T>(endpoint: string, init: RequestInit = {}, accessToken?: string): Promise<T> {
  const isAbsolute = /^https?:\/\//i.test(endpoint);
  const url = isAbsolute ? endpoint : `${EDGE_FUNCTION_URL}${endpoint}`;
  
  // eslint-disable-next-line no-console
  console.log(`[Edge Client] Making request to: ${url}`, { method: init.method || 'GET' });
  
  const headers: Record<string, string> = { 'Accept': 'application/json' };
  if (init.body) headers['Content-Type'] = 'application/json';
  
  // Use provided access token, or fall back to anon key
  const token = accessToken || SUPABASE_ANON_KEY;
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  } else {
    // eslint-disable-next-line no-console
    console.warn('[Edge Client] No authorization token available');
  }

  try {
    const res = await fetch(url, { ...init, headers });
    // eslint-disable-next-line no-console
    console.log(`[Edge Client] Response status: ${res.status}`);
    
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      // eslint-disable-next-line no-console
      console.error(`[Edge Client] ✗ Request failed ${res.status}:`, text);
      throw new Error(`Edge request failed ${res.status}: ${text}`);
    }
    
    const data = await res.json() as Promise<T>;
    // eslint-disable-next-line no-console
    console.log('[Edge Client] ✓ Response received:', data);
    return data;
  } catch (e: any) {
    // eslint-disable-next-line no-console
    console.error('[Edge Client] ✗ Request error:', e?.message || e);
    throw e;
  }
}

export async function getLatestReadingsViaEdge(accessToken?: string): Promise<Array<{
  device_id: string;
  device_name: string;
  latitude: number | null;
  longitude: number | null;
  power: number | null;
  voltage?: number | null;
  recorded_at: string;
}>> {
  // eslint-disable-next-line no-console
  console.log('[Edge Function] Fetching latest readings...');
  
  try {
    const resp = await makeRequest<{ success: boolean; data: any[]; error?: string }>(
      '/data/readings/latest',
      { method: 'GET' },
      accessToken
    );
    
    if (!resp.success) {
      const errMsg = resp.error || 'Failed to load edge readings';
      // eslint-disable-next-line no-console
      console.error('[Edge Function] ✗ Response success=false:', errMsg);
      throw new Error(errMsg);
    }
    
    // eslint-disable-next-line no-console
    console.log(`[Edge Function] ✓ Received ${resp.data?.length || 0} readings`);
    return resp.data as any[];
  } catch (e: any) {
    // eslint-disable-next-line no-console
    console.error('[Edge Function] ✗ Exception:', e?.message || e);
    throw e;
  }
}



