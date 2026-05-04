async function generatePKCE() {
  const verifier = Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map(b => b.toString(16).padStart(2, '0')).join('');
  
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const challenge = btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  
  return { verifier, challenge };
}

export function LoginPage() {
  const handleLogin = async () => {
    const { verifier, challenge } = await generatePKCE();
    sessionStorage.setItem('code_verifier', verifier);

    const keycloakUrl = 'http://localhost:8080/realms/crash-game/protocol/openid-connect/auth';
    const params = new URLSearchParams({
      client_id: 'crash-game-client',
      redirect_uri: 'http://localhost:3000/callback',
      response_type: 'code',
      scope: 'openid profile email',
      code_challenge_method: 'S256',
      code_challenge: challenge,
    });
    window.location.href = `${keycloakUrl}?${params}`;
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="bg-gray-900 rounded-3xl p-10 border border-gray-800 flex flex-col items-center gap-8 max-w-md w-full mx-4">
        <div className="text-center">
          <div className="text-6xl mb-4">🥊</div>
          <h1 className="text-4xl font-black text-white">CRASH BOXER</h1>
          <p className="text-gray-400 mt-2">O jogo onde o boxeador nunca sabe quando cai</p>
        </div>

        <div className="w-full bg-gray-800 rounded-2xl p-6 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚡</span>
            <p className="text-gray-300 text-sm">Aposte antes de soar o sino</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl">💰</span>
            <p className="text-gray-300 text-sm">Retire antes do nocaute</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl">💥</span>
            <p className="text-gray-300 text-sm">Se o boxeador cair, você perde tudo</p>
          </div>
        </div>

        <button
          onClick={handleLogin}
          className="w-full bg-purple-600 hover:bg-purple-500 text-white font-black py-4 rounded-xl text-xl transition transform hover:scale-105"
        >
          ENTRAR NO RINGUE 🥊
        </button>

        <p className="text-gray-600 text-xs text-center">
          Você será redirecionado ao Keycloak para autenticar
        </p>
      </div>
    </div>
  );
}