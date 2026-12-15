import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchMe, login, register } from '../api/auth';
import { getStoredToken, onUnauthorized, storeToken } from '../api/client';
import AuthContext from './AuthContext';

// Keeps the signed-in user: the JWT lives in the tab's sessionStorage, the user is re-read from /auth/me
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(() => (getStoredToken() ? 'loading' : 'ready'));
  // true after the user pressed "Вийти": guarded pages then lead home, not to the sign-in page
  const [signedOut, setSignedOut] = useState(false);

  const dropSession = useCallback(() => {
    storeToken(null);
    setUser(null);
  }, []);

  const logout = useCallback(() => {
    setSignedOut(true);
    dropSession();
  }, [dropSession]);

  useEffect(() => {
    // An expired token is not a sign-out: the user is asked to sign in and comes back afterwards
    onUnauthorized(dropSession);
    if (!getStoredToken()) return;
    fetchMe()
      .then(setUser)
      .catch(() => storeToken(null))
      .finally(() => setStatus('ready'));
  }, [dropSession]);

  const applyToken = useCallback((data) => {
    storeToken(data.access_token);
    setSignedOut(false);
    setUser(data.user);
    return data.user;
  }, []);

  const signIn = useCallback(
    async (email, password) => applyToken(await login(email, password)),
    [applyToken],
  );

  const signUp = useCallback(async (payload) => applyToken(await register(payload)), [applyToken]);

  const value = useMemo(
    () => ({ user, status, signedOut, signIn, signUp, logout }),
    [user, status, signedOut, signIn, signUp, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
