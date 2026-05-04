import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { getSocket } from '../services/socket';

interface RoundResult {
  id: string;
  crashPoint: number;
}

export function RoundHistory() {
  const [history, setHistory] = useState<RoundResult[]>([]);

  const fetchHistory = async () => {
    try {
      const data = await api.get('/games/rounds/history?limit=20');
      setHistory(data.data);
    } catch {}
  };

  useEffect(() => {
    fetchHistory();
    const socket = getSocket();
    socket.on('round:crashed', () => {
      setTimeout(fetchHistory, 2000);
    });
    return () => { socket.off('round:crashed'); };
  }, []);

  const getStyle = (crashPoint: number) => {
    if (crashPoint >= 10) return { bg: 'bg-purple-500/20 border-purple-500/50', text: 'text-purple-300 neon-purple', icon: '🚀' };
    if (crashPoint >= 5) return { bg: 'bg-green-500/20 border-green-500/50', text: 'text-green-300 neon-green', icon: '💎' };
    if (crashPoint >= 2) return { bg: 'bg-yellow-500/20 border-yellow-500/50', text: 'text-yellow-300 neon-yellow', icon: '⚡' };
    return { bg: 'bg-red-500/20 border-red-500/50', text: 'text-red-300 neon-red', icon: '💥' };
  };

  const avg = history.length > 0
    ? (history.reduce((a, r) => a + r.crashPoint, 0) / history.length).toFixed(2)
    : '-.--';

  const highest = history.length > 0
    ? Math.max(...history.map(r => r.crashPoint)).toFixed(2)
    : '-.--';

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-gray-400 text-xs font-game uppercase tracking-widest flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse inline-block"/>
          Historial de Rondas
        </h3>
        <div className="flex gap-4">
          <div className="text-center">
            <p className="text-gray-600 text-xs font-game">Promedio</p>
            <p className="text-purple-400 text-sm font-black font-game">{avg}x</p>
          </div>
          <div className="text-center">
            <p className="text-gray-600 text-xs font-game">Máximo</p>
            <p className="text-green-400 text-sm font-black font-game">{highest}x</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {history.map((round, i) => {
          const style = getStyle(round.crashPoint);
          return (
            <div
              key={round.id}
              className={`${style.bg} border ${i === 0 ? 'scale-110' : ''} rounded-lg px-3 py-1.5 flex items-center gap-1.5 transition-all`}
            >
              <span className="text-xs">{style.icon}</span>
              <span className={`${style.text} text-xs font-black font-game`}>
                {round.crashPoint.toFixed(2)}x
              </span>
            </div>
          );
        })}
        {history.length === 0 && (
          <p className="text-gray-700 text-sm font-game">Sin historial aún...</p>
        )}
      </div>
    </div>
  );
}