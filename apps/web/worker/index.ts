import api from "api";
import web from "vinext/server/fetch-handler";

function isApiRequest(request: Request): boolean {
  const { pathname } = new URL(request.url);
  return pathname === "/api" || pathname.startsWith("/api/");
}

// Web と API を1つの Worker で動かす。分けると、プレビューの Web が本番の API を呼んでしまう
export default {
  fetch(request, env, ctx) {
    return isApiRequest(request)
      ? api.fetch(request, env, ctx)
      : web.fetch(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
