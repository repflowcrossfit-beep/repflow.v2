import React, { useState, useEffect } from 'react';
import { AuthForm } from '../components/auth/AuthForm';
import { PasswordReset } from '../components/auth/PasswordReset';
import { NewPassword } from '../components/auth/NewPassword';
import { simulatePasswordResetURL, logCurrentURL, testRealURL } from '../utils/debugAuth';
import { useAuth } from '../contexts/AuthContext';

type AuthView = 'signin' | 'signup' | 'reset-password' | 'new-password';

// Helper function to parse URL parameters from both search and hash
const getURLParams = () => {
  const searchParams = new URLSearchParams(window.location.search);
  
  // Handle the complex hash that Supabase creates
  let hash = window.location.hash;
  
  console.log('🔧 Original hash:', hash);
  
  // Remove any initial # and parse as query string
  if (hash.startsWith('#')) {
    hash = hash.substring(1);
  }
  
  console.log('🔧 After removing initial #:', hash);
  
  // If we have multiple fragments separated by #, join them with &
  if (hash.includes('#')) {
    const parts = hash.split('#');
    console.log('🔧 Hash parts:', parts);
    // Skip the first part if it's just "reset-password" or similar
    if (parts[0] === 'reset-password') {
      hash = parts.slice(1).join('&');
    } else {
      hash = hash.replace(/#/g, '&');
    }
  }
  
  console.log('🔧 Final processed hash:', hash);
  
  const hashParams = new URLSearchParams(hash);
  
  console.log('🔧 Hash params entries:', Object.fromEntries(hashParams.entries()));
  
  return {
    // Try to get from search params first, then hash
    access_token: searchParams.get('access_token') || hashParams.get('access_token'),
    type: searchParams.get('type') || hashParams.get('type'),
    refresh_token: searchParams.get('refresh_token') || hashParams.get('refresh_token'),
    expires_at: searchParams.get('expires_at') || hashParams.get('expires_at'),
    expires_in: searchParams.get('expires_in') || hashParams.get('expires_in'),
    token_type: searchParams.get('token_type') || hashParams.get('token_type'),
    hash: window.location.hash,
    search: window.location.search,
    fullURL: window.location.href
  };
};

export const Auth: React.FC = () => {
  const { setRecoverySession } = useAuth();
  const [view, setView] = useState<AuthView>('signin');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  // Check URL for password reset flow
  useEffect(() => {
    const setupRecoveryFlow = async () => {
      logCurrentURL(); // Debug: log current URL details
      
      const params = getURLParams();
      
      console.log('🔍 Auth URL check - Full params:', params);
      console.log('🔍 Key values:', {
        'params.access_token': params.access_token,
        'params.type': params.type,
        'params.refresh_token': params.refresh_token,
        'hash includes type=recovery': params.hash.includes('type=recovery'),
        'access_token exists': !!params.access_token,
        'type equals recovery': params.type === 'recovery'
      });
      
      // Main check: if we have access_token and type=recovery, it's a password reset
      if (params.access_token && params.type === 'recovery') {
        console.log('🔑 Recovery flow detected!');
        
        if (params.refresh_token) {
          console.log('📝 Setting up recovery session with tokens');
          
          try {
            const { error } = await setRecoverySession(params.access_token, params.refresh_token);
            if (error) {
              console.error('❌ Error setting recovery session:', error);
            } else {
              console.log('✅ Recovery session set successfully');
            }
          } catch (err) {
            console.error('💥 Unexpected error setting recovery session:', err);
          }
        }
        
        setView('new-password');
        return;
      }

      // Fallback check for hash-based detection
      if (params.hash.includes('type=recovery')) {
        console.log('🔄 Recovery detected in hash (fallback)');
        setView('new-password');
        return;
      }

      console.log('ℹ️ No recovery flow detected, staying in signin');
    };

    setupRecoveryFlow();
  }, [setRecoverySession]);

  const toggleAuthMode = () => {
    setAuthMode(authMode === 'signin' ? 'signup' : 'signin');
  };

  const handleForgotPassword = () => {
    setView('reset-password');
  };

  const handleBackToAuth = () => {
    setView('signin');
    setAuthMode('signin');
  };

  const handlePasswordResetSuccess = () => {
    setView('signin');
    setAuthMode('signin');
  };

  // Debug function to test new password flow
  const handleDebugNewPassword = () => {
    console.log('Debug: Testing with real URL pattern');
    testRealURL();
  };

  if (view === 'reset-password') {
    return <PasswordReset onBack={handleBackToAuth} />;
  }

  if (view === 'new-password') {
    return <NewPassword onSuccess={handlePasswordResetSuccess} />;
  }

  return (
    <AuthForm 
      mode={authMode} 
      onToggleMode={toggleAuthMode}
      onForgotPassword={handleForgotPassword}
      onDebugNewPassword={handleDebugNewPassword}
    />
  );
};