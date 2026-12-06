import { createDecipheriv, createHash, createHmac, timingSafeEqual } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { WORKLOG } from "./data";

// 히즈앱 작업 기록 페이지 (/worklog) — 비밀번호를 넣은 사람만 본다 (2026-12-06).
// 이 저장소는 GitHub 에 공개돼 있어 페이지를 그대로 두면 비밀번호와 상관없이 읽힌다 → 내용은 암호화한 채로만 저장소에 두고(./data.ts),
// 푸는 열쇠(WORKLOG_KEY)와 비밀번호(WORKLOG_PASSWORD)는 Vercel 환경 변수에만 있다. 풀기는 비밀번호가 맞은 요청에서만 서버가 한다.
// 내용 고치기: 앱 저장소 쪽 작업 기록 도구의 publish-web.cjs 가 ./data.ts 를 다시 만든다 (손으로 고치지 않는다).

const COOKIE = "worklog_pass";
const MAX_AGE = 60 * 60 * 24 * 30;
const PRIVATE_HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
};

function secrets() {
  const key = process.env.WORKLOG_KEY ?? "";
  const password = process.env.WORKLOG_PASSWORD ?? "";
  if (!/^[0-9a-f]{64}$/.test(key) || !password) return null;
  return { key: Buffer.from(key, "hex"), password };
}

const digest = (text: string) => createHash("sha256").update(text).digest();

/** 들어온 표: 끝나는 때 + 서명. 비밀번호를 바꾸면 전에 준 표는 모두 못 쓴다 */
function sign(key: Buffer, password: string, expires: number) {
  return createHmac("sha256", key).update(`worklog:${expires}:${digest(password).toString("hex")}`).digest("hex");
}

function hasPass(request: Request, key: Buffer, password: string) {
  const cookie = (request.headers.get("cookie") ?? "").split(/;\s*/).find((one) => one.startsWith(`${COOKIE}=`));
  if (!cookie) return false;
  const [expires, signature] = cookie.slice(COOKIE.length + 1).split(".");
  if (!/^\d+$/.test(expires ?? "") || !/^[0-9a-f]{64}$/.test(signature ?? "")) return false;
  if (Number(expires) < Date.now()) return false;
  return timingSafeEqual(Buffer.from(signature, "hex"), Buffer.from(sign(key, password, Number(expires)), "hex"));
}

function page(key: Buffer) {
  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(WORKLOG.iv, "base64"));
  decipher.setAuthTag(Buffer.from(WORKLOG.tag, "base64"));
  const packed = Buffer.concat([decipher.update(Buffer.from(WORKLOG.data, "base64")), decipher.final()]);
  return gunzipSync(packed).toString("utf8");
}

function gate(message: string | null, status: number) {
  const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>히즈앱 작업 기록</title>
<style>
:root { --bg: #F6F4FA; --card: #FFFFFF; --soft: #ECE8F4; --ink: #1D1826; --mute: #6E6780; --accent: #8A2BE2; --on-accent: #FFFFFF; --warn: #B3261E; }
@media (prefers-color-scheme: dark) { :root { --bg: #15121C; --card: #1F1B29; --soft: #2A2538; --ink: #F1EEF7; --mute: #A39CB6; --accent: #B57BFF; --on-accent: #15121C; --warn: #FF8A80; color-scheme: dark } }
*, *::before, *::after { box-sizing: border-box; }
html, body { height: 100%; }
body { margin: 0; background: var(--bg); color: var(--ink); font-family: system-ui, -apple-system, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif; font-size: 15px; line-height: 1.55;
  display: flex; align-items: center; justify-content: center; padding: 24px max(16px, env(safe-area-inset-right, 0px)) 24px max(16px, env(safe-area-inset-left, 0px)); }
form { width: 100%; max-width: 360px; background: var(--card); border-radius: 22px; padding: 28px 24px 24px; display: flex; flex-direction: column; gap: 14px; }
h1 { font-size: 24px; font-weight: 900; letter-spacing: -0.02em; margin: 0; }
p { margin: 0; color: var(--mute); font-size: 13px; }
label { font-size: 13px; font-weight: 700; margin-top: 6px; }
input { font: inherit; font-size: 16px; color: var(--ink); background: var(--soft); border: 0; border-radius: 12px; padding: 0 14px; height: 48px; width: 100%; }
input:focus-visible, button:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
button { font: inherit; font-size: 15px; font-weight: 800; color: var(--on-accent); background: var(--accent); border: 0; border-radius: 12px; height: 48px; cursor: pointer; }
.warn { color: var(--warn); font-weight: 700; }
</style>
</head>
<body>
<form method="post" action="/worklog">
  <h1>히즈앱 작업 기록</h1>
  <p>비밀번호를 아는 사람만 볼 수 있어요.</p>
  <label for="password">비밀번호</label>
  <input id="password" name="password" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false" required autofocus>
  ${message ? `<p class="warn" role="alert">${message}</p>` : ""}
  <button type="submit">들어가기</button>
</form>
</body>
</html>`;
  return new Response(html, { status, headers: PRIVATE_HEADERS });
}

export async function GET(request: Request) {
  const secret = secrets();
  if (!secret) return gate("아직 준비 중이에요.", 503);
  if (!hasPass(request, secret.key, secret.password)) return gate(null, 401);
  return new Response(page(secret.key), { headers: PRIVATE_HEADERS });
}

export async function POST(request: Request) {
  const secret = secrets();
  if (!secret) return gate("아직 준비 중이에요.", 503);
  const form = await request.formData().catch(() => null);
  const typed = form?.get("password");
  const matches = typeof typed === "string" && timingSafeEqual(digest(typed.trim()), digest(secret.password));
  if (!matches) {
    // 틀리면 조금 기다렸다 답한다 (연달아 넣어 보기를 느리게)
    await new Promise((resolve) => setTimeout(resolve, 800));
    return gate("비밀번호가 맞지 않아요.", 401);
  }
  const expires = Date.now() + MAX_AGE * 1000;
  return new Response(null, {
    status: 303,
    headers: {
      Location: "/worklog",
      "Cache-Control": "private, no-store",
      "Set-Cookie": `${COOKIE}=${expires}.${sign(secret.key, secret.password, expires)}; Path=/worklog; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
    },
  });
}
