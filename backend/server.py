"""Thin proxy: forwards all /api/* requests to Next.js on localhost:3000."""
import httpx
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

NEXT_BASE = "http://localhost:3000"
CLIENT = httpx.AsyncClient(timeout=120.0)


@app.get("/health")
async def health():
    return {"ok": True, "service": "oraculo-proxy"}


@app.api_route("/api/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"])
async def proxy(path: str, request: Request):
    url = f"{NEXT_BASE}/api/{path}"
    headers = {k: v for k, v in request.headers.items() if k.lower() not in ("host", "content-length")}
    body = await request.body()
    try:
        resp = await CLIENT.request(
            request.method,
            url,
            params=request.query_params,
            headers=headers,
            content=body,
        )
    except Exception as e:
        return Response(content=f'{{"error":"upstream_unavailable: {e}"}}', status_code=502, media_type="application/json")
    resp_headers = {k: v for k, v in resp.headers.items() if k.lower() not in ("content-encoding", "content-length", "transfer-encoding", "connection")}
    return Response(content=resp.content, status_code=resp.status_code, headers=resp_headers, media_type=resp.headers.get("content-type"))
