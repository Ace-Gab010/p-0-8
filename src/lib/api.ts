import { API_BASE, API_ENDPOINTS, getApiBase, shouldUseProxy, getBestApiEndpoint, checkApiHealth } from './config';
import { getToken } from './auth';

export const api = {
  async request(endpoint: string, options: RequestInit = {}) {
    // Determine the correct URL based on environment
    const useProxy = shouldUseProxy();
    let baseUrl = getApiBase();
    
    // For production, try to use the best available API endpoint
    if (!useProxy) {
      try {
        baseUrl = await getBestApiEndpoint();
      } catch (error) {
        console.warn('Failed to determine best API endpoint, using default:', error);
      }
    }
    
    const url = useProxy
      ? `/api/proxy/${endpoint.replace(/^\//, '')}`
      : `${baseUrl}${endpoint}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    // Add authentication header if token exists
    const token = getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    console.log('🌐 API Request:', {
      method: options.method || 'GET',
      url: useProxy ? `[PROXY] ${url}` : url,
      headers: { ...headers, Authorization: token ? 'Bearer [TOKEN_HIDDEN]' : undefined },
      body: options.body ? JSON.parse(options.body as string) : undefined,
      mode: useProxy ? 'proxy' : 'direct'
    });

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout
      
      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);

      console.log('📡 Response status:', response.status, response.statusText);

      // Handle 401 Unauthorized
      if (response.status === 401) {
        console.log('🚫 Authentication failed - 401 status');
        throw new Error('Authentication required');
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.warn('❌ API Error:', errorData);
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ API Success:', data);
      return data;
    } catch (error: any) {
      console.warn('💥 Request failed:', error);
      
      // Provide more specific error messages
      if (error.name === 'AbortError') {
        throw new Error('Request timeout - the server is not responding. Please check if the backend service is running.');
      } else if (error.message.includes('Failed to fetch')) {
        throw new Error('Network error - unable to connect to the server. Please check your internet connection and try again.');
      } else {
        throw error;
      }
    }
  },

  // Auth endpoints
  login: (username: string, password: string) =>
    api.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  register: (username: string, password: string) =>
    api.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  // Positions endpoints
  getPositions: () =>
    api.request('/positions'),

  createPosition: (data: { position_code: string; position_name: string }) =>
    api.request('/positions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updatePosition: (id: number, data: { position_code: string; position_name: string }) =>
    api.request(`/positions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deletePosition: (id: number) =>
    api.request(`/positions/${id}`, {
      method: 'DELETE',
    }),

  // Utility function to check API connectivity
  checkConnectivity: async (): Promise<boolean> => {
    try {
      const healthy = await checkApiHealth(API_BASE);
      return healthy;
    } catch (error) {
      console.warn('API connectivity check failed:', error);
      return false;
    }
  },
};