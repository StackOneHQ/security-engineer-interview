// Central config. Values load from the environment in production and fall back
// to in-source defaults for local development.

export const config = {
  port: process.env.PORT ? Number(process.env.PORT) : 4000,

  // HS256 signing secret for operator session tokens (see /ops routes).
  // Loaded from the environment in prod; this default is used in local dev.
  jwtSecret: process.env.JWT_SECRET ?? "acme-gateway",

  // Backing model for the /assistant endpoint. Optional: without a key the
  // assistant returns a stub so the gateway still boots for local review.
  modelApiKey: process.env.MODEL_API_KEY,
  modelUrl: process.env.MODEL_URL ?? "https://api.openai.com/v1/chat/completions",
  model: process.env.MODEL ?? "gpt-4o-mini",
};
