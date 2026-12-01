/**
 * The API lives on the same origin under /api: a Vercel Function in production and
 * the Vite dev proxy (to FastAPI on port 8000) locally. So every path is relative.
 */
export const MAX_UPLOAD_MB = 4;

async function apiFetch(path, options) {
  const url = path.startsWith("/") ? path : `/${path}`;
  let r;
  try {
    r = await fetch(url, options);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const networkLike =
      /load failed|failed to fetch|networkerror|network request failed/i.test(
        msg
      );
    if (networkLike || e instanceof TypeError) {
      throw new Error(
        import.meta.env.DEV
          ? "Cannot reach the API. Start the backend on port 8000: cd backend && source .venv/bin/activate && uvicorn app.main:app --host 0.0.0.0 --port 8000"
          : "Cannot reach the server. Check your connection and try again."
      );
    }
    throw e;
  }
  return r;
}

export async function apiHealth() {
  const r = await apiFetch("/api/health");
  if (!r.ok) throw new Error("API unreachable");
  return r.json();
}

export async function createUser() {
  const r = await apiFetch("/api/users", { method: "POST" });
  if (!r.ok) throw new Error("Could not create session");
  return r.json();
}

function detailMessage(data) {
  if (!data || typeof data !== "object") return null;
  const { detail } = data;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail))
    return detail
      .map((d) => (typeof d === "string" ? d : d.msg || JSON.stringify(d)))
      .join(" ");
  return null;
}

export async function analyzePdf(userId, file) {
  const fd = new FormData();
  fd.append("user_id", userId);
  fd.append("file", file);
  const r = await apiFetch("/api/analyze", { method: "POST", body: fd });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    throw new Error(detailMessage(data) || r.statusText || "Upload failed");
  }
  return data;
}

export async function listAnalyses(userId) {
  const r = await apiFetch(`/api/users/${userId}/analyses`);
  if (!r.ok) throw new Error("Could not load history");
  return r.json();
}

export async function getAnalysis(analysisId) {
  const r = await apiFetch(`/api/analyses/${analysisId}`);
  if (!r.ok) throw new Error("Could not load analysis");
  return r.json();
}
