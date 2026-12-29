import type { Page } from "@playwright/test";

const CLAUDE = "https://api.anthropic.com/v1/messages";

/** Answers the app's requests to Claude in order, and records them. Nothing is sent to Anthropic. */
export async function fakeClaude(page: Page, answers: unknown[]) {
  const asked: any[] = [];
  await page.addInitScript(() => localStorage.setItem("ial.local.ai", JSON.stringify({ ...JSON.parse(localStorage.getItem("ial.local.ai") ?? "{}"), apiKey: "sk-ant-example-1234" })));
  await page.route(CLAUDE + "**", async (route) => {
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    asked.push(route.request().postDataJSON());
    const reply = { id: "msg_1", type: "message", role: "assistant", model: asked.at(-1).model, content: [{ type: "text", text: JSON.stringify(answers.shift()) }], stop_reason: "end_turn", stop_sequence: null, usage: { input_tokens: 10, output_tokens: 20 } };
    return route.fulfill({ status: 200, contentType: "application/json", headers, body: JSON.stringify(reply) });
  });
  return asked;
}

/** How many pictures a request to Claude carries. */
export const pictures = (request: any) => JSON.stringify(request.messages).match(/"type":"image"/g)?.length ?? 0;
