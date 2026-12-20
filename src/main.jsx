import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import { AuthProvider } from './store/Auth';
import { ToastProvider } from './components/UI';
import './styles.css';
document.documentElement.dataset.theme = localStorage.getItem('theme') || 'light';
const client = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: true,
      staleTime: 10000
    }
  }
});
ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><QueryClientProvider client={client}><AuthProvider><ToastProvider><App /></ToastProvider></AuthProvider></QueryClientProvider></React.StrictMode>);
