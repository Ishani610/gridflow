import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource/krona-one/latin-400.css';
import '@fontsource/windsong/latin-400.css';
import '@fontsource/libre-bodoni/latin-400.css';
import '@fontsource/libre-bodoni/latin-600.css';
import '@fontsource/libre-bodoni/latin-400-italic.css';
import './styles/base.css';
import './styles/landing.css';
import './styles/public.css';
import './styles/app.css';
import App from './App.jsx';
import { AuthProvider } from './hooks/useAuth.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
