/**
 * Optional Cloudflare Worker template for server-side AI "جرّبها في منزلك".
 *
 * Security invariants:
 * - API keys (`FAL_KEY` or `GEMINI_API_KEY`) live ONLY in Cloudflare Worker secrets.
 * - Customer room photos are processed in-memory and NEVER persisted or logged.
 * - Enforces CORS allow-list and strict request validation.
 *
 * Deploy steps: see server/README.md
 */

export interface Env {
  FAL_KEY?: string;
  ALLOWED_ORIGIN?: string;
  MODEL?: string; // e.g. "fal-ai/flux-3/klein-edit" (~$0.009) or "fal-ai/flux-3/edit-image" (~$0.048)
}

interface RequestPayload {
  mode: "place" | "edit";
  roomImageDataUrl: string;
  productImageUrl: string;
  productTitle: string;
  productModel?: string;
  dimensions?: string;
  prompt: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const allowedOrigin = env.ALLOWED_ORIGIN || "https://aboody16.github.io";
    const origin = request.headers.get("Origin") || "";
    const corsHeaders: Record<string, string> = {
      "Access-Control-Allow-Origin":
        origin === allowedOrigin || origin.startsWith("http://localhost:")
          ? origin
          : allowedOrigin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Cache-Control": "no-store",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405, headers: corsHeaders });
    }

    if (!env.FAL_KEY) {
      return new Response(
        JSON.stringify({ error: "FAL_KEY secret is not configured on the worker." }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    try {
      const body = (await request.json()) as Partial<RequestPayload>;
      if (!body.roomImageDataUrl || !body.productImageUrl || !body.prompt) {
        return new Response(JSON.stringify({ error: "Missing required fields." }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (body.roomImageDataUrl.length > 8_000_000) {
        return new Response(JSON.stringify({ error: "Image payload too large." }), {
          status: 413,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const modelEndpoint = env.MODEL || "fal-ai/flux-3/edit-image";
      const falRes = await fetch(`https://fal.run/${modelEndpoint}`, {
        method: "POST",
        headers: {
          Authorization: `Key ${env.FAL_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: body.prompt,
          image_urls: [body.roomImageDataUrl, body.productImageUrl],
          output_format: "jpeg",
        }),
      });

      if (!falRes.ok) {
        return new Response(JSON.stringify({ error: "Upstream AI error." }), {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const data = (await falRes.json()) as {
        images?: Array<{ url?: string }>;
        image?: { url?: string };
      };
      const outUrl = data.images?.[0]?.url || data.image?.url;
      if (!outUrl) {
        return new Response(JSON.stringify({ error: "No output image returned." }), {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify({ imageDataUrl: outUrl }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } catch {
      return new Response(JSON.stringify({ error: "Invalid request payload." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  },
};
