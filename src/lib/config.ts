// Backend API base URL - use environment variable if available
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://nestjs-amparado-ace-1.onrender.com';

// For development, use proxy to avoid CORS issues
export const getApiBase = () => {
  if (typeof window !== 'undefined') {
    // Check if we're in development
    const isDevelopment = window.location.hostname === 'localhost' ||
                          window.location.hostname === '127.0.0.1' ||
                          window.location.hostname.startsWith('192.168.') ||
                          window.location.hostname.startsWith('10.') ||
                          window.location.hostname.startsWith('172.') ||
                          window.location.port === '3000' ||
                          window.location.hostname === '10.105.252.84';
    
    // Check if we're on Vercel (production deployment)
    const isVercel = window.location.hostname.includes('vercel.app') ||
                     window.location.hostname.includes('.vercel.app');
    
    // In development, use proxy; in Vercel production, use direct API
    if (isDevelopment) {
      // Use Next.js proxy API route in development
      return '';
    } else if (isVercel) {
      // On Vercel, use direct API calls (proxy doesn't work reliably in production)
      return API_BASE;
    }
  }
  
  // Server-side or fallback: use direct API
  return API_BASE;
};

// Helper function to determine if we should use proxy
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