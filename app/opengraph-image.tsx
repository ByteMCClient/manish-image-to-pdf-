import { ImageResponse } from "next/og";

export const alt = "iCreatePDF – Free PDF tools";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "linear-gradient(135deg,#eff6ff,#ffffff)", color: "#0f172a" }}>
        <div style={{ fontSize: 96, fontWeight: 800, color: "#2563eb" }}>iCreatePDF</div>
        <div style={{ fontSize: 44, marginTop: 24 }}>Every PDF tool you need, in one place</div>
        <div style={{ fontSize: 30, marginTop: 20, color: "#475569" }}>Free · Private · No sign-up · icreatepdf.site</div>
      </div>
    ),
    size,
  );
}
