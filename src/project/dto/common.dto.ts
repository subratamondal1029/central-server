import { z } from "zod";

export const idSchema = z.string().min(1).transform(Number).pipe(z.number().int().positive());

export type IdDto = z.infer<typeof idSchema>;

export const uppercaseEnumSchema = <T extends Record<string, string>>(enumObj: T) =>
  z.preprocess((val) => (typeof val === "string" ? val.toUpperCase() : val), z.enum(enumObj));

export const tagsQuerySchema = z.preprocess(
  (val) =>
    typeof val === "string"
      ? val
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      : val,
  z.array(z.string().min(1).toLowerCase())
);
