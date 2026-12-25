import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
export const alt = "Hassan Irfan • Full Stack Developer & Trader";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default async function SocialImage() {
  const font = await readFile(
    path.join(process.cwd(), "node_modules/@fontsource/anton/files/anton-latin-400-normal.woff"),
  );
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        position: "relative",
        width: "100%",
        height: "100%",
        flexDirection: "column",
        justifyContent: "center",
        padding: 80,
        fontFamily: "Anton",
        background: "#090a0b",
        color: "#f1f0ea",
      }}
    >
      <div
        style={{
          display: "flex",
          width: 480,
          height: 480,
          position: "absolute",
          right: -85,
          top: 75,
          borderRadius: "50%",
          background: "#e3aa72",
        }}
      />
      <div style={{ display: "flex", fontSize: 140, letterSpacing: -5 }}>HASSAN IRFAN</div>
      <div style={{ display: "flex", fontSize: 44, color: "#e3aa72" }}>
        FULL STACK DEVELOPER &amp; TRADER
      </div>
    </div>,
    { ...size, fonts: [{ name: "Anton", data: font }] },
  );
}
