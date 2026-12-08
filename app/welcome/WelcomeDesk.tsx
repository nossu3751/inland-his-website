"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { COPY, type Lang } from "./copy";
import { Qr } from "./Qr";

// 새가족 등록 화면 (시안 28YXUVbh7LSuqYUx8dAQHk '아이패드 첫 화면 → 입력 → 등록 끝').
//  - 아이패드(desk): 코드를 한 번 넣으면 이 기기에 남는다 → 첫 화면(등록 시작하기 · 내 휴대폰으로 쓰기 QR) → 입력 → 끝(히즈앱 QR, 잠시 뒤 처음으로)
//  - 내 휴대폰(phone): 첫 화면의 QR(…/welcome?p=<표>)로 열면 바로 입력 → 끝(히즈앱 받기 단추)
// 서버는 /welcome/api 하나 (HIS 앱 서버의 welcome-desk 로 넘긴다).

const CODE_KEY = "welcome-desk-code";
/** 끝 화면이 처음 화면으로 돌아가기까지 (QR 을 비출 시간) */
const DONE_SECONDS = 45;
/** 쓰다 만 화면을 이만큼 건드리지 않으면 처음으로 (앞사람이 쓴 것이 남지 않게) */
const IDLE_MS = 3 * 60 * 1000;
/** 첫 화면 QR 의 표를 새로 받는 간격 (표는 45분짜리) */
const PASS_REFRESH_MS = 10 * 60 * 1000;
const PHOTO_SIZE = 720;
/** 끝 화면 QR · 단추의 주소 — 앱 링크(/app/…)라 앱이 있으면 앱이 바로 열린다 */
const APP_LINK = "https://www.inlandhis.com/app/welcome/";

type Stage = "loading" | "gate" | "expired" | "offline" | "start" | "form" | "done";
type Answer = { ok?: boolean; pass?: string; via?: string | null; status?: string; name?: string; token?: string };

async function call(body: Record<string, unknown>): Promise<Answer | null> {
  try {
    const res = await fetch("/welcome/api", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return (await res.json()) as Answer;
  } catch {
    return null;
  }
}

const storedCode = (): string | null => {
  try {
    return window.localStorage.getItem(CODE_KEY);
  } catch {
    return null;
  }
};
const keepCode = (code: string | null) => {
  try {
    if (code) window.localStorage.setItem(CODE_KEY, code);
    else window.localStorage.removeItem(CODE_KEY);
  } catch {
    // 저장이 막힌 브라우저: 이번에만 열린다
  }
};

/** 숫자만. 미국 번호(10자리)는 909-555-0142 로 보인다 */
const digitsOf = (value: string) => value.replace(/\D/g, "").slice(0, 15);
function phoneText(digits: string): string {
  if (digits.length > 10) return digits;
  if (digits.length > 6) return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  if (digits.length > 3) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return digits;
}

/** 찍은 사진 → 가운데를 잘라 720 정사각 JPEG (프로필 사진으로 쓴다) */
async function squarePhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    if (!side) throw new Error("empty");
    const canvas = document.createElement("canvas");
    canvas.width = PHOTO_SIZE;
    canvas.height = PHOTO_SIZE;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("canvas");
    context.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2, side, side, 0, 0, PHOTO_SIZE, PHOTO_SIZE);
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const EMPTY = { name: "", phone: "", year: "", month: "", day: "", city: "", extra: "", baptized: false, photo: null as string | null, agree: true };
type Form = typeof EMPTY;

const WRAP = "mx-auto flex min-h-dvh w-full max-w-[1180px] flex-col bg-white px-[clamp(20px,5.4vw,64px)] text-[var(--ink)]";
const BIG_BUTTON =
  "inline-flex items-center justify-center rounded-[22px] bg-[var(--ink)] font-extrabold text-white transition-colors hover:bg-[#2c2735] disabled:opacity-60";
