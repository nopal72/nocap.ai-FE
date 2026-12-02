import { env } from "@/config/env";

export async function register() {
  // Next.js 16 runs instrumentation in the Node.js runtime as `nodejs`.
  if (process.env.NEXT_RUNTIME === "nodejs" && env.ENABLE_API_MOCKING) {
    const { server } = await import("./testing/mocks/node");
    server.listen({ onUnhandledRequest: "bypass" });
  }
}
