import { ImageResponse } from "next/og";
import { analyseWorkload } from "@/lib/engine/engine";
import { usd } from "@/lib/format";
import { decodeReport } from "@/lib/share";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "TokenTrim LLM savings report";

/** The link preview people see on X, LinkedIn and WhatsApp: the savings figure, big. */
export default async function Image({ params }: { params: Promise<{ token: string }> }) {
  const lines = decodeReport((await params).token);
  const r = lines ? analyseWorkload(lines) : null;
  const big = !r ? "LLM cost check" : r.alreadyEfficient ? "Already lean" : `${usd(r.annualSaving)}/yr`;
  const sub = !r
    ? "Find out what your LLM bill should be"
    : r.alreadyEfficient
      ? "This LLM stack is close to the cheapest setup that fits"
      : `could be saved on a ${usd(r.currentMonthly)}/month LLM bill`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#047857", color: "white", padding: 72, fontFamily: "sans-serif" }}>
        <div style={{ fontSize: 34, fontWeight: 700, color: "#a7f3d0" }}>TokenTrim</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 120, fontWeight: 800, lineHeight: 1 }}>{big}</div>
          <div style={{ fontSize: 40, marginTop: 20, color: "#d1fae5" }}>{sub}</div>
        </div>
        <div style={{ fontSize: 30, color: "#a7f3d0" }}>Check your own stack free · no sign-up</div>
      </div>
    ),
    size,
  );
}
