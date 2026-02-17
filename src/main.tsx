import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { AuthProvider } from './contexts/AuthContext.tsx';
import { AlertDialogProvider } from './contexts/AlertDialogContext.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <AlertDialogProvider>
        <App />
      </AlertDialogProvider>
    </AuthProvider>
  </StrictMode>,
);
