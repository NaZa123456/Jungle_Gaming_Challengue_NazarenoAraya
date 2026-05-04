import { create } from 'zustand';

interface Bet {
  id: string;
  playerId: string;
  amount: string;
  status: string;
  cashoutAt?: number;
  payout?: string;
}

interface GameStore {
  status: 'betting' | 'running' | 'crashed' | 'idle';
  multiplier: number;
  roundId: string | null;
  crashPoint: number | null;
  bets: Bet[];
  myBet: Bet | null;
  hash: string | null;
  autoCashout: number | null;
  setStatus: (status: GameStore['status']) => void;
  setMultiplier: (multiplier: number) => void;
  setRound: (roundId: string, hash: string) => void;
  setBets: (bets: Bet[]) => void;
  setMyBet: (bet: Bet | null) => void;
  setCrashPoint: (crashPoint: number) => void;
  setAutoCashout: (value: number | null) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  status: 'idle',
  multiplier: 1,
  roundId: null,
  crashPoint: null,
  bets: [],
  myBet: null,
  hash: null,
  autoCashout: null,
  setStatus: (status) => set({ status }),
  setMultiplier: (multiplier) => set({ multiplier }),
  setRound: (roundId, hash) => set({ roundId, hash }),
  setBets: (bets) => set({ bets }),
  setMyBet: (myBet) => set({ myBet }),
  setCrashPoint: (crashPoint) => set({ crashPoint }),
  setAutoCashout: (autoCashout) => set({ autoCashout }),
}));