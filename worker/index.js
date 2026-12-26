export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const headers = {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    if (url.pathname === "/api/health") {
      return Response.json({
        success: true,
        service: "ALPHA TECHNOLOGIES API",
        status: "online",
        database: Boolean(env.DB)
      }, { headers });
    }

    return Response.json({
      success: false,
      message: "ALPHA TECHNOLOGIES API",
      status: "endpoint_not_found"
    }, { status: 404, headers });
  }
};
