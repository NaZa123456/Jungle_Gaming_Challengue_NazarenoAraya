import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const auth = request.headers.authorization;

    if (!auth?.startsWith('Bearer ')) throw new UnauthorizedException();

    const token = auth.split(' ')[1];
    try {
      const payload = this.jwtService.decode(token) as Record<string, any>;
      request.user = {
        id: payload.sub,
        username: payload.preferred_username,
      };
      return true;
    } catch {
      throw new UnauthorizedException();
    }
  }
}