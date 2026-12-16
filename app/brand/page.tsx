/* eslint-disable @next/next/no-img-element -- 로고는 키트의 SVG 파일을 그대로 보여 준다 (next/image 는 SVG 를 다루지 않는다) */
import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { HisMark } from "../components/site/HisMark";

// 히즈 디자인 가이드 (2026-12-16). 묶음 넷: 로고(어디에나) → 쓰는 곳(지금 모습) → 파일 받기 → 히즈앱과 웹사이트(거기서만 지키는 색 · 글꼴).
// 정해진 것: 로고 색 · 기울기 · 그림자는 자유, 글꼴 · 색은 앱과 웹사이트 안에서만의 규칙. 쓰는 곳은 규칙이 아니라 지금 모습으로 적는다.
// 여백(점 하나 · 폭의 1/4) · 최소 32px · 쓰지 않는 모양 셋 · 로고마다의 분위기 글은 제안으로 넣은 값.
export const metadata: Metadata = {
  title: "히즈 디자인 가이드",
  description: "히즈의 로고와 그 로고를 쓰는 곳, 로고 파일, 그리고 히즈앱과 웹사이트의 색과 글꼴.",
  alternates: { canonical: "/brand" },
};

const A = "/brand";
const KIT = "/brand/kit";
const WORDMARK = `${A}/his-wordmark-ink.svg`;
const SYMBOL_A = `${A}/his-symbol-a-ink.svg`;
const SYMBOL_B = `${A}/his-symbol-b-ink.svg`;
const SYMBOL_C = `${A}/his-symbol-c-ink.svg`;
const SYMBOL_C_WHITE = `${A}/his-symbol-c-white.svg`;

function Part({ id, title, className = "", children }: { id: string; title: ReactNode; className?: string; children: ReactNode }) {
  // 큰 묶음의 머리: 제목은 오른쪽 단의 축에, 설명은 왼쪽 단에 (첫 화면과 같은 짜임)
  return (
    <section id={id} className={`guide-part ${className}`}>
      <h2 className="guide-h2 guide-main">{title}</h2>
      {/* 설명은 칸 안의 글로 둔다 — 좁은 화면에서 줄이 바뀌면 (row-reverse 라) 글 자체가 오른쪽으로 붙기 때문 */}
      <div className="guide-rail pb-2">
        <p className="guide-note">{children}</p>
      </div>
    </section>
  );
}

function Sub({ id, title, note, rail, className = "", children }: { id: string; title?: string; note?: ReactNode; rail?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section id={id} className="guide-sub">
      <div className="guide-rail flex flex-col items-start">
        {title && <h3 className="guide-h3">{title}</h3>}
        {note && <p className="guide-note mt-3.5">{note}</p>}
        {rail}
      </div>
      <div className={`guide-main ${className}`}>{children}</div>
    </section>
  );
}

function Cap({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <>
      <h4 className="guide-cap">{title}</h4>
      {children && <p className="guide-cap-sub">{children}</p>}
    </>
  );
}

// 프로필 사진: 바탕과 H 의 자리 (정방형 그림과 원으로 잘린 모습이 같이 쓴다)
const PROFILE_FILL: CSSProperties = { background: "linear-gradient(180deg, #D7A0FE, #7783D9)" };
const PROFILE_MARK: CSSProperties = { left: "1.2%", top: "1.2%", width: "97.6%" };

// 로고 넷과 분위기
const LOGOS = [
  { src: WORDMARK, alt: "His 워드마크", width: "66%", name: "워드마크", kind: "", text: "손으로 쓴 글씨라 따뜻하고 친근해요. 이름이 그대로 읽혀서 히즈를 처음 보는 사람에게도 통해요. 앱과 웹사이트처럼 히즈가 주인공인 곳의 얼굴이에요." },
  { src: SYMBOL_A, alt: "심볼 A 원판", width: "54%", name: "심볼 A", kind: "원판", text: "속을 채운 원이라 도장처럼 또렷해요. 작게 넣어도 묻히지 않아서, 포스터나 방송 화면 한쪽에서 히즈가 만든 것임을 알려요." },
  { src: SYMBOL_B, alt: "심볼 B 고리", width: "54%", name: "심볼 B", kind: "고리", text: "가는 선만 남아 가볍고 조용해요. 바탕이 그대로 비쳐서 그림의 분위기를 건드리지 않고 얹혀요." },
  { src: SYMBOL_C, alt: "심볼 C 홀로 선 H", width: "62%", name: "심볼 C", kind: "홀로 선 H", text: "테두리 없이 획만 남아 가장 단정해요. 원으로 잘리는 프로필 사진처럼, 틀이 이미 있는 곳에 써요." },
];

