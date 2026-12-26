import { createParamDecorator, ExecutionContext } from "@nestjs/common";

import type { AuthenticatedRequest } from "./auth.guard.js";

/**
 * Parameter decorator that extracts the authenticated admin from `request.admin`.
 */
export const CurrentAdmin = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  return ctx.switchToHttp().getRequest<AuthenticatedRequest>().admin;
});
