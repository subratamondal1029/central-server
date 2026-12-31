import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  StreamableFile,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Response } from "express";
import { map, type Observable } from "rxjs";

import { ErrorResponse, SuccessResponse } from "./api-response.js";
import { RAW_RESPONSE_KEY } from "./decorator/raw-response.decorator.js";

/**
 * Global interceptor that wraps JSON controller return values in a standardized `SuccessResponse`.
 */
@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const isRaw = this.reflector.getAllAndOverride<boolean>(RAW_RESPONSE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isRaw) {
      return next.handle();
    }

    const response = context.switchToHttp().getResponse<Response>();

    return next.handle().pipe(
      map((data: unknown) => {
        if (response.headersSent) {
          return data;
        }

        if (data instanceof StreamableFile || Buffer.isBuffer(data)) {
          return data;
        }

        const contentType = response.getHeader("content-type");
        if (typeof contentType === "string" && !contentType.includes("application/json")) {
          return data;
        }

        if (data instanceof SuccessResponse || data instanceof ErrorResponse) {
          response.status(data.statusCode);
          return data;
        }

        return new SuccessResponse(response.statusCode, "Success", data ?? null);
      })
    );
  }
}
