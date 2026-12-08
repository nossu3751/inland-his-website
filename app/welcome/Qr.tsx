import qrcode from "qrcode-generator";

/** QR 한 장 (SVG). 둘레 여백은 두 칸 — 흰 카드의 안쪽 여백과 합쳐 읽히는 만큼 */
export function Qr({ text, label }: { text: string; label: string }) {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  const size = qr.getModuleCount();
  let path = "";
  for (let row = 0; row < size; row++) {
    let start = -1;
    for (let col = 0; col <= size; col++) {
      const dark = col < size && qr.isDark(row, col);
      if (dark && start < 0) start = col;
      if (!dark && start >= 0) {
        path += `M${start} ${row}h${col - start}v1h-${col - start}z`;
        start = -1;
      }
    }
  }
  return (
    <svg role="img" aria-label={label} viewBox={`-2 -2 ${size + 4} ${size + 4}`} className="block h-auto w-full" fill="#17141D" shapeRendering="crispEdges">
      <path d={path} />
    </svg>
  );
}
