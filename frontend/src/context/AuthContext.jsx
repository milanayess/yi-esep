import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../api/client';

const AuthContext = createContext(null);
const TOKEN_KEY = 'myresource_token';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  useEffect(() => {
    let ignore = false;

    async function bootstrap() {
      if (!token) {
        setLoading(false);
        setUser(null);
        return;
      }

      try {
        const data = await apiFetch('/auth/me', { token });

        if (!ignore) {
          setUser(data.user);
        }
      } catch (error) {
        localStorage.removeItem(TOKEN_KEY);

        if (!ignore) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    bootstrap();

    return () => {
      ignore = true;
    };
  }, [token]);

  async function signIn(identifier, password, options = {}) {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: {
        identifier,
        email: identifier,
        password,
        login_type: options.loginType || 'email',
        role: options.role || null,
      },
    });

    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);

    return data.user;
  }

  async function signUp(payload) {
    const data = await apiFetch('/auth/register', {
      method: 'POST',
      body: payload,
    });

    if (data.token) {
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setUser(data.user);
    }

    return data;
  }

  async function signOut() {
    try {
      if (token) {
        await apiFetch('/auth/logout', {
          method: 'POST',
          token,
        });
      }
    } catch (error) {
      // Ошибка выхода не блокирует локальную очистку состояния.
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setUser(null);
    }
  }

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      signIn,
      signUp,
      signOut,
      setUser,
    }),
    [token, user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}
