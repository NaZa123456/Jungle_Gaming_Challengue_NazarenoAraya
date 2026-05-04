import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io('http://localhost:4001/game', {
      transports: ['websocket'],
    });

    socket.on('connect', () => {
      console.log('WebSocket conectado');
    });

    socket.on('disconnect', () => {
      console.log('WebSocket desconectado');
      socket = null;
    });

    socket.on('connect_error', (err) => {
      console.error('WebSocket error:', err.message);
    });
  }
  return socket;
}