import { createContext } from 'react';

// { user, status: 'loading' | 'ready', signedOut, signIn, signUp, logout } — provided by AuthProvider
const AuthContext = createContext(null);

export default AuthContext;
