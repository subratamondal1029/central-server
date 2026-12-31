import { SetMetadata } from "@nestjs/common";

export const RAW_RESPONSE_KEY = "rawResponse";

/**
 * Marks a route handler to bypass `ResponseInterceptor` wrapping.
 */
export const RawResponse = () => SetMetadata(RAW_RESPONSE_KEY, true);
