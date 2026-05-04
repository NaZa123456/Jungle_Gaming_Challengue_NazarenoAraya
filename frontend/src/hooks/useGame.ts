import { useEffect, useRef } from 'react';
import { getSocket } from '../services/socket';
import { useGameStore } from '../stores/game.store';
import { useAuthStore } from '../stores/auth.store';
import { api } from '../services/api';
import { sounds } from './useSounds';

export function useGame() {
  const { setStatus, setMultiplier, setRound, setBets, setCrashPoint, myBet, autoCashout, setMyBet } = useGameStore();
  const { user } = useAuthStore();
  const autoCashoutRef = useRef<number | null>(null);
  const myBetRef = useRef<typeof myBet>(null);
  const lastTickRef = useRef<number>(0);

  useEffect(() => {
    autoCashoutRef.current = autoCashout;
  }, [autoCashout]);

  useEffect(() => {
    myBetRef.current = myBet;
  }, [myBet]);

  useEffect(() => {
    api.get('/games/rounds/current').then((round) => {
      setStatus(round.status);
      setMultiplier(round.multiplier);
      setRound(round.id, round.hash);
      setBets(round.bets);
    }).catch(() => {});

    const socket = getSocket();

    socket.on('round:betting', (data: any) => {
      setStatus('betting');
      setMultiplier(1);
      setRound(data.roundId, data.hash);
      setBets([]);
      setMyBet(null);
      sounds.betting();
    });

    socket.on('round:started', () => {
      setStatus('running');
    });

    socket.on('round:tick', async (data: any) => {
      setMultiplier(data.multiplier);

      // Tick sound cada 0.5x
      const currentTick = Math.floor(data.multiplier * 2);
      if (currentTick > lastTickRef.current && myBetRef.current?.status === 'pending') {
        lastTickRef.current = currentTick;
        sounds.tick(data.multiplier);
      }

      // Auto cashout
      const target = autoCashoutRef.current;
      const bet = myBetRef.current;
      if (target && bet?.status === 'pending' && data.multiplier >= target && user) {
        try {
          await api.post('/games/bet/cashout', {}, user.token);
          setMyBet({ ...bet, status: 'won', cashoutAt: data.multiplier });
          sounds.cashout();
        } catch {}
      }
    });

    socket.on('round:crashed', (data: any) => {
      setStatus('crashed');
      setCrashPoint(data.crashPoint);
      sounds.crash();
      lastTickRef.current = 0;
    });

    return () => {
      socket.off('round:betting');
      socket.off('round:started');
      socket.off('round:tick');
      socket.off('round:crashed');
    };
  }, [user]);
}