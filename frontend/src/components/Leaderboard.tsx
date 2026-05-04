import { useState, useEffect } from 'react';
import { getSocket } from '../services/socket';
import { api } from '../services/api';

interface LeaderEntry {
  playerId: string;
  totalWon: number;
  totalBet: number;
  profit: number;
  wins: number;
  losses: number;
}

export function Leaderboard() {
  const [entries, setEntries] = useState<LeaderEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaderboard = async () => {
    try {
      const data = await api.get('/games/rounds/history?limit=50');
      const rounds = data.data;

      const playerMap = new Map<string, LeaderEntry>();

      for (const round of rounds) {
        const roundData = await api.get(`/games/rounds/current`);
        const bets = roundData.bets || [];

        for (const bet of bets) {
          const existing = playerMap.get(bet.playerId) || {
            playerId: bet.playerId,
            totalWon: 0,
            totalBet: 0,
            profit: 0,
            wins: 0,
            losses: 0,
          };

          existing.totalBet += Number(bet.amount);
          if (bet.status === 'won') {
            existing.totalWon += Number(bet.payout || 0);
            existing.wins++;
          } else if (bet.status === 'lost') {
            existing.losses++;
          }
          existing.profit = existing.totalWon - existing.totalBet;
          playerMap.set(bet.playerId, existing);
        }
      }

      const sorted = Array.from(playerMap.values())
        .sort((a, b) => b.profit - a.profit)
        .slice(0, 10);

      setEntries(sorted);
    } catch {
      setEntries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
    const socket = getSocket();
    socket.on('round:crashed', () => setTimeout(fetchLeaderboard, 3000));
    return () => { socket.off('round:crashed'); };
  }, []);

  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-gray-400 text-xs font-game uppercase tracking-widest flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse inline-block"/>
          Leaderboard
        </h3>
        <span className="text-gray-600 text-xs font-game">Top 10</span>
      </div>

      {loading && (
        <div className="text-center py-4">
          <p className="text-gray-600 text-xs font-game animate-pulse">Carregando...</p>
        </div>
      )}

      {!loading && entries.length === 0 && (
        <p className="text-gray-700 text-sm font-game text-center py-4">
          Sem dados ainda...
        </p>
      )}

      {!loading && entries.length > 0 && (
        <div className="flex flex-col gap-2">
          {entries.map((entry, i) => (
            <div
              key={entry.playerId}
              className={`flex items-center justify-between rounded-lg px-3 py-2 border transition-all ${
                i === 0 ? 'bg-yellow-500/10 border-yellow-500/30' :
                i === 1 ? 'bg-gray-400/10 border-gray-400/20' :
                i === 2 ? 'bg-orange-500/10 border-orange-500/20' :
                'bg-gray-800/50 border-gray-700/30'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-sm w-6 text-center">
                  {medals[i] || `${i + 1}`}
                </span>
                <span className="text-gray-400 text-xs font-mono">
                  {entry.playerId.slice(0, 8)}...
                </span>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-gray-600 text-xs font-game">Vitórias</p>
                  <p className="text-blue-400 text-xs font-black font-game">{entry.wins}</p>
                </div>
                <div className="text-center">
                  <p className="text-gray-600 text-xs font-game">Lucro</p>
                  <p className={`text-xs font-black font-game ${entry.profit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {entry.profit >= 0 ? '+' : ''}${(entry.profit / 100).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}