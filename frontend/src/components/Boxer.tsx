import { useGameStore } from '../stores/game.store';

export function Boxer() {
  const { status } = useGameStore();

  return (
    <div className="flex flex-col items-center justify-center h-64 relative">
      {status === 'betting' && <BoxerResting />}
      {status === 'running' && <BoxerTraining />}
      {status === 'crashed' && <BoxerKnockedOut />}
      {status === 'idle' && <BoxerResting />}
    </div>
  );
}

function BoxerResting() {
  return (
    <div className="flex flex-col items-center animate-pulse">
      <svg width="120" height="180" viewBox="0 0 120 180">
        {/* Cabeza */}
        <circle cx="60" cy="30" r="20" fill="#f59e0b" stroke="#d97706" strokeWidth="2"/>
        {/* Casco */}
        <ellipse cx="60" cy="20" rx="22" ry="12" fill="#dc2626"/>
        {/* Cuerpo */}
        <rect x="35" y="55" width="50" height="55" rx="8" fill="#dc2626"/>
        {/* Shorts */}
        <rect x="35" y="95" width="50" height="25" rx="4" fill="#1d4ed8"/>
        {/* Brazo izquierdo - descansando */}
        <rect x="12" y="58" width="22" height="12" rx="6" fill="#dc2626"/>
        <circle cx="10" cy="64" r="10" fill="#f59e0b" stroke="#d97706" strokeWidth="2"/>
        {/* Brazo derecho - descansando */}
        <rect x="86" y="58" width="22" height="12" rx="6" fill="#dc2626"/>
        <circle cx="110" cy="64" r="10" fill="#f59e0b" stroke="#d97706" strokeWidth="2"/>
        {/* Piernas */}
        <rect x="38" y="118" width="18" height="45" rx="6" fill="#1d4ed8"/>
        <rect x="64" y="118" width="18" height="45" rx="6" fill="#1d4ed8"/>
        {/* Zapatillas */}
        <ellipse cx="47" cy="163" rx="14" ry="7" fill="#111"/>
        <ellipse cx="73" cy="163" rx="14" ry="7" fill="#111"/>
      </svg>
      <p className="text-yellow-400 text-sm mt-2 font-bold">Descansando...</p>
    </div>
  );
}

function BoxerTraining() {
  return (
    <div className="flex flex-col items-center">
      <style>{`
        @keyframes punch-left {
          0%, 100% { transform: translateX(0px) rotate(0deg); }
          50% { transform: translateX(-20px) rotate(-15deg); }
        }
        @keyframes punch-right {
          0%, 100% { transform: translateX(0px) rotate(0deg); }
          50% { transform: translateX(20px) rotate(15deg); }
        }
        @keyframes body-bounce {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        .punch-left { animation: punch-left 0.4s ease-in-out infinite; }
        .punch-right { animation: punch-right 0.4s ease-in-out infinite 0.2s; }
        .body-bounce { animation: body-bounce 0.4s ease-in-out infinite; }
      `}</style>
      <div className="body-bounce">
        <svg width="140" height="180" viewBox="0 0 140 180">
          {/* Saco de boxeo */}
          <rect x="95" y="20" width="30" height="60" rx="12" fill="#92400e" stroke="#78350f" strokeWidth="2"/>
          <line x1="110" y1="20" x2="110" y2="5" stroke="#78350f" strokeWidth="3"/>
          {/* Cadena */}
          <circle cx="110" cy="5" r="4" fill="#6b7280"/>

          {/* Cabeza */}
          <circle cx="50" cy="30" r="20" fill="#f59e0b" stroke="#d97706" strokeWidth="2"/>
          {/* Casco */}
          <ellipse cx="50" cy="20" rx="22" ry="12" fill="#dc2626"/>
          {/* Cuerpo */}
          <rect x="25" y="55" width="50" height="55" rx="8" fill="#dc2626"/>
          {/* Shorts */}
          <rect x="25" y="95" width="50" height="25" rx="4" fill="#1d4ed8"/>
          {/* Piernas */}
          <rect x="28" y="118" width="18" height="45" rx="6" fill="#1d4ed8"/>
          <rect x="54" y="118" width="18" height="45" rx="6" fill="#1d4ed8"/>
          {/* Zapatillas */}
          <ellipse cx="37" cy="163" rx="14" ry="7" fill="#111"/>
          <ellipse cx="63" cy="163" rx="14" ry="7" fill="#111"/>
        </svg>

        {/* Brazos animados separados para poder animarlos */}
        <div className="absolute" style={{top: '58px', left: '18px'}}>
          <div className="punch-left">
            <svg width="50" height="30">
              <rect x="5" y="8" width="30" height="12" rx="6" fill="#dc2626"/>
              <circle cx="42" cy="14" r="12" fill="#f59e0b" stroke="#d97706" strokeWidth="2"/>
            </svg>
          </div>
        </div>
        <div className="absolute" style={{top: '48px', left: '68px'}}>
          <div className="punch-right">
            <svg width="50" height="30">
              <rect x="15" y="8" width="30" height="12" rx="6" fill="#dc2626"/>
              <circle cx="8" cy="14" r="12" fill="#f59e0b" stroke="#d97706" strokeWidth="2"/>
            </svg>
          </div>
        </div>
      </div>
      <p className="text-green-400 text-sm mt-2 font-bold animate-pulse">¡Treinando!</p>
    </div>
  );
}

