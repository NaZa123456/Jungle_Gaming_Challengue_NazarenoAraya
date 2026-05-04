import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuthStore } from '../stores/auth.store';

export function useWallet() {
  const { user } = useAuthStore();
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchBalance = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const wallet = await api.get('/wallets/me', user.token);
      setBalance(Number(wallet.balance) / 100);
    } catch {
      setBalance(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBalance();
  }, [user]);

  return { balance, loading, refetch: fetchBalance };
}