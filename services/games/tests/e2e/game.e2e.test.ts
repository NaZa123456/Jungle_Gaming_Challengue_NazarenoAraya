// @ts-ignore
import { describe, it, expect, beforeAll } from 'bun:test';

const API = 'http://localhost:8000';
const KEYCLOAK = 'http://localhost:8080';

async function getToken(): Promise<string> {
  const res = await fetch(`${KEYCLOAK}/realms/crash-game/protocol/openid-connect/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'password',
      client_id: 'crash-game-client',
      username: 'player',
      password: 'player123',
    }),
  });
  const data = await res.json();
  return data.access_token;
}

async function waitForStatus(status: string, timeout = 30): Promise<any> {
  for (let i = 0; i < timeout; i++) {
    const res = await fetch(`${API}/games/rounds/current`);
    const round = await res.json();
    if (round.status === status) return round;
    await new Promise(r => setTimeout(r, 1000));
  }
  throw new Error(`Timeout waiting for ${status}`);
}

async function waitForBetting(): Promise<any> {
  return waitForStatus('betting');
}

async function waitForRunning(): Promise<any> {
  return waitForStatus('running');
}

describe('Game E2E', () => {
  let token: string;

  beforeAll(async () => {
    token = await getToken();
  }, 10000);

  it('should get current round', async () => {
    const res = await fetch(`${API}/games/rounds/current`);
    expect(res.status).toBe(200);
    const round = await res.json();
    expect(round.id).toBeDefined();
    expect(['betting', 'running', 'crashed']).toContain(round.status);
  });

  it('should get round history', async () => {
    const res = await fetch(`${API}/games/rounds/history`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.data).toBeDefined();
    expect(Array.isArray(data.data)).toBe(true);
  });

  it('should reject bet without auth', async () => {
    const res = await fetch(`${API}/games/bet`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: 10 }),
    });
    expect(res.status).toBe(401);
  });

  it('should reject bet below minimum', async () => {
    await waitForBetting();
    const res = await fetch(`${API}/games/bet`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ amount: 0.5 }),
    });
    expect(res.status).toBe(400);
  }, 30000);

  it('should reject bet above maximum', async () => {
    await waitForBetting();
    const res = await fetch(`${API}/games/bet`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ amount: 1001 }),
    });
    expect(res.status).toBe(400);
  }, 30000);

  it('should place bet and reject double bet', async () => {
    let round = await waitForBetting();

    const betsRes = await fetch(`${API}/games/bets/me?limit=1`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const betsData = await betsRes.json();
    const lastBet = betsData.data[0];

    if (lastBet?.roundId === round.id) {
      await waitForRunning();
      round = await waitForBetting();
    }

    const res1 = await fetch(`${API}/games/bet`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ amount: 1 }),
    });
    expect(res1.status).toBe(201);
    const bet = await res1.json();
    expect(bet.id).toBeDefined();
    expect(bet.status).toBe('pending');

    const res2 = await fetch(`${API}/games/bet`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ amount: 1 }),
    });
    expect(res2.status).toBe(400);
  }, 60000);

  it('should reject bet during running phase', async () => {
    await waitForRunning();
    const res = await fetch(`${API}/games/bet`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ amount: 1 }),
    });
    expect(res.status).toBe(400);
  }, 30000);

  it('should reject cashout without active bet', async () => {
    await waitForBetting();
    const res = await fetch(`${API}/games/bet/cashout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    expect(res.status).toBe(400);
  }, 30000);

  it('should verify provably fair for past rounds', async () => {
    const histRes = await fetch(`${API}/games/rounds/history`);
    const hist = await histRes.json();
    if (hist.data.length === 0) return;
    const roundId = hist.data[0].id;
    const res = await fetch(`${API}/games/rounds/${roundId}/verify`);
    expect(res.status).toBe(200);
    const verify = await res.json();
    expect(verify.isValid).toBe(true);
    expect(verify.computedCrashPoint).toBeDefined();
  });

  it('should get player bet history', async () => {
    const res = await fetch(`${API}/games/bets/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.data).toBeDefined();
    expect(Array.isArray(data.data)).toBe(true);
  });
});