import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { GameEngineService } from '../../application/game-engine.service';

@WebSocketGateway({
  cors: {
    origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173'],
    credentials: true,
  },
  namespace: '/game',
})
export class GameGateway implements OnGatewayInit {
  @WebSocketServer()
  server!: Server;

  constructor(private readonly gameEngine: GameEngineService) {}

  afterInit() {
    this.gameEngine.setEventEmitter((event) => {
      this.server.emit(event.type, event.payload);
    });
  }
}