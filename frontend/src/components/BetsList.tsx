import { useEffect } from 'react';
import { useGameStore } from '../stores/game.store';
import { getSocket } from '../services/socket';
import { api } from '../services/api';

export function BetsList() {
  const { bets, setBets, roundId, status } = useGameStore();

  const fetchBets = async () => {
    if (!roundId) return;
    try {
      const data = await api.get(`/games/rounds/current`);
      setBets(data.bets || []);
    } catch {}
  };

  useEffect(() => {
    fetchBets();
  }, [roundId]);

  useEffect(() => {
    const socket = getSocket();

    socket.on('round:betting', () => setBets([]));
    socket.on('round:crashed', () => fetchBets());

    return () => {
      socket.off('round:betting');
      socket.off('round:crashed');
    };
  }, []);

  if (bets.length === 0) {
    return (
      <div className="w-full">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-gray-400 text-xs font-game uppercase tracking-widest flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse inline-block"/>
            Apostas da Rodada
          </h3>
          <span className="text-gray-600 text-xs font-game">0 jogadores</span>
        </div>
        <p className="text-gray-700 text-sm font-game text-center py-4">Nenhuma aposta ainda...</p>
      </div>
    );
  }

  const won = bets.filter(b => b.status === 'won').length;
  const lost = bets.filter(b => b.status === 'lost').length;
  const pending = bets.filter(b => b.status === 'pending').length;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-gray-400 text-xs font-game uppercase tracking-widest flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse inline-block"/>
          Apostas da Rodada
        </h3>
        <div className="flex gap-3 text-xs font-game">
          <span className="text-blue-400">{pending} ativos</span>
          <span className="text-green-400">{won} ganhos</span>
          <span className="text-red-400">{lost} perdidos</span>
        </div>
      </div>

      <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
        {bets.map((bet) => (
          <div
            key={bet.id}
            className={`flex items-center justify-between rounded-lg px-3 py-2 border transition-all ${
              bet.status === 'won'
                ? 'bg-green-500/10 border-green-500/30'
                : bet.status === 'lost'
                ? 'bg-red-500/10 border-red-500/30'
                : 'bg-blue-500/10 border-blue-500/20'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-sm">
                {bet.status === 'won' ? '💰' : bet.status === 'lost' ? '💥' : '🥊'}
              </span>
              <span className="text-gray-400 text-xs font-mono">
                {bet.playerId.slice(0, 8)}...
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-white text-xs font-black font-game">
                ${(Number(bet.amount) / 100).toFixed(2)}
              </span>
              {bet.status === 'won' && bet.cashoutAt && (
                <span className="text-green-400 text-xs font-black font-game neon-green">
                  {bet.cashoutAt.toFixed(2)}x
                </span>
              )}
              {bet.status === 'pending' && status === 'running' && (
                <span className="text-blue-400 text-xs font-game animate-pulse">
                  em jogo
                </span>
              )}
              {bet.status === 'lost' && (
                <span className="text-red-400 text-xs font-game">
                  perdeu
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}