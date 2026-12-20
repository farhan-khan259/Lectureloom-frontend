import { createContext, useContext } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { get, post } from '../api/client';
const Context = createContext(null);
export function AuthProvider({
  children
}) {
  const cache = useQueryClient();
  const query = useQuery({
    queryKey: ['me'],
    queryFn: () => get('/auth/me'),
    retry: false,
    staleTime: 60000
  });
  const setUser = user => cache.setQueryData(['me'], user);
  const logout = async () => {
    await post('/auth/logout');
    cache.clear();
    setUser(null);
  };
  return <Context.Provider value={{
    user: query.data,
    loading: query.isPending,
    error: query.error,
    setUser,
    logout
  }}>{children}</Context.Provider>;
}
export const useAuth = () => useContext(Context);
