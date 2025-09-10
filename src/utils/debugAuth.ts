// Utility para testing del reset de contraseña
// Este archivo es solo para desarrollo

export const simulatePasswordResetURL = () => {
  // Simula una URL típica de Supabase para reset de contraseña
  const mockTokens = {
    access_token: 'mock_access_token_for_testing',
    refresh_token: 'mock_refresh_token_for_testing',
    type: 'recovery'
  };

  // Construye la URL con los parámetros
  const params = new URLSearchParams(mockTokens);
  const currentOrigin = window.location.origin;
  const newURL = `${currentOrigin}/#reset-password&${params.toString()}`;
  
  console.log('Simulating password reset URL:', newURL);
  
  // Navega a la URL simulada
  window.location.href = newURL;
};

export const testRealURL = () => {
  // Simula la URL real que me enviaste
  const realURL = `${window.location.origin}/#reset-password#access_token=eyJhbGciOiJIUzI1NiIsImtpZCI6IkxXRzl2MXRpTHhQaEtvcE8iLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL2lpZm91Z3Buem13cHRzdmtlampzLnN1cGFiYXNlLmNvL2F1dGgvdjEiLCJzdWIiOiIwZmYwNzEzMy0xZjc3LTRhNjctOGUyMC1kMGMxYjkyMmI1YWMiLCJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzU3MjMzNDk5LCJpYXQiOjE3NTcyMjk4OTksImVtYWlsIjoicmVwZmxvdy5jcm9zc2ZpdEBnbWFpbC5jb20iLCJwaG9uZSI6IiIsImFwcF9tZXRhZGF0YSI6eyJwcm92aWRlciI6ImVtYWlsIiwicHJvdmlkZXJzIjpbImVtYWlsIl19LCJ1c2VyX21ldGFkYXRhIjp7ImVtYWlsIjoicmVwZmxvdy5jcm9zc2ZpdEBnbWFpbC5jb20iLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwibmFtZSI6IkphdmllciIsInBob25lX3ZlcmlmaWVkIjpmYWxzZSwic3ViIjoiMGZmMDcxMzMtMWY3Ny00YTY3LThlMjAtZDBjMWI5MjJiNWFjIn0sInJvbGUiOiJhdXRoZW50aWNhdGVkIiwiYWFsIjoiYWFsMSIsImFtciI6W3sibWV0aG9kIjoib3RwIiwidGltZXN0YW1wIjoxNzU3MjI5ODk5fV0sInNlc3Npb25faWQiOiI3ODc0YjQ5Yy1lZDc3LTQ3MTMtOWQ3Yi1mZTgyZWNiYzBjNzYiLCJpc19hbm9ueW1vdXMiOmZhbHNlfQ.-rOCQnBHy2k84WcDOzFVyuapWg-q2uHrMFjhQ39cZ6g&expires_at=1757233499&expires_in=3600&refresh_token=lunbxt2hwgtr&token_type=bearer&type=recovery`;
  
  console.log('Navigating to real reset URL:', realURL);
  window.location.href = realURL;
};

export const logCurrentURL = () => {
  const urlDetails = {
    href: window.location.href,
    origin: window.location.origin,
    search: window.location.search,
    hash: window.location.hash,
    pathname: window.location.pathname
  };
  
  console.log('Current URL details:', urlDetails);
  
  // Also log parsed hash parameters
  let hash = window.location.hash;
  if (hash.startsWith('#')) {
    hash = hash.substring(1);
  }
  if (hash.includes('#')) {
    hash = hash.replace(/#/g, '&');
  }
  
  const hashParams = new URLSearchParams(hash);
  const parsedParams = Object.fromEntries(hashParams.entries());
  
  console.log('Parsed hash parameters:', parsedParams);
  
  return { urlDetails, parsedParams };
};
