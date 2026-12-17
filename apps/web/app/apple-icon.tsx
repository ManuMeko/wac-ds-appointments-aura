import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  const demo = process.env.NEXT_PUBLIC_DEMO?.trim();
  const taller = demo === "taller";
  const salvia = demo === "salvia";
  const halden = demo === "halden" || demo === "clinica-halden";
  const grava = demo === "grava";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: taller ? "#1c1917" : salvia ? "#F7F4EE" : halden ? "#F3F6F7" : grava ? "#F6F3EE" : "#f8f5f0",
          color: taller ? "#f97316" : salvia ? "#4A5D46" : halden ? "#0F6E78" : grava ? "#1E3A8A" : "#8b6d59",
          fontSize: 96,
          fontWeight: 700,
        }}
      >
        {taller ? "M" : salvia ? "S" : halden ? "H" : grava ? "G" : "A"}
      </div>
    ),
    { ...size },
  );
}
