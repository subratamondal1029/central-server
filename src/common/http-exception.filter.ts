import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Response } from "express";
import { ZodError } from "zod";

import { Config } from "@/config/configuration.js";
import { ErrorResponse } from "./api-response.js";

/**
 * Global exception filter that converts thrown errors into a standardized `ErrorResponse`
 * and logs the stack trace without exposing it to the client.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  constructor(private readonly config: ConfigService<Config, true>) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let statusCode: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = "Internal server error";
    let error = "Internal Server Error";
    let stack: string | undefined;

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === "string") {
        message = res;
        error = exception.name;
      } else if (typeof res === "object" && res !== null) {
        if ("message" in res) {
          message = Array.isArray(res.message)
            ? res.message.join(", ")
            : typeof res.message === "string"
              ? res.message
              : exception.message;
        } else {
          message = exception.message;
        }

        if ("error" in res && typeof res.error === "string") {
          error = res.error;
        } else {
          error = exception.name;
        }
      }

      stack = exception.stack;
    } else if (exception instanceof ErrorResponse) {
      statusCode = exception.statusCode;
      message = exception.message;
      error = exception.error;
      stack = exception.getStack();
    } else if (exception instanceof ZodError) {
      statusCode = HttpStatus.BAD_REQUEST;
      message = "Invalid input";
      error = JSON.stringify(
        exception.issues.map((issue) => ({
          path: issue.path,
          message: issue.message,
        }))
      );
      stack = exception.stack;
    } else if (exception instanceof Error) {
      message = exception.message;
      error = exception.name;
      stack = exception.stack;
    }

    const errorResponse = new ErrorResponse(statusCode, message, error, stack);
    const isProduction =
      this.config.getOrThrow("app.environment", { infer: true }) === "production";

    if (!isProduction || statusCode >= 500) {
      this.logger.error(errorResponse.getStack());
    }

    response.status(statusCode).json(errorResponse);
  }
}
