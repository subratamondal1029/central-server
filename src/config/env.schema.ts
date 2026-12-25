import { z } from "zod";

const envNumber = (defaultValue?: number) => {
  const schema = z.string().min(1).transform(Number).pipe(z.number().int().positive());

  return defaultValue === undefined ? schema : schema.default(defaultValue);
};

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
});

export type Env = z.infer<typeof envSchema>;
