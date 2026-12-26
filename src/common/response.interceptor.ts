import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import type { Response } from "express";
import { map, type Observable } from "rxjs";

import { ErrorResponse, SuccessResponse } from "./api-response.js";

/**
 * Global interceptor that wraps controller return values in a standardized `SuccessResponse`.
 */
@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const response = context.switchToHttp().getResponse<Response>();

    return next.handle().pipe(
      map((data: unknown) => {
        if (data instanceof SuccessResponse || data instanceof ErrorResponse) {
          response.status(data.statusCode);
          return data;
        }

        return new SuccessResponse(response.statusCode, "Success", data ?? null);
      })
    );
  }
}
