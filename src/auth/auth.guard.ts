import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  InternalServerErrorException,
} from "@nestjs/common";
import type { Request } from "express";
import { AuthService } from "./auth.service.js";
import type { Admin } from "@/generated/prisma/client.js";
import { Reflector } from "@nestjs/core";
import { IS_OPTIONAL_AUTH_KEY } from "./optional-auth.decorator.js";

/**
 * Express request extended with the authenticated admin payload.
 */
export interface AuthenticatedRequest extends Request {
  admin?: Admin;
}

/**
 * Guard that verifies the Bearer JWT and attaches the decoded payload to `request.admin`.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly authService: AuthService,
    private readonly reflector: Reflector
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isOptional = this.reflector.getAllAndOverride<boolean>(IS_OPTIONAL_AUTH_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      if (isOptional) {
        return true;
      }

      throw new UnauthorizedException("Missing authentication token");
    }

    try {
      const payload = await this.authService.verifyToken(token);

      if (!payload) {
        if (isOptional) {
          return true;
        }
        throw new UnauthorizedException("Invalid or expired token");
      }

      request.admin = payload;
    } catch (err) {
      if (err instanceof UnauthorizedException) {
        throw err;
      }

      throw new InternalServerErrorException("An error occurred while verifying the token");
    }

    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(" ") ?? [];
    return type === "Bearer" ? token : undefined;
  }
}