const SYMBOLS = [
  { src: SYMBOL_A, alt: "심볼 A 원판", width: "56%", name: "A 원판", eng: "Cutout disc", text: "원판에서 H 를 파냈어요. 왼쪽 위와 오른쪽 아래가 테두리 밖으로 열려 있고, 끝이 반듯해요." },
  { src: SYMBOL_B, alt: "심볼 B 고리", width: "56%", name: "B 고리", eng: "Ring", text: "고리와 H 가 왼쪽 위, 오른쪽 아래 두 곳에서 만나요. 나머지 네 끝은 둥글게 떨어져 있어요." },
  { src: SYMBOL_C, alt: "심볼 C 홀로 선 H", width: "64%", name: "C 홀로 선 H", eng: "Standalone H", text: "원 없이 네 획만으로 서요. 왼쪽 위와 오른쪽 아래의 끝이 한 쌍씩 살짝 어긋나 있어요." },
];

// 워드마크를 998px 폭으로 키워 한 곳을 칸 가운데에 둔다 (312 × 196 그림에서 점의 중심은 (236.47, 81.29), i 와 s 가 만나는 곳은 (240.35, 140.42))
const zoom = (x: number, y: number): CSSProperties => ({ position: "absolute", left: `calc(50% - ${x}px)`, top: `calc(50% - ${y}px)`, width: 998, maxWidth: "none" });

// 여백 표시: 워드마크는 i 의 점 하나(네 변 가운데), 심볼은 폭의 1/4 (네 모서리)
const DOT_MARKS: CSSProperties[] = [
  { left: "calc(50% - 13.5px)", top: 0 },
  { left: "calc(50% - 13.5px)", bottom: 0 },
  { left: 0, top: "calc(50% - 13.5px)" },
  { right: 0, top: "calc(50% - 13.5px)" },
];
const CORNER_MARKS: CSSProperties[] = [{ left: 0, top: 0 }, { right: 0, top: 0 }, { left: 0, bottom: 0 }, { right: 0, bottom: 0 }];

const OK_CHANGES: { title: string; alt: string; src: string; style: CSSProperties; fill?: string }[] = [
  { title: "색 바꾸기", alt: "초록 바탕에 흰색으로 넣은 워드마크", src: `${A}/his-wordmark-white.svg`, style: { width: 108 }, fill: "#6FBF9B" },
  { title: "기울이기", alt: "기울인 워드마크", src: WORDMARK, style: { width: 104, transform: "rotate(-14deg)" } },
  { title: "그림자 넣기", alt: "그림자를 넣은 워드마크", src: WORDMARK, style: { width: 104, filter: "drop-shadow(7px 9px 0 rgba(23, 20, 29, 0.3))" } },
];
const NO_CHANGES: { title: string; alt: string; src: string; style: CSSProperties }[] = [
  { title: "늘이거나 누르기", alt: "가로로 늘인 워드마크", src: WORDMARK, style: { width: 76, transform: "scaleX(1.6)" } },
  { title: "좌우 뒤집기", alt: "좌우로 뒤집은 심볼", src: SYMBOL_B, style: { width: 96, transform: "scaleX(-1)" } },
];

const FILES = [
  { name: "워드마크", detail: "PNG 2496 × 1568", links: [["SVG", "his-wordmark.svg"], ["PNG", "his-wordmark.png"]] },
  { name: "심볼 A 원판", detail: "PNG 1800 × 1800", links: [["SVG", "his-symbol-a.svg"], ["PNG", "his-symbol-a.png"]] },
  { name: "심볼 B 고리", detail: "PNG 1800 × 1800", links: [["SVG", "his-symbol-b.svg"], ["PNG", "his-symbol-b.png"]] },
  { name: "심볼 C 홀로 선 H", detail: "PNG 1800 × 1797", links: [["SVG", "his-symbol-c.svg"], ["PNG", "his-symbol-c.png"]] },
  { name: "워드마크 다시 그리는 법", detail: "Illustrator 가이드, 3쪽", links: [["PDF", "his-wordmark-illustrator-guide.pdf"]] },
  { name: "심볼 다시 그리는 법", detail: "Illustrator 가이드, 5쪽", links: [["PDF", "his-symbol-illustrator-guide.pdf"]] },
];

