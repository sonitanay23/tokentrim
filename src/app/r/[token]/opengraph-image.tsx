import { ImageResponse } from "next/og";
import { analyseWorkload } from "@/lib/engine/engine";
import { usd } from "@/lib/format";
import { decodeReport } from "@/lib/share";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Shrinkray LLM savings report";

/** The link preview people see on X, LinkedIn and WhatsApp: the savings figure, big. */
export default async function Image({ params }: { params: Promise<{ token: string }> }) {
  const lines = decodeReport((await params).token);
  const r = lines ? analyseWorkload(lines) : null;
  const big = !r ? "LLM cost check" : r.alreadyEfficient ? "Already lean" : `${usd(r.annualSaving)}/yr`;
  const sub = !r
    ? "Find out what your LLM bill should be"
    : r.alreadyEfficient
      ? "This LLM stack is close to the cheapest setup that fits"
      : `zapped off a ${usd(r.currentMonthly)}/month LLM bill`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", backgroundColor: "#09090b", backgroundImage: "linear-gradient(135deg, #1e1035 0%, #09090b 55%, #083344 100%)", color: "white", padding: 72, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", fontSize: 40, fontWeight: 800 }}>shrink<span style={{ color: "#67e8f9" }}>ray</span></div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 120, fontWeight: 800, lineHeight: 1 }}>{big}</div>
          <div style={{ fontSize: 40, marginTop: 20, color: "#d4d4d8" }}>{sub}</div>
        </div>
        <div style={{ fontSize: 30, color: "#67e8f9" }}>Shrink your own LLM bill free · no sign-up</div>
      </div>
    ),
    size,
  );
}