function BoxerKnockedOut() {
  return (
    <div className="flex flex-col items-center">
      <style>{`
        @keyframes stars {
          0%, 100% { opacity: 1; transform: rotate(0deg); }
          50% { opacity: 0.3; transform: rotate(180deg); }
        }
        .star { animation: stars 0.5s ease-in-out infinite; }
        .star2 { animation: stars 0.5s ease-in-out infinite 0.16s; }
        .star3 { animation: stars 0.5s ease-in-out infinite 0.32s; }
      `}</style>
      <div className="relative">
        {/* Estrellas de knockout */}
        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 flex gap-2">
          <span className="star text-yellow-400 text-xl">⭐</span>
          <span className="star2 text-yellow-400 text-xl">⭐</span>
          <span className="star3 text-yellow-400 text-xl">⭐</span>
        </div>
        <svg width="180" height="120" viewBox="0 0 180 120">
          {/* Boxeador tumbado */}
          {/* Cuerpo horizontal */}
          <rect x="20" y="55" width="120" height="40" rx="12" fill="#dc2626"/>
          {/* Shorts */}
          <rect x="90" y="55" width="50" height="40" rx="8" fill="#1d4ed8"/>
          {/* Cabeza */}
          <circle cx="18" cy="65" r="20" fill="#f59e0b" stroke="#d97706" strokeWidth="2"/>
          {/* Casco */}
          <ellipse cx="10" cy="58" rx="14" ry="10" fill="#dc2626"/>
          {/* Ojos cerrados (X) */}
          <text x="10" y="68" fontSize="12" fill="#7f1d1d" fontWeight="bold">X</text>
          {/* Brazos */}
          <rect x="40" y="42" width="40" height="12" rx="6" fill="#dc2626" transform="rotate(-20 40 42)"/>
          <circle cx="38" cy="36" r="10" fill="#f59e0b" stroke="#d97706" strokeWidth="2"/>
          <rect x="100" y="95" width="40" height="12" rx="6" fill="#dc2626"/>
          <circle cx="148" cy="101" r="10" fill="#f59e0b" stroke="#d97706" strokeWidth="2"/>
          {/* Piernas */}
          <rect x="130" y="58" width="40" height="14" rx="6" fill="#1d4ed8" transform="rotate(15 130 58)"/>
          <rect x="130" y="78" width="40" height="14" rx="6" fill="#1d4ed8" transform="rotate(-10 130 78)"/>
          {/* Zapatillas */}
          <ellipse cx="168" cy="65" rx="12" ry="7" fill="#111"/>
          <ellipse cx="162" cy="88" rx="12" ry="7" fill="#111"/>
        </svg>
      </div>
      <p className="text-red-400 text-sm mt-4 font-bold">¡NOCAUTE! 💥</p>
    </div>
  );
}