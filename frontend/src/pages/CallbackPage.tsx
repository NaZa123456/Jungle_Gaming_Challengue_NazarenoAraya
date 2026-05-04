import { useEffect, useState } from 'react';
import { useAuthStore } from '../stores/auth.store';

export function CallbackPage() {
  const { setUser } = useAuthStore();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');

    console.log('Código recibido:', code);
    console.log('Verifier:', sessionStorage.getItem('code_verifier'));

    if (!code) {
      setError('No se recibió código de autorización');
      return;
    }

    fetch('http://localhost:8080/realms/crash-game/protocol/openid-connect/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: 'crash-game-client',
        code,
        redirect_uri: 'http://localhost:3000/callback',
        code_verifier: sessionStorage.getItem('code_verifier') || '',
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        console.log('Respuesta Keycloak:', data);
        if (data.error) throw new Error(data.error_description);
        const payload = JSON.parse(atob(data.access_token.split('.')[1]));
        setUser({
          id: payload.sub,
          username: payload.preferred_username,
          token: data.access_token,
        });
        window.location.href = '/';
      })
      .catch((err) => {
        console.error('Error completo:', err);
        setError(err.message);
      });
  }, []);

  if (error) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 text-xl">{error}</p>
          <a href="/" className="text-purple-400 mt-4 block">Volver al inicio</a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl animate-bounce mb-4">🥊</div>
        <p className="text-white text-xl font-bold">Entrando al ring...</p>
      </div>
    </div>
  );
}