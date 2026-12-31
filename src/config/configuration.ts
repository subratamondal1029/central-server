import { envSchema } from "./env.schema.js";

export const RATE_LIMIT = {
  ttl: 60_000,
  global: 100,
  auth: 5,
  protected: 10,
} as const;

const configuration = () => {
  const env = envSchema.parse(process.env);

  return {
    app: {
      name: "Central Server",
      port: env.PORT,
      environment: env.NODE_ENV,
    },

    rateLimit: RATE_LIMIT,

    database: {
      url: env.DATABASE_URL,
      timeout: env.DATABASE_TIMEOUT,
    },

    storage: {
      endpoint: env.STORAGE_ENDPOINT_URL,
      region: env.STORAGE_REGION,
      accessKey: env.STORAGE_ACCESS_KEY,
      secretKey: env.STORAGE_SECRET_KEY,
      bucket: env.STORAGE_BUCKET,
    },

    jwt: {
      secret: env.JWT_SECRET,
      expiresIn: env.JWT_EXPIRES_IN,
    },

    fileUpload: {
      maxFileCount: env.MAX_FILE_UPLOAD,
      maxFileSize: env.MAX_FILE_SIZE,
    },
  };
};

export default configuration;
export type Config = ReturnType<typeof configuration>;
