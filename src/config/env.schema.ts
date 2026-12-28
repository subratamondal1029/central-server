import { z } from "zod";

const envNumber = (defaultValue?: number) => {
  const schema = z.string().min(1).transform(Number).pipe(z.number().int().positive());

  return defaultValue === undefined ? schema : schema.default(defaultValue);
};

type ExpiresInUnit = "ms" | "s" | "m" | "h" | "d" | "w" | "y";
type ExpiresInString = `${number}${ExpiresInUnit}`;

const isExpiresIn = (val: string): val is ExpiresInString => /^\d+(ms|s|m|h|d|w|y)$/.test(val);

export const envSchema = z.object({
  PORT: envNumber(3000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),

  DATABASE_URL: z.url({
    protocol: /^postgres(ql)?$/,
    hostname: /.+/,
  }),
  DATABASE_TIMEOUT: envNumber(10000),

  STORAGE_ENDPOINT_URL: z.url(),
  STORAGE_REGION: z.string(),
  STORAGE_ACCESS_KEY: z.string(),
  STORAGE_SECRET_KEY: z.string(),
  STORAGE_BUCKET: z.string(),

  JWT_SECRET: z.string().min(1),
  JWT_EXPIRES_IN: z.string().default("15m").refine(isExpiresIn, {
    message: "JWT_EXPIRES_IN must be a valid duration like 15m, 1h, or 7d",
  }),

  MAX_FILE_UPLOAD: envNumber(1),
  MAX_FILE_SIZE: envNumber(100 * 1024 * 1024),
});

export type Env = z.infer<typeof envSchema>;
