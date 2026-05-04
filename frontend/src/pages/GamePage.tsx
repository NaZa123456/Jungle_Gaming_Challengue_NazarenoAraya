import { useEffect } from 'react';
import { useGameStore } from '../stores/game.store';
import { useAuthStore } from '../stores/auth.store';
import { useWallet } from '../hooks/useWallet';
import { useGame } from '../hooks/useGame';
import { Boxer } from '../components/Boxer';
import { Multiplier } from '../components/Multiplier';
import { BetPanel } from '../components/BetPanel';
import { RoundHistory } from '../components/RoundHistory';
import { api } from '../services/api';
import { BetsList } from '../components/BetsList';
import { Leaderboard } from '../components/Leaderboard';


export function GamePage() {
  const { user } = useAuthStore();
  const { balance, refetch } = useWallet();
  const { setMyBet, roundId } = useGameStore();

  useGame();

  const fetchMyBet = async () => {
    if (!user || !roundId) return;
    try {
      const data = await api.get(`/games/bets/me?limit=1`, user.token);
      const lastBet = data.data[0];
      if (lastBet?.roundId === roundId) {
        setMyBet(lastBet);
      } else {
        setMyBet(null);
      }
    } catch { }
  };

  useEffect(() => {
    fetchMyBet();
  }, [roundId]);

  return (
    <div className="min-h-screen bg-animated bg-grid  text-white">
      {/* Header */}
      <header className="glass border-b border-purple-900/30 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <span className="text-3xl">🥊</span>
              <div className="absolute inset-0 blur-md text-3xl opacity-50">🥊</div>
            </div>
            <div>
              <h1 className="font-game text-xl font-black text-purple-400 neon-purple tracking-wider">
                CRASH BOXER
              </h1>
              <p className="text-gray-500 text-xs tracking-widest uppercase">Casino</p>
            </div>
          </div>

          {/* Player info */}
          {/* Player info */}
          <div className="flex items-center gap-4">
            {/* Balance */}
            <div className="flex items-center gap-2 bg-green-950/40 border border-green-500/30 rounded-xl px-4 py-2">
              <span className="text-green-400 text-lg">💰</span>
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-widest font-game">Saldo</p>
                <p className="text-green-400 font-black text-lg neon-green font-game">
                  ${balance !== null ? balance.toFixed(2) : '-.--'}
                </p>
              </div>
            </div>

            {/* Username */}
            <div className="flex items-center gap-2 bg-purple-950/40 border border-purple-500/30 rounded-xl px-4 py-2">
              <span className="text-purple-400 text-lg">👤</span>
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-widest font-game">Jugador</p>
                <p className="text-purple-300 font-bold text-sm uppercase tracking-wider">
                  {user?.username}
                </p>
              </div>
            </div>

            {/* Logout */}
            <button
              onClick={() => {
                localStorage.removeItem('crash-user');
                window.location.href = 'http://localhost:8080/realms/crash-game/protocol/openid-connect/logout?post_logout_redirect_uri=http://localhost:3000&client_id=crash-game-client';
              }}
              className="bg-red-950/40 border border-red-500/30 hover:border-red-500 rounded-xl px-4 py-3 text-red-400 hover:text-red-300 text-xs uppercase tracking-widest font-game transition-all"
            >
              ⏻ Salir
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Arena — ocupa 2 columnas */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Multiplicador + Boxeador */}
          <div className="glass corner-border rounded-2xl p-6 flex flex-col items-center gap-2 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-purple-950/20 to-transparent pointer-events-none" />
            <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />
            <Multiplier />
            <Boxer />
            <HashDisplay />
          </div>

          {/* Apostas da rodada */}
          <div className="glass rounded-2xl p-4">
            <BetsList />
          </div>

          {/* Historial */}
          <div className="glass rounded-2xl p-4">
            <RoundHistory />
          </div>
        </div>

        {/* Panel de apuesta — 1 columna */}
        <div className="lg:col-span-1">
          <BetPanel
            onBetPlaced={() => {
              fetchMyBet();
              setTimeout(() => refetch(), 2000);
            }}
            onCashout={() => {
              fetchMyBet();
              setTimeout(() => refetch(), 2000);
            }}

          />
          <div className="glass rounded-2xl p-4">
            <Leaderboard />
          </div>
        </div>
      </main>
    </div>
  );
}

function HashDisplay() {
  const { hash } = useGameStore();
  if (!hash) return null;
  return (
    <div className="w-full mt-2">
      <p className="text-gray-600 text-xs text-center font-game uppercase tracking-widest mb-1">
        Provably Fair Hash
      </p>
      <p className="text-gray-700 text-xs text-center font-mono truncate px-4">
        {hash}
      </p>
    </div>
  );
}