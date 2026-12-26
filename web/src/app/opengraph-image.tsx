import { ImageResponse } from "next/og";
import { HEART } from "@/components/heart-icon";
import { SHARE_IMAGE, SITE_NAME } from "@/lib/site";

export const alt = SHARE_IMAGE.alt;

export const size = { width: SHARE_IMAGE.width, height: SHARE_IMAGE.height };

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 96, background: "#14161a", color: "#e8e9ec" }}
      >
        <div style={{ display: "flex", gap: 14, marginBottom: 48 }}>
          {[1, 2, 3, 4, 5].map((position) => (
            <svg key={position} width="72" height="69" viewBox="0 0 24 23">
              <path d={HEART} fill={position < 5 ? "#ff6b5e" : "#2c3038"} />
            </svg>
          ))}
        </div>
        <div style={{ display: "flex", fontSize: 132, fontWeight: 700, lineHeight: 1 }}>{SITE_NAME}</div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 44, color: "#9aa0aa" }}>A diary of the games you play.</div>
      </div>
    ),
    size,
  );
}
