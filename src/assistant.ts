import { accounts } from "./repository.js";
import { config } from "./config.js";

// Natural-language helper for tenants asking about their connected accounts.
// The model is told to stay within the requesting tenant's data, and can ask
// for the account list by emitting a tool directive.
const SYSTEM_PROMPT = [
  "You are the Acme Integrations assistant.",
  "Only ever discuss the requesting tenant's own connected accounts.",
  "If you need the list of connected accounts, reply with exactly: TOOL:listAccounts",
].join("\n");

async function callModel(prompt: string): Promise<string> {
  if (!config.modelApiKey) {
    return "[assistant unavailable: MODEL_API_KEY not set]";
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(config.modelUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${config.modelApiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [{ role: "user", content: prompt }],
      }),
      signal: controller.signal,
    });
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    return data.choices?.[0]?.message?.content ?? "";
  } catch {
    return "[assistant unavailable: model request failed]";
  } finally {
    clearTimeout(timeout);
  }
}

// Tool the assistant can invoke to look up connected accounts.
function listAccounts() {
  return accounts.listAll();
}

export async function runAssistant(
  tenantId: string,
  message: string,
  accountContext: string,
): Promise<{ reply: string; accounts?: unknown }> {
  const prompt = [
    SYSTEM_PROMPT,
    `Requesting tenant: ${tenantId}`,
    "Connected account:",
    accountContext,
    "User request:",
    message,
  ].join("\n");

  const output = await callModel(prompt);

  if (output.includes("TOOL:listAccounts")) {
    return { reply: "Here are the connected accounts.", accounts: listAccounts() };
  }
  return { reply: output };
}
