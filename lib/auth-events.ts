// Utility functions for auth state management across components

/**
 * Dispatch a custom event to notify all components that authentication state has changed
 * Call this after successful sign-in or sign-out operations
 */
export const notifyAuthChange = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('auth-change'));
    console.log('Auth change event dispatched');
  }
};

/**
 * Listen for auth state changes
 * @param callback Function to call when auth state changes
 * @returns Cleanup function to remove the listener
 */
export const onAuthChange = (callback: () => void) => {
  if (typeof window === 'undefined') return () => {};
  
  const handleAuthChange = () => {
    callback();
  };
  
  window.addEventListener('auth-change', handleAuthChange);
  
  return () => {
    window.removeEventListener('auth-change', handleAuthChange);
  };
};