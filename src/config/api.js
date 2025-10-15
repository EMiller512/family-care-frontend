// API Configuration
// Use environment variable if available, otherwise use window.location to determine API URL

const getApiBaseUrl = () => {
  const hostname = window.location.hostname;
  const protocol = window.location.protocol;
  
  console.log('=== API Configuration Debug ===');
  console.log('Current hostname:', hostname);
  console.log('Current protocol:', protocol);
  console.log('Current full URL:', window.location.href);
  
  // If running in development on localhost, use localhost
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    console.log('Detected localhost environment');
    return 'http://localhost:5000';
  }
  
  // For production/public deployment with port-based subdomains
  // Pattern: 5173-xxxxx.manusvm.computer -> 5000-xxxxx.manusvm.computer
  if (hostname.match(/^\d+-/)) {
    const apiHostname = hostname.replace(/^\d+/, '5000');
    const apiUrl = `${protocol}//${apiHostname}`;
    console.log('Detected public deployment with port subdomain');
    console.log('Constructed API URL:', apiUrl);
    return apiUrl;
  }
  
  // Fallback: try to use same protocol and host with :5000 port
  console.log('Using fallback configuration');
  return `${protocol}//${hostname}:5000`;
};

export const API_BASE_URL = getApiBaseUrl();

// Log the final API URL for debugging
console.log('Final API_BASE_URL:', API_BASE_URL);
console.log('================================');

export default API_BASE_URL;

