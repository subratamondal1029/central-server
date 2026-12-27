class ApiResponse {
  success: boolean;
  statusCode: number;
  message: string;

  constructor(statusCode: number, message: string) {
    this.statusCode = statusCode;
    this.message = message;
    this.success = statusCode < 300;
  }
}

export class ErrorResponse extends ApiResponse {
  error: string;
  timestamp: string;
  stack: string;

  constructor(statusCode: number, message: string, error: string, stack?: string) {
    super(statusCode, message);
    this.error = error;
    this.timestamp = new Date().toISOString();

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  toJSON() {
    return {
      success: this.success,
      statusCode: this.statusCode,
      message: this.message,
      error: this.error,
    };
  }

  getStack = () => {
    return `${new Date(this.timestamp).toLocaleString("en-IN", {
      hour12: true,
    })} ${this.stack}`;
  };
}

export class SuccessResponse extends ApiResponse {
  data: unknown;

  constructor(statusCode: number, message: string, data: unknown) {
    super(statusCode, message);
    this.data = data;
  }

  toJSON() {
    return {
      success: this.success,
      statusCode: this.statusCode,
      message: this.message,
      data: this.data,
    };
  }
}
