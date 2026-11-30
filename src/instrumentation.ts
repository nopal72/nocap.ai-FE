export async function register() {
  // Next.js 16 runs instrumentation in the Node.js runtime as `nodejs`.
  // Only start the MSW server outside production so real APIs are used in prod.
  if (
    process.env.NEXT_RUNTIME === 'nodejs' &&
    process.env.NODE_ENV !== 'production'
  ) {
    const { server } = await import('./mock/node');
    server.listen();
  }
}