// 앱과 웹사이트가 지금 쓰는 색 (앱 constants/colors.ts · 웹사이트 globals.css)
const COLORS = [
  { hex: "#8A2BE2", name: "보라", use: "앱의 단추와 강조, 웹사이트의 His" },
  { hex: "#DA70D6", name: "오키드", use: "앱의 보조 색, 앱 아이콘 위쪽" },
  { hex: "#B59CDD", name: "라벤더", use: "앱 안의 워드마크" },
  { hex: "#17141D", name: "잉크", use: "웹사이트의 글자와 단추" },
  { hex: "#F4F3F6", name: "종이", use: "웹사이트의 회색 바탕" },
  { hex: "#F5F0FC", name: "연보라", use: "웹사이트의 옅은 바탕" },
];

export default function BrandGuidePage() {
  return (
    <div className="pb-[136px]">
      <header className="topbar">
        <div className="guide flex h-[68px] items-center">
          <Link href="/" aria-label="히즈 홈" className="shrink-0 text-[var(--brand)]">
            <HisMark id="his-guide" className="h-8 w-auto" />
          </Link>
        </div>
      </header>

      <main className="guide">
        <section className="guide-lead">
          <h1 className="guide-h1 guide-main">히즈<br />디자인 가이드</h1>
          <div className="guide-rail flex flex-col items-start gap-6 pb-3">
            <p className="guide-note text-[17px]">로고와 그 로고를 쓰는 곳, 파일을 앞에 두고, 히즈앱과 웹사이트에서만 지키는 것은 맨 뒤에 따로 모았어요.</p>
            <a href="#files" className="btn btn-ink">로고 키트 받기</a>
          </div>
        </section>

        {/* ── 로고: 어디에나 해당 */}
        <Part id="logo" title="로고" className="pt-[136px]">히즈를 그리는 곳 어디에나 해당해요. 포스터도, 영상도, 인쇄물도요.</Part>

        <section id="logos" className="guide-row is-220 gap-y-9! pt-14">
          {LOGOS.map((logo) => (
            <div key={logo.name}>
              <div className="guide-field aspect-square">
                <img src={logo.src} alt={logo.alt} style={{ width: logo.width }} />
              </div>
              <h3 className="mt-3.5 text-[20px] leading-[1.4] font-extrabold tracking-[-0.02em]">
                {logo.name}
                {logo.kind && <span className="text-[15px] font-normal tracking-normal text-[var(--soft)]"> {logo.kind}</span>}
              </h3>
              <p className="mt-1.5 pr-3 text-[16px] leading-[1.7] text-[var(--soft)]">{logo.text}</p>
            </div>
          ))}
        </section>

        <Sub id="wordmark" title="워드마크" note="The Richland Bold 로 쓴 His 를 다듬어 그린 그림이에요. 가로와 세로는 312 : 196 이에요.">
          <div className="guide-field h-[440px]">
            <img src={WORDMARK} alt="His 워드마크" className="w-[420px] max-w-[64%]" />
          </div>
          <div className="guide-row mt-1.5">
            <div>
              <div className="relative h-[260px] overflow-hidden bg-[var(--paper)]">
                <img src={WORDMARK} alt="크게 본 i 의 점" style={zoom(757, 260)} />
                {/* 점은 글자와 따로 그린 동그라미라서 보라로 덮어 짚는다 */}
                <span className="absolute size-[105px] rounded-full bg-[var(--brand)]" style={{ left: "calc(50% - 53.1px)", top: "calc(50% - 52.5px)" }} />
              </div>
              <Cap title="따로 그린 점">글자와 떨어진 동그라미예요. 지름은 폭의 약 1/10.</Cap>
            </div>
            <div>
              <div className="relative h-[260px] overflow-hidden bg-[var(--paper)]">
                <img src={WORDMARK} alt="크게 본 i 와 s 의 이음" style={zoom(769, 449)} />
              </div>
              <Cap title="이어진 i 와 s">i 의 끝이 s 안으로 들어가 한 덩어리가 돼요.</Cap>
            </div>
          </div>
        </Sub>

        <Sub id="symbol" title="심볼" note="같은 H 를 세 가지로 그렸어요.">
          <div className="guide-row is-140">
            {SYMBOLS.map((symbol) => (
              <div key={symbol.name}>
                <div className="guide-field aspect-square">
                  <img src={symbol.src} alt={symbol.alt} style={{ width: symbol.width }} />
                </div>
                <h4 className="mt-3 text-[18px] leading-[1.4] font-extrabold tracking-[-0.02em]">
                  {symbol.name} <span className="text-[15px] font-normal tracking-normal text-[var(--soft)]">{symbol.eng}</span>
                </h4>
                <p className="mt-1 text-[15px] leading-[1.6] text-[var(--soft)]">{symbol.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-[72px] gap-y-7 bg-[var(--paper)] px-[clamp(28px,6vw,72px)] py-10">
            {/* 세 심볼에 함께 들어 있는 네 획 (키트 심볼 SVG 의 좌표). 꺾인 획 둘을 보라로, 사선의 기울기를 부채꼴로 짚는다 */}
            <svg viewBox="287 51 578 1049" role="img" aria-label="심볼을 이루는 네 획" className="h-[280px] w-[154px] flex-none">
              <path d="M397.3 440.8H577.3A180 180 0 0 1 554.3 528.9Z" fill="#B59CDD" />
              <path d="M336 115.7V884.5" fill="none" stroke="#17141D" strokeWidth="36.6" strokeLinecap="round" />
              <path d="M397.3 99.8V440.8L754.9 641.4V248.3" fill="none" stroke="#8A2BE2" strokeWidth="37.4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M397.3 884.5V512L754.9 712.6V1050.7" fill="none" stroke="#8A2BE2" strokeWidth="37.4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M816.5 248.3V1034.5" fill="none" stroke="#17141D" strokeWidth="36.6" strokeLinecap="round" />
            </svg>
            <p className="max-w-[440px] min-w-0 flex-[1_1_280px] text-[19px] leading-[1.7] font-semibold">
              바깥 기둥 둘과 <span className="font-extrabold text-[var(--accent-text)]">꺾인 획 둘</span>이 셋 모두에 들어 있어요. 사선은 약 30° 로 나란히 내려가고, 획 굵기는 폭의 약 3% 예요.
            </p>
          </div>
        </Sub>

        <Sub id="space" title="여백과 크기" note="다른 글자나 그림 곁에 놓을 때는 둘레를 비워 두고, 획이 뭉개지지 않는 크기로 써요.">
          <div className="guide-row">
            <div>
              <div className="guide-field h-[300px]">
                <div className="relative bg-white p-[27px]">
                  <img src={WORDMARK} alt="여백을 둔 His 워드마크" className="w-[260px]" />
                  {DOT_MARKS.map((style, i) => (
                    <span key={i} className="absolute size-[27px] rounded-full bg-[var(--brand)]" style={style} />
                  ))}
                </div>
              </div>
              <Cap title="워드마크 여백">둘레에 i 의 점 하나만큼</Cap>
            </div>
            <div>
              <div className="guide-field h-[300px]">
                <div className="relative bg-white p-9">
                  <img src={SYMBOL_B} alt="여백을 둔 심볼 B" className="w-36" />
                  {CORNER_MARKS.map((style, i) => (
                    <span key={i} className="absolute size-9 bg-[var(--brand)]" style={style} />
                  ))}
                </div>
              </div>
              <Cap title="심볼 여백">둘레에 폭의 1/4 만큼</Cap>
            </div>
          </div>
          <div className="guide-sizes mt-10">
            {[144, 96, 64, 32, 20].map((width) => (
              <div key={width}>
                <img src={WORDMARK} alt={`폭 ${width}px 워드마크`} style={{ width }} />
                {width}
              </div>
            ))}
          </div>
          <div className="guide-sizes mt-1.5">
            {[96, 64, 48, 32, 20].map((width) => (
              <div key={width}>
                <img src={SYMBOL_B} alt={`폭 ${width}px 심볼`} style={{ width }} />
                {width}
              </div>
            ))}
          </div>
          <p className="mt-3.5 text-[16px] leading-[1.7]">워드마크와 심볼 모두 폭 32px 아래로는 줄이지 않아요. 심볼의 획은 폭의 약 3% 라서 32px 에서 1px 이 돼요.</p>
        </Sub>

        <Sub id="change" title="바꿔 쓸 때" note="색, 기울기, 그림자는 디자인에 맞춰 바꿔도 돼요. 색은 따로 정해 두지 않았어요. 모양만 그대로 두면 돼요.">
          <h4 className="mb-3 text-[18px] leading-[1.4] font-extrabold tracking-[-0.02em]">괜찮아요</h4>
          <div className="guide-row is-140 gap-y-6!">
            {OK_CHANGES.map((item) => (
              <div key={item.title}>
                <div className="guide-field h-40 overflow-hidden" style={item.fill ? { background: item.fill } : undefined}>
                  <img src={item.src} alt={item.alt} style={item.style} />
                </div>
                <p className="mt-2.5 text-[15px] leading-[1.4] font-extrabold">{item.title}</p>
              </div>
            ))}
          </div>
          <h4 className="mt-11 mb-3 text-[18px] leading-[1.4] font-extrabold tracking-[-0.02em]">쓰지 않아요</h4>
          <div className="guide-row is-140 gap-y-6!">
            {NO_CHANGES.map((item) => (
              <div key={item.title}>
                <div className="guide-field h-40 overflow-hidden">
                  <img src={item.src} alt={item.alt} style={item.style} />
                </div>
                <p className="mt-2.5 text-[15px] leading-[1.4] font-extrabold">{item.title}</p>
              </div>
            ))}
            <div>
              <div className="guide-field h-40 overflow-hidden">
                {/* 워드마크는 그림이라, 다른 글꼴로 친 His 는 히즈 로고가 아니다 */}
                <span className="text-[58px] leading-none font-bold text-[var(--ink)] italic" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>His</span>
              </div>
              <p className="mt-2.5 text-[15px] leading-[1.4] font-extrabold">글꼴로 다시 치기</p>
            </div>
          </div>
        </Sub>

        {/* ── 쓰는 곳: 규칙이 아니라 지금 모습 */}
        <Part id="usage" title="쓰는 곳">어디에 무엇을 쓸지는 아직 다 정하지 않았어요. 지금은 대체로 이렇게 쓰고 있어요.</Part>

        <Sub id="use-app" title="앱과 웹사이트" note="히즈가 주인공인 곳이라 워드마크를 써요." className="guide-row">
          <div>
            <div className="guide-field h-[250px]">
              <img src={`${A}/his-app-icon.png`} alt="히즈앱 아이콘" className="size-[120px] rounded-[27px]" />
            </div>
            <Cap title="앱 아이콘과 시작 화면" />
          </div>
          <div>
            <div className="guide-field h-[250px]">
              <img src={`${A}/his-wordmark-purple.svg`} alt="보라색 His 워드마크" className="w-[168px]" />
            </div>
            <Cap title="웹사이트" />
          </div>
        </Sub>

        {/* 홀로 선 H 는 지금은 원으로 잘리는 프로필 사진에만 쓴다 (방송 화면은 원판) */}
        <Sub id="use-profile" title="프로필 사진" note={<>원으로 잘리는 프로필 사진에는 테두리 없는 심볼&nbsp;C&nbsp;를 써요. 홀로 선 H 는 지금은 여기에만 써요.</>} className="guide-row">
          {/* 구글 프로필에 낸 그림에서 잰 값: 바탕 위 #D7A0FE → 아래 #7783D9, H 끝이 원 반지름의 91% 까지 (C 파일 폭 = 원 지름의 97.6%) — 원으로 잘려도 끝과 테두리 사이가 조금 남는다 */}
          <div>
            <div className="guide-field h-[250px]">
              <div className="relative size-[168px] overflow-hidden" style={PROFILE_FILL}>
                <img src={SYMBOL_C_WHITE} alt="정방형 그림에 넣은 심볼 C" className="absolute max-w-none" style={PROFILE_MARK} />
              </div>
            </div>
            <Cap title="올리는 그림">정방형 그림에 H 를 크게 넣어요.</Cap>
          </div>
          <div>
            <div className="guide-field h-[250px]">
              <div className="relative size-[168px] overflow-hidden rounded-full" style={PROFILE_FILL}>
                <img src={SYMBOL_C_WHITE} alt="원으로 잘린 프로필 사진의 심볼 C" className="absolute max-w-none" style={PROFILE_MARK} />
              </div>
            </div>
            <Cap title="원으로 잘린 모습">끝과 테두리 사이가 조금 남아요.</Cap>
          </div>
        </Sub>

        <Sub id="use-poster" title="방송과 포스터" note="로고가 주인공이 아니어서 위쪽이나 구석에 작게 들어가요. 원판을 쓴 때가 많고, 고리나 워드마크를 쓴 적도 있어요." className="guide-row">
          {/* 사람 얼굴 · 이름 · 연락처가 없는 쪽만 잘라 넣었다 (방송 화면은 왼쪽 위, 포스터 둘은 위쪽 절반) */}
          <div>
            <img src={`${A}/use-broadcast.jpg`} alt="왼쪽 위에 심볼 A 와 히즈 청년부 글자가 들어간 방송 화면" loading="lazy" className="aspect-[3/2] w-full object-cover" />
            <Cap title="방송 화면">왼쪽 위에 심볼 A 원판</Cap>
          </div>
          <div>
            <img src={`${A}/use-poster-top.jpg`} alt="위쪽 가운데에 심볼 A 가 들어간 포스터" loading="lazy" className="aspect-[3/2] w-full object-cover" />
            <Cap title="포스터 위쪽">심볼 A 원판</Cap>
          </div>
          <div>
            <img src={`${A}/use-poster-corner.jpg`} alt="왼쪽 위 구석에 심볼 A 가 들어간 포스터" loading="lazy" className="aspect-[3/2] w-full object-cover" />
            <Cap title="포스터 구석">심볼 A 원판</Cap>
          </div>
          <div>
            <img src={`${A}/use-poster-bottom.jpg`} alt="아래쪽에 심볼 B 가 들어간 포스터" loading="lazy" className="aspect-[3/2] w-full object-cover" />
            <Cap title="포스터 아래쪽">심볼 B 고리</Cap>
          </div>
        </Sub>

        {/* ── 파일 받기 */}
        <Part id="files" title="파일 받기">인쇄물과 큰 화면에는 SVG 를 써 주세요.</Part>

        <Sub id="file-list" className="flex flex-col gap-1.5" rail={<a href={`${KIT}/His-Logo-Kit.zip`} download className="btn btn-ink">전체 받기</a>}>
          {FILES.map((file) => (
            <div key={file.name} className="guide-file">
              <span className="min-w-0 flex-[0_1_250px] text-[17px] font-extrabold">{file.name}</span>
              <span className="min-w-0 flex-[1_1_170px] text-[15px] text-[var(--soft)]">{file.detail}</span>
              <span className="flex gap-6">
                {file.links.map(([label, name]) => (
                  <a key={label} href={`${KIT}/${name}`} download aria-label={`${file.name} ${label} 받기`} className="guide-dl">{label}</a>
                ))}
              </span>
            </div>
          ))}
        </Sub>

        {/* ── 히즈앱과 웹사이트: 거기서만 지키는 것 (포스터 등 다른 디자인의 규칙이 아니다) */}
        <Part id="appweb" title={<>히즈앱과<br />웹사이트</>}>여기부터는 앱과 웹사이트 안에서만 지키는 것이에요. 포스터 같은 다른 디자인에는 해당하지 않아요.</Part>

        <Sub id="color" title="색" note="앱과 웹사이트가 지금 쓰는 색이에요." className="guide-row is-220">
          {COLORS.map((color) => (
            <div key={color.hex}>
              <div className="h-[150px]" style={{ background: color.hex }} />
              <h4 className="guide-cap">{color.name}</h4>
              <p className="mt-0.5 text-[15px] leading-[1.6]">{color.hex}</p>
              <p className="text-[15px] leading-[1.6] text-[var(--soft)]">{color.use}</p>
            </div>
          ))}
        </Sub>

        <Sub id="type" title="글꼴" note="화면의 글은 SUITE 로 쓰고, 말씀처럼 읽는 글에는 리디바탕을 써요.">
          <h4 className="text-[16px] leading-[1.4] font-extrabold">SUITE</h4>
          <p className="mt-2.5 text-[clamp(48px,7vw,88px)] leading-[1.1] font-black tracking-[-0.05em]">다시, 복음으로.</p>
          <div className="mt-5 flex flex-wrap gap-x-7 gap-y-1.5 text-[22px] leading-[1.4]">
            <span className="font-normal">Regular</span>
            <span className="font-semibold">SemiBold</span>
            <span className="font-extrabold">ExtraBold</span>
            <span className="font-black">Heavy</span>
          </div>
          <h4 className="mt-[72px] text-[16px] leading-[1.4] font-extrabold">리디바탕</h4>
          <p className="mt-3 max-w-[680px] font-serif text-[24px] leading-[1.8]">너희는 이 세대를 본받지 말고 오직 마음을 새롭게 함으로 변화를 받아 하나님의 선하시고 기뻐하시고 온전하신 뜻이 무엇인지 분별하도록 하라</p>
          <p className="mt-3 text-[15px] leading-[1.6] text-[var(--soft)]">로마서 12:2 (개역개정)</p>
        </Sub>
      </main>
    </div>
  );
}
