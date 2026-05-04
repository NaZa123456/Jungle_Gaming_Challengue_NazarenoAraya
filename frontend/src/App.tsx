import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './stores/auth.store';
import { LoginPage } from './pages/LoginPage';
import { GamePage } from './pages/GamePage';
import { CallbackPage } from './pages/CallbackPage';

export default function App() {
  const { user } = useAuthStore();
  const path = window.location.pathname;

  if (path === '/callback') return (
    <>
      <CallbackPage />
      <Toaster position="top-right" />
    </>
  );

  if (!user) return (
    <>
      <LoginPage />
      <Toaster position="top-right" />
    </>
  );

  return (
    <>
      <GamePage />
      <Toaster position="top-right" />
    </>
  );
}