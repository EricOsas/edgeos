// Dedicated staging boundary; account routes remain closed until owner authorization.
function reply(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
      'X-Content-Type-Options': 'nosniff'
    }
  });
}

export default {
  fetch: async (request, env) => {
    if (env.ENVIRONMENT !== 'staging' || !env.MYFXBOOK_DB) {
      return reply({ error: 'staging-not-configured' }, 503);
    }
    const path = new URL(request.url).pathname;
    if (request.method === 'GET' && path === '/health') {
      return reply({ environment: 'staging', readOnly: true, configured: false }, 200);
    }
    return reply({ error: 'not-authorized' }, 401);
  }
};