const INPUT =
  "h-[60px] w-full rounded-[18px] border-0 bg-[var(--paper)] px-[22px] text-[20px] font-extrabold text-[var(--ink)] placeholder:font-bold placeholder:text-[#8f8a98] lg:h-[72px] lg:text-[26px]";
const LABEL = "text-[16px] font-extrabold leading-6 text-[var(--soft)]";

function Wordmark() {
  return <div className="text-[20px] font-black leading-7">Inland HIS</div>;
}

function LangSwitch({ lang, onChange }: { lang: Lang; onChange: (lang: Lang) => void }) {
  return (
    <div className="flex gap-1.5 rounded-2xl bg-[var(--paper)] p-1" role="group" aria-label="Language">
      {(["ko", "en"] as const).map((value) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          aria-pressed={lang === value}
          className={`h-11 rounded-xl px-[18px] text-[16px] font-extrabold ${lang === value ? "bg-[var(--ink)] text-white" : "bg-transparent text-[var(--ink)]"}`}
        >
          {value === "ko" ? "한국어" : "English"}
        </button>
      ))}
    </div>
  );
}

/** 가운데 작은 화면: 코드 넣기 · 오래된 QR · 연결 실패 */
function Notice({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  return (
    <div className={`${WRAP} items-center justify-center py-12`}>
      <div className="flex w-full max-w-[520px] flex-col gap-4">
        <h1 className="text-[34px] font-black leading-[44px]">{title}</h1>
        <p className="text-[18px] font-semibold leading-[28px] text-[var(--soft)]">{body}</p>
        {children}
      </div>
    </div>
  );
}

export function WelcomeDesk({ pass: linkPass, phone }: { pass: string | null; phone: boolean }) {
  const [lang, setLang] = useState<Lang>("ko");
  const [stage, setStage] = useState<Stage>("loading");
  const [code, setCode] = useState<string | null>(null);
  const [qrPass, setQrPass] = useState<string | null>(null);
  const [origin, setOrigin] = useState("https://www.inlandhis.com");
  const [form, setForm] = useState<Form>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ name: string; token: string } | null>(null);
  const [seconds, setSeconds] = useState(DONE_SECONDS);
  const [gateWrong, setGateWrong] = useState(false);
  const gateInput = useRef<HTMLInputElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const touchedAt = useRef(0);
  const t = COPY[lang];

  /** 코드로 열기 (아이패드). 맞으면 첫 화면, 틀리면 코드 넣는 화면 */
  const enter = useCallback(async (value: string, quiet = false) => {
    const answer = await call({ action: "enter", code: value });
    if (!answer) {
      if (!quiet) setStage("offline");
      return;
    }
    if (!answer.ok || !answer.pass) {
      keepCode(null);
      setCode(null);
      setGateWrong(!quiet && value !== "");
      setStage("gate");
      return;
    }
    keepCode(value);
    setCode(value);
    setQrPass(answer.pass);
    setGateWrong(false);
    setStage((current) => (current === "form" || current === "done" ? current : "start"));
  }, []);

  const open = useCallback(async () => {
    setOrigin(window.location.origin);
    if (phone) {
      // 내 휴대폰: 브라우저 언어가 한국어가 아니면 영어로
      if (!/^ko\b/i.test(window.navigator.language)) setLang("en");
      if (!linkPass) {
        setStage("expired");
        return;
      }
      const answer = await call({ action: "check", pass: linkPass });
      setStage(!answer ? "offline" : answer.ok ? "form" : "expired");
      return;
    }
    const saved = storedCode();
    if (saved) await enter(saved, false);
    else setStage("gate");
  }, [phone, linkPass, enter]);

  useEffect(() => {
    // 처음 한 번: 이 기기의 코드 · 주소의 표를 확인한다
    const timer = window.setTimeout(open, 0);
    return () => window.clearTimeout(timer);
  }, [open]);

  // 첫 화면 QR 의 표를 때맞춰 새로 받는다 (코드가 바뀌었으면 코드 넣는 화면으로)
  useEffect(() => {
    if (phone || !code) return;
    const timer = window.setInterval(() => void enter(code, true), PASS_REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [phone, code, enter]);

  const toStart = useCallback(() => {
    setForm(EMPTY);
    setError(null);
    setDone(null);
    setStage("start");
  }, []);
  const toForm = useCallback(() => {
    setForm(EMPTY);
    setError(null);
    setDone(null);
    touchedAt.current = Date.now();
    setStage("form");
  }, []);

  // 아이패드: 쓰다 만 화면을 오래 두면 처음으로
  useEffect(() => {
    if (phone || stage !== "form") return;
    const timer = window.setInterval(() => {
      if (Date.now() - touchedAt.current > IDLE_MS) toStart();
    }, 10_000);
    return () => window.clearInterval(timer);
  }, [phone, stage, toStart]);

  // 아이패드: 끝 화면은 잠시 뒤 처음으로
  useEffect(() => {
    if (phone || stage !== "done") return;
    const timer = window.setInterval(() => setSeconds((left) => left - 1), 1000);
    return () => window.clearInterval(timer);
  }, [phone, stage]);
  useEffect(() => {
    if (phone || stage !== "done" || seconds > 0) return;
    const timer = window.setTimeout(toStart, 0);
    return () => window.clearTimeout(timer);
  }, [phone, stage, seconds, toStart]);

  const patch = (next: Partial<Form>) => {
    touchedAt.current = Date.now();
    setError(null);
    setForm((current) => ({ ...current, ...next }));
  };

  const onPhoto = async (file: File | undefined) => {
    if (!file) return;
    try {
      patch({ photo: await squarePhoto(file) });
    } catch {
      setError(t.photoFailed);
    }
  };

  const submit = async () => {
    if (busy) return;
    const name = form.name.replace(/\s+/g, " ").trim();
    const digits = digitsOf(form.phone).replace(/^1(\d{10})$/, "$1");
    if (!name) return setError(t.needName);
    // 미국 번호는 10자리. 다른 나라 번호는 그대로 받는다 (앱에서는 인리치가 이어 준다)
    if (digits.length < 10) return setError(t.needPhone);
    const picked = [form.year, form.month, form.day].filter(Boolean).length;
    if (picked !== 0 && picked !== 3) return setError(t.needBirth);
    if (!form.agree) return setError(t.needAgree);
    const birth = picked === 3 ? `${form.year}-${form.month.padStart(2, "0")}-${form.day.padStart(2, "0")}` : "";
    setBusy(true);
    setError(null);
    const answer = await call({
      action: "submit",
      ...(phone ? { pass: linkPass } : { code }),
      card: { name, phone: digits, birth, city: form.city.trim(), extra: form.extra.trim(), baptized: form.baptized, lang },
      photo: form.photo,
    });
    setBusy(false);
    if (answer?.status === "ok" && answer.token) {
      setDone({ name: answer.name ?? name, token: answer.token });
      setSeconds(DONE_SECONDS);
      setForm(EMPTY);
      setStage("done");
      return;
    }
    const status = answer?.status;
    if (status === "denied") {
      if (phone) return setStage("expired");
      keepCode(null);
      setCode(null);
      return setStage("gate");
    }
    setError(
      status === "name" ? t.needName : status === "phone" ? t.needPhone : status === "birth" ? t.needBirth : status === "photo" ? t.photoFailed : status === "busy" ? t.busy : t.failed,
    );
  };

  if (stage === "loading") return <div className={WRAP} aria-busy="true" />;

  if (stage === "offline") {
    return (
      <Notice title={t.offlineTitle} body={t.offlineBody}>
        <button
          type="button"
          onClick={() => {
            setStage("loading");
            void open();
          }}
          className={`${BIG_BUTTON} mt-2 h-[72px] text-[22px]`}
        >
          {t.retry}
        </button>
      </Notice>
    );
  }

  if (stage === "expired") return <Notice title={t.expiredTitle} body={t.expiredBody} />;

  if (stage === "gate") {
    return (
      <Notice title={t.gateTitle} body={t.gateBody}>
        <form
          className="mt-2 flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            const value = (gateInput.current?.value ?? "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
            if (value) void enter(value);
          }}
        >
          <label htmlFor="desk-code" className={LABEL}>
            {t.gateLabel}
          </label>
          <input
            id="desk-code"
            ref={gateInput}
            type="text"
            autoComplete="off"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            maxLength={12}
            onChange={() => setGateWrong(false)}
            aria-invalid={gateWrong}
            aria-describedby={gateWrong ? "desk-code-wrong" : undefined}
            className={`${INPUT} uppercase tracking-[0.2em]`}
          />
          {gateWrong && (
            <p id="desk-code-wrong" role="alert" className="text-[16px] font-bold text-[#b3261e]">
              {t.gateWrong}
            </p>
          )}
          <button type="submit" className={`${BIG_BUTTON} h-[72px] text-[22px]`}>
            {t.gateButton}
          </button>
        </form>
      </Notice>
    );
  }

  if (stage === "start") {
    return (
      <div className={`${WRAP} pb-[clamp(28px,6vh,56px)] pt-[clamp(24px,5vh,48px)]`}>
        <header className="flex h-12 shrink-0 items-center justify-between">
          <Wordmark />
          <LangSwitch lang={lang} onChange={setLang} />
        </header>
        <div className="grid flex-1 content-center items-center gap-[clamp(32px,4.7vw,56px)] py-8 lg:grid-cols-[1fr_360px]">
          <div className="flex flex-col items-start gap-7">
            <h1 className="text-[clamp(40px,6.4vw,76px)] font-black leading-[1.16] tracking-[-1px]">
              {lang === "ko" ? (
                <>
                  <span className="text-[var(--accent-text)]">히즈</span>에 오신 것을
                  <br />
                  환영해요
                </>
              ) : (
                <>
                  Welcome to
                  <br />
                  <span className="text-[var(--accent-text)]">HIS</span>
                </>
              )}
            </h1>
            <p className="text-[clamp(18px,2vw,24px)] font-semibold leading-[1.5] text-[var(--soft)]">
              {t.startLead}
              <br />
              {t.startLead2}
            </p>
            <button type="button" onClick={toForm} className={`${BIG_BUTTON} mt-2 h-[88px] px-12 text-[28px]`}>
              {t.startButton}
            </button>
          </div>
          {qrPass && (
            <aside className="flex w-full max-w-[360px] flex-col items-start gap-5 rounded-[28px] bg-[var(--paper)] p-8">
              <div className="w-full rounded-[18px] bg-white p-[18px]">
                <Qr text={`${origin}/welcome?p=${qrPass}`} label={t.phoneQr} />
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="text-[22px] font-black leading-[30px]">{t.phoneTitle}</div>
                <div className="text-[16px] font-semibold leading-6 text-[var(--soft)]">{t.phoneBody}</div>
              </div>
            </aside>
          )}
        </div>
      </div>
    );
  }

  if (stage === "done" && done) {
    const link = `${APP_LINK}${done.token}`;
    return (
      <div className={`${WRAP} pb-[clamp(28px,6vh,56px)] pt-[clamp(24px,5vh,48px)]`}>
        <header className="flex h-12 shrink-0 items-center">
          <Wordmark />
        </header>
        <div className="grid flex-1 content-center items-center gap-[clamp(32px,4.7vw,56px)] py-8 lg:grid-cols-[1fr_400px]">
          <div className="flex min-w-0 flex-col items-start gap-7">
            <h1 className="max-w-full break-words text-[clamp(40px,6.4vw,76px)] font-black leading-[1.16] tracking-[-1px]">
              {lang === "ko" ? (
                <>
                  <span className="text-[var(--accent-text)]">{done.name}</span> 님,
                  <br />
                  환영해요
                </>
              ) : (
                <>
                  Welcome,
                  <br />
                  <span className="text-[var(--accent-text)]">{done.name}</span>
                </>
              )}
            </h1>
            <p className="text-[clamp(18px,2vw,24px)] font-semibold leading-[1.5] text-[var(--soft)]">{t.doneBody}</p>
            {!phone && (
              <div className="mt-2 flex flex-wrap items-center gap-5">
                <button type="button" onClick={toForm} className={`${BIG_BUTTON} h-[88px] px-11 text-[28px]`}>
                  {t.next}
                </button>
                <div className="text-[16px] font-bold leading-6 text-[var(--soft)]" aria-live="off">
                  {t.seconds(Math.max(seconds, 0))}
                </div>
              </div>
            )}
          </div>
          <aside className="flex w-full max-w-[400px] flex-col items-start gap-5 rounded-[28px] bg-[var(--paper)] p-8">
            {!phone && (
              <div className="w-full rounded-[18px] bg-white p-[18px]">
                <Qr text={link} label={t.appQr} />
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <div className="text-[24px] font-black leading-8">{t.appTitle}</div>
              <div className="text-[17px] font-semibold leading-[26px] text-[var(--soft)]">{phone ? t.appBodyLink : t.appBodyQr}</div>
            </div>
            {phone && (
              <a href={link} className={`${BIG_BUTTON} h-[64px] w-full text-[20px] no-underline`}>
                {t.appButton}
              </a>
            )}
          </aside>
        </div>
      </div>
    );
  }

  // 입력
  const thisYear = new Date().getFullYear();
  const selectClass = "h-full min-w-0 appearance-none border-0 bg-transparent pr-1 text-[20px] font-extrabold text-[var(--ink)] lg:text-[26px]";
  return (
    <div className={`${WRAP} gap-7 pb-12 pt-[clamp(20px,4vh,40px)]`} onPointerDown={() => (touchedAt.current = Date.now())} onKeyDown={() => (touchedAt.current = Date.now())}>
      {/* 내 휴대폰에는 첫 화면이 없어서, 첫 화면의 머리(이름 · 언어)를 여기에 둔다 */}
      {phone && (
        <div className="flex h-12 shrink-0 items-center justify-between">
          <Wordmark />
          <LangSwitch lang={lang} onChange={setLang} />
        </div>
      )}
      <header className="flex min-h-14 shrink-0 items-center gap-3">
        {!phone && (
          <button type="button" onClick={toStart} aria-label={t.back} className="flex size-14 shrink-0 items-center justify-center rounded-[18px] bg-[var(--paper)] text-[var(--ink)]">
            <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
        )}
        <h1 className="flex-1 text-[clamp(26px,3vw,34px)] font-black leading-[1.3]">{t.formTitle}</h1>
      </header>

      <form
        className="grid items-start gap-10 lg:grid-cols-[1fr_340px]"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <div className="flex flex-col gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label htmlFor="desk-name" className={LABEL}>
                {t.name}
              </label>
              <input id="desk-name" type="text" autoComplete="off" maxLength={40} value={form.name} onChange={(event) => patch({ name: event.target.value })} className={INPUT} />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="desk-phone" className={LABEL}>
                {t.phone}
              </label>
              <input
                id="desk-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="off"
                value={phoneText(form.phone)}
                onChange={(event) => patch({ phone: digitsOf(event.target.value) })}
                aria-describedby="desk-phone-note"
                className={INPUT}
              />
            </div>
          </div>
          <div id="desk-phone-note" className="rounded-2xl bg-[var(--worship-soft)] px-[18px] py-3.5 text-[16px] font-bold leading-6 text-[#3d1470]">
            {t.phoneNote}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div role="group" aria-labelledby="desk-birth-label" className="flex min-w-0 flex-col gap-2">
              <div id="desk-birth-label" className={LABEL}>
                {t.birth}
              </div>
              <div className="flex h-[60px] items-center gap-4 rounded-[18px] bg-[var(--paper)] px-[22px] lg:h-[72px]">
                <select aria-label={t.year} value={form.year} onChange={(event) => patch({ year: event.target.value })} className={selectClass}>
                  <option value="">{t.year}</option>
                  {Array.from({ length: 100 }, (_, index) => String(thisYear - index)).map((year) => (
                    <option key={year} value={year}>
                      {lang === "ko" ? `${year}년` : year}
                    </option>
                  ))}
                </select>
                <select aria-label={t.month} value={form.month} onChange={(event) => patch({ month: event.target.value })} className={selectClass}>
                  <option value="">{t.month}</option>
                  {Array.from({ length: 12 }, (_, index) => String(index + 1)).map((month) => (
                    <option key={month} value={month}>
                      {lang === "ko" ? `${month}월` : month}
                    </option>
                  ))}
                </select>
                <select aria-label={t.day} value={form.day} onChange={(event) => patch({ day: event.target.value })} className={selectClass}>
                  <option value="">{t.day}</option>
                  {Array.from({ length: 31 }, (_, index) => String(index + 1)).map((day) => (
                    <option key={day} value={day}>
                      {lang === "ko" ? `${day}일` : day}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="desk-city" className={LABEL}>
                {t.city}
              </label>
              <input id="desk-city" type="text" autoComplete="off" maxLength={60} value={form.city} onChange={(event) => patch({ city: event.target.value })} className={INPUT} />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="desk-extra" className={LABEL}>
              {t.extra}
            </label>
            <input
              id="desk-extra"
              type="text"
              autoComplete="off"
              autoCapitalize="none"
              maxLength={80}
              placeholder={t.extraHint}
              value={form.extra}
              onChange={(event) => patch({ extra: event.target.value })}
              className={INPUT}
            />
          </div>
          <label className="flex min-h-14 items-center gap-3.5 text-[22px] font-extrabold leading-[30px]">
            <input type="checkbox" checked={form.baptized} onChange={(event) => patch({ baptized: event.target.checked })} className="size-[30px] shrink-0 accent-[var(--ink)]" />
            {t.baptized}
          </label>
        </div>

        <div className="flex flex-col gap-[18px]">
          <div className="flex h-[280px] w-full items-center justify-center overflow-hidden rounded-3xl bg-[var(--paper)] text-[18px] font-extrabold text-[var(--soft)]">
            {form.photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- 방금 찍은 사진(data 주소)이라 next/image 를 거치지 않는다
              <img src={form.photo} alt={t.photo} className="size-full object-cover" />
            ) : (
              t.photo
            )}
          </div>
          <input
            ref={photoInput}
            type="file"
            accept="image/*"
            capture="user"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(event) => {
              void onPhoto(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <button type="button" onClick={() => photoInput.current?.click()} className="h-16 rounded-[18px] bg-[var(--paper)] text-[20px] font-extrabold text-[var(--ink)] hover:bg-[#ebe9ef]">
            {form.photo ? t.retakePhoto : t.takePhoto}
          </button>
          <label className="flex items-start gap-3 text-[15px] font-semibold leading-[23px] text-[#4a4553]">
            <input type="checkbox" checked={form.agree} onChange={(event) => patch({ agree: event.target.checked })} className="size-[26px] shrink-0 accent-[var(--ink)]" />
            <span>
              {t.agree}{" "}
              <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-[var(--ink)] hover:text-[var(--accent-text)]">
                {t.privacy}
              </a>
            </span>
          </label>
          {error && (
            <p role="alert" className="text-[16px] font-bold leading-6 text-[#b3261e]">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy} className={`${BIG_BUTTON} h-[88px] text-[28px]`}>
            {busy ? t.sending : t.submit}
          </button>
        </div>
      </form>
    </div>
  );
}
