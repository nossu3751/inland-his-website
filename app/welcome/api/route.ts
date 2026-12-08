// 새가족 등록 화면(/welcome)이 부르는 길: HIS 앱 서버의 함수 welcome-desk 로 그대로 넘긴다.
// 함수 주소는 서버 환경 변수에만 두고(브라우저에 싣지 않는다), 함수는 코드 · 휴대폰 표가 맞을 때만 받는다 — 여기서는 크기만 본다.

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;
/** 사진(긴 쪽 720, 100KB 안팎)이 든 등록 한 장보다 넉넉히 */
const MAX_BODY_CHARS = 1_200_000;

const answer = (body: string, status: number) =>
  new Response(body, { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!SUPABASE_URL) return answer(JSON.stringify({ status: "error" }), 503);
  const text = await request.text();
  if (text.length > MAX_BODY_CHARS) return answer(JSON.stringify({ status: "photo" }), 413);
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/welcome-desk`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(SUPABASE_ANON_KEY ? { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` } : {}),
      },
      body: text,
      cache: "no-store",
    });
    return answer(await res.text(), res.status);
  } catch {
    return answer(JSON.stringify({ status: "error" }), 502);
  }
}
