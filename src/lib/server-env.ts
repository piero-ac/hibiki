import { requireEnv } from "@/lib/require-env";

/**
 * Read lazily so a missing key only breaks AI grading (switched off for now),
 * not every Server Action that shares a module with it.
 */
export const serverEnv = {
  get openaiApiKey(): string {
    return requireEnv(process.env.OPENAI_API_KEY, "OPENAI_API_KEY");
  },
};
