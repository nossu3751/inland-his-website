import type { Metadata, Viewport } from "next";
import { WelcomeDesk } from "./WelcomeDesk";

// 새가족 등록: https://www.inlandhis.com/welcome (2026-12-09 김성신 목사님 "아이패드로 새가족 등록").
// 교회 입구의 아이패드에 띄워 두는 화면 — 처음 한 번 코드를 넣으면 그 기기에서 계속 열린다.
// 첫 화면의 QR(…/welcome?p=<표>)을 비추면 같은 등록 화면이 내 휴대폰에서 열린다 (표는 45분).
// 쓴 정보는 HIS 앱 서버의 welcome_card 로 가고, 앱에 가입할 때 전화번호 · 끝 화면 QR 로 이어진다.

export const metadata: Metadata = {
  metadataBase: new URL("https://www.inlandhis.com"),
  title: "새가족 등록 · Inland HIS",
  description: "히즈에 처음 오신 분의 등록 화면이에요.",
  // 교회 안에서 쓰는 화면이라 검색에 올리지 않는다
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

const PASS_PATTERN = /^[0-9]{10}-[0-9a-f]{32}$/;

export default async function WelcomePage({ searchParams }: Props) {
  const raw = (await searchParams).p;
  const pass = typeof raw === "string" && PASS_PATTERN.test(raw) ? raw : null;
  // p 가 붙어 왔는데 모양이 다르면 오래된 QR 로 본다 (코드 넣는 화면을 손님에게 보이지 않게)
  return <WelcomeDesk pass={pass} phone={raw !== undefined} />;
}
