// Backend API base URL - use environment variable if available
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://nestjs-amparado-ace-1.onrender.com';

// Fallback API endpoints for when the main one is down
export const API_ENDPOINTS = [
  API_BASE,
  process.env.NEXT_PUBLIC_FALLBACK_API_URL || 'http://localhost:3001', // Local fallback
];

// API health check status
export let apiHealthStatus: { [key: string]: boolean } = {};

// Check API health
export const checkApiHealth = async (baseUrl: string): Promise<boolean> => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
    
    const response = await fetch(`${baseUrl}/health`, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    clearTimeout(timeoutId);
    const isHealthy = response.ok;
    apiHealthStatus[baseUrl] = isHealthy;
    return isHealthy;
  } catch (error) {
    console.warn(`API health check failed for ${baseUrl}:`, error);
    apiHealthStatus[baseUrl] = false;
    return false;
  }
};

// Get the best available API endpoint
export const getBestApiEndpoint = async (): Promise<string> => {
  // Try to find a healthy endpoint
  for (const endpoint of API_ENDPOINTS) {
    const isHealthy = await checkApiHealth(endpoint);
    if (isHealthy) {
      return endpoint;
    }
  }
  
  // If no health endpoints found, return the first one (will fail gracefully)
  console.warn('No healthy API endpoints found, using fallback:', API_ENDPOINTS[0]);
  return API_ENDPOINTS[0];
};

// Determine if we should use proxy (development only)
export const shouldUseProxy = () => {
  if (typeof window === 'undefined') {
    return false; // Server-side: don't use proxy
  }
  
  const isDevelopment = window.location.hostname === 'localhost' ||
                        window.location.hostname === '127.0.0.1' ||
                        window.location.hostname.startsWith('192.168.') ||
                        window.location.hostname.startsWith('10.') ||
                        window.location.hostname.startsWith('172.') ||
                        window.location.port === '3000' ||
                        window.location.hostname === '10.105.252.84';
  
  return isDevelopment;
};

// Get the appropriate API base URL
export const getApiBase = () => {
  if (shouldUseProxy()) {
    // Development: use proxy to avoid CORS issues
    return '';
  } else {
    // Production: use direct API calls (will be determined dynamically)
    return API_BASE;
  }
};