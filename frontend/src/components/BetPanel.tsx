import { useState } from 'react';
import { useGameStore } from '../stores/game.store';
import { useAuthStore } from '../stores/auth.store';
import { api } from '../services/api';
import toast from 'react-hot-toast';
import { sounds } from '../hooks/useSounds';


interface BetPanelProps {
  onBetPlaced: () => void;
  onCashout: () => void;
}

export function BetPanel({ onBetPlaced, onCashout }: BetPanelProps) {
  const { status, multiplier, myBet, setAutoCashout } = useGameStore();
  const { user } = useAuthStore();
  const [amount, setAmount] = useState('10');
  const [loading, setLoading] = useState(false);
  const [autoCashoutInput, setAutoCashoutInput] = useState('');

  const placeBet = async () => {
    if (!user) return toast.error('Precisas fazer login');
    const value = parseFloat(amount);
    if (isNaN(value) || value < 1 || value > 1000) {
      return toast.error('Aposta entre $1.00 e $1000.00');
    }
    try {
      setLoading(true);
      await api.post('/games/bet', { amount: value }, user.token);
      sounds.bet();
      toast.success('Aposta realizada! 🥊');
      onBetPlaced();
    } catch (err: any) {
      toast.error(err.message || 'Erro ao apostar');
    } finally {
      setLoading(false);
    }
  };

  const cashout = async () => {
    if (!user) return;
    try {
      setLoading(true);
      await api.post('/games/bet/cashout', {}, user.token);
      sounds.cashout();
      toast.success(`Cashout a ${multiplier.toFixed(2)}x! 💰`);
      onCashout();
    } catch (err: any) {
      toast.error(err.message || 'Erro ao fazer cashout');
    } finally {
      setLoading(false);
    }
  };

  const potentialPayout = myBet
    ? (Number(myBet.amount) / 100 * multiplier).toFixed(2)
    : null;

  return (
    <div className="glass corner-border rounded-2xl p-4 border border-gray-800 flex flex-col gap-4">
      <h3 className="text-gray-400 text-xs font-game uppercase tracking-widest flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse inline-block"/>
        Painel de Apostas
      </h3>

      {status === 'betting' && !myBet && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-gray-500 text-xs uppercase tracking-widest font-game">Valor ($)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="1"
              max="1000"
              className="bg-gray-800 text-white rounded-lg px-4 py-3 text-lg font-black border border-gray-700 focus:border-purple-500 outline-none font-game"
            />
          </div>

          <div className="flex gap-2">
            {[1, 5, 10, 50, 100].map((v) => (
              <button
                key={v}
                onClick={() => setAmount(String(v))}
                className="flex-1 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-purple-500 text-white text-xs py-2 rounded-lg transition font-game"
              >
                ${v}
              </button>
            ))}
          </div>

          {/* Auto cashout */}
          <div className="flex flex-col gap-1">
            <label className="text-gray-500 text-xs uppercase tracking-widest font-game">
              Auto Cashout (opcional)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="ex: 2.00"
                min="1.01"
                step="0.1"
                value={autoCashoutInput}
                onChange={(e) => {
                  setAutoCashoutInput(e.target.value);
                  const val = parseFloat(e.target.value);
                  setAutoCashout(isNaN(val) ? null : val);
                }}
                className="flex-1 bg-gray-800 text-white rounded-lg px-3 py-2 text-sm border border-gray-700 focus:border-yellow-500 outline-none font-game"
              />
              <span className="text-yellow-400 text-sm font-game font-black">x</span>
            </div>
            {autoCashoutInput && (
              <p className="text-yellow-400 text-xs font-game">
                Cashout automático em {autoCashoutInput}x
              </p>
            )}
          </div>

          <button
            onClick={placeBet}
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-black py-4 rounded-xl text-lg transition font-game tracking-wider"
          >
            {loading ? 'Apostando...' : '🥊 APOSTAR'}
          </button>
        </div>
      )}

      {status === 'betting' && myBet && (
        <div className="text-center py-6 flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-purple-500/20 border border-purple-500/50 flex items-center justify-center">
            <span className="text-2xl">🥊</span>
          </div>
          <p className="text-gray-400 font-game text-sm uppercase tracking-widest">Aposta registrada</p>
          <p className="text-white font-black text-3xl font-game">${(Number(myBet.amount) / 100).toFixed(2)}</p>
          {autoCashoutInput && (
            <p className="text-yellow-400 text-xs font-game">Auto cashout em {autoCashoutInput}x</p>
          )}
          <p className="text-purple-400 text-sm font-game animate-pulse">Aguardando início...</p>
        </div>
      )}

      {status === 'running' && myBet && myBet.status === 'pending' && (
        <div className="flex flex-col gap-4">
          <div className="text-center glass rounded-xl p-4">
            <p className="text-gray-500 text-xs font-game uppercase tracking-widest">Ganho potencial</p>
            <p className="text-green-400 font-black text-4xl font-game neon-green">${potentialPayout}</p>
            <p className="text-gray-600 text-xs font-game mt-1">
              ${(Number(myBet.amount) / 100).toFixed(2)} × {multiplier.toFixed(2)}x
            </p>
          </div>
          <button
            onClick={cashout}
            disabled={loading}
            className="w-full bg-green-500 hover:bg-green-400 disabled:opacity-50 text-white font-black py-4 rounded-xl text-lg transition font-game tracking-wider animate-pulse"
          >
            {loading ? 'Processando...' : `💰 CASHOUT ${multiplier.toFixed(2)}x`}
          </button>
        </div>
      )}

      {status === 'running' && myBet && myBet.status === 'won' && (
        <div className="text-center py-6 flex flex-col items-center gap-3">
          <span className="text-5xl">🏆</span>
          <p className="text-green-400 font-black text-2xl font-game neon-green">CASHOUT FEITO!</p>
          <p className="text-white font-black text-3xl font-game">${(Number(myBet.payout) / 100).toFixed(2)}</p>
          <p className="text-gray-500 text-sm font-game">a {myBet.cashoutAt?.toFixed(2)}x</p>
        </div>
      )}

      {status === 'running' && !myBet && (
        <div className="text-center py-6 flex flex-col items-center gap-3">
          <span className="text-4xl opacity-30">🥊</span>
          <p className="text-gray-600 font-game text-sm uppercase tracking-widest">Rodada em curso</p>
          <p className="text-gray-700 text-xs font-game">Aguarda a próxima rodada</p>
        </div>
      )}

      {status === 'crashed' && (
        <div className="text-center py-6 flex flex-col items-center gap-3">
          {myBet?.status === 'won' ? (
            <>
              <span className="text-5xl">🏆</span>
              <p className="text-green-400 font-black text-xl font-game neon-green">Ganhaste!</p>
              <p className="text-white font-black text-3xl font-game">${(Number(myBet.payout) / 100).toFixed(2)}</p>
            </>
          ) : myBet?.status === 'lost' ? (
            <>
              <span className="text-5xl">💥</span>
              <p className="text-red-400 font-black text-xl font-game neon-red">Nocauteado!</p>
              <p className="text-gray-500 text-sm font-game">Perdeste ${(Number(myBet.amount) / 100).toFixed(2)}</p>
            </>
          ) : (
            <>
              <span className="text-4xl opacity-30">🥊</span>
              <p className="text-gray-600 font-game text-sm">Nova rodada em breve...</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}