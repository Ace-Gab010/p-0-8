// Backend API base URL - use environment variable if available
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://nestjs-amparado-ace-1.onrender.com';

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
    // Production: use direct API calls
    return API_BASE;
  }
};