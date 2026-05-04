import { useGameStore } from '../stores/game.store';
import { useState, useEffect } from 'react';

export function Multiplier() {
  const { multiplier, status, crashPoint } = useGameStore();
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    if (status === 'betting') {
      setCountdown(10);
      const interval = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) { clearInterval(interval); return 0; }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [status]);

  const getColor = () => {
    if (status === 'crashed') return 'text-red-500 neon-red';
    if (multiplier >= 5) return 'text-green-400 neon-green';
    if (multiplier >= 2) return 'text-yellow-400 neon-yellow';
    return 'text-white';
  };

  return (
    <div className="flex flex-col items-center justify-center py-2 w-full">
      {status === 'betting' && (
        <div className="text-center">
          <div className="font-game text-5xl font-black text-purple-400 neon-purple animate-pulse tracking-widest">
            APOSTANDO
          </div>
          <div className="mt-4 flex flex-col items-center gap-2">
            <p className="text-gray-500 text-xs font-game uppercase tracking-widest">Próxima rodada em</p>
            <div className="relative w-20 h-20">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="35" fill="none" stroke="#1f2937" strokeWidth="6"/>
                <circle
                  cx="40" cy="40" r="35"
                  fill="none"
                  stroke="#a855f7"
                  strokeWidth="6"
                  strokeDasharray={`${2 * Math.PI * 35}`}
                  strokeDashoffset={`${2 * Math.PI * 35 * (1 - countdown / 10)}`}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-game text-2xl font-black text-purple-400">{countdown}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center gap-2 mt-3">
            <div className="w-2 h-2 rounded-full bg-purple-500 animate-bounce" style={{animationDelay: '0ms'}}/>
            <div className="w-2 h-2 rounded-full bg-purple-500 animate-bounce" style={{animationDelay: '150ms'}}/>
            <div className="w-2 h-2 rounded-full bg-purple-500 animate-bounce" style={{animationDelay: '300ms'}}/>
          </div>
        </div>
      )}

      {status === 'running' && (
        <div className="text-center">
          <div className={`font-game text-8xl font-black ${getColor()} transition-all duration-100 number-flip tracking-wider`}>
            {multiplier.toFixed(2)}
            <span className="text-5xl">x</span>
          </div>
          <div className="mt-2 h-1 w-32 mx-auto rounded-full bg-gradient-to-r from-purple-500 via-green-400 to-yellow-400 animate-pulse"/>
        </div>
      )}

      {status === 'crashed' && (
        <div className="text-center">
          <div className="font-game text-8xl font-black text-red-500 neon-red tracking-wider">
            {crashPoint?.toFixed(2)}
            <span className="text-5xl">x</span>
          </div>
          <div className="font-game text-2xl font-black text-red-400 mt-2 animate-bounce tracking-widest">
            ⚡ KNOCKOUT ⚡
          </div>
        </div>
      )}

      {status === 'idle' && (
        <div className="font-game text-4xl font-black text-gray-600 tracking-widest">
          1.00x
        </div>
      )}
    </div>
  );
}