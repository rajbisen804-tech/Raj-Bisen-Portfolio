import React, { useEffect, useRef } from "react";
import { CHECKPOINTS, PROJECTS_CITY_BUILDINGS } from "./routeCheckpoints";

/**
 * Software/2D perspective highway simulator fallback for devices
 * where WebGL context creation fails or is unavailable.
 */
export default function FallbackWorld2D({ telemetryRef, activeCheckpoint }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let rafId;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const state = telemetryRef.current;
      const dist = state.distance;
      const steerOffset = state.laneX * 14;
      const horizonY = h * 0.44 - Math.min(8, state.speedKmh * 0.05);

      // Sky gradient tinted by current checkpoint zone
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 40);
      sky.addColorStop(0, "#090812");
      sky.addColorStop(0.6, activeCheckpoint?.skyHex || "#181130");
      sky.addColorStop(1, activeCheckpoint?.fogHex || "#271b48");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Distant mountain silhouette
      ctx.fillStyle = "#0b0b12";
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      const peaks = [0, 0.14, 0.28, 0.43, 0.56, 0.72, 0.86, 1];
      const heights = [36, 74, 42, 86, 48, 78, 45, 34];
      peaks.forEach((p, idx) => {
        ctx.lineTo(p * w - steerOffset * 0.35, horizonY - heights[idx]);
      });
      ctx.lineTo(w, horizonY + 6);
      ctx.lineTo(0, horizonY + 6);
      ctx.closePath();
      ctx.fill();

      // Ground
      ctx.fillStyle = "#09090d";
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // Perspective Highway Trapezoid
      const vanishX = w * 0.5 - steerOffset * 2.2;
      const roadBottomHalf = Math.min(w * 0.62, 520);
      const roadTopHalf = 18;

      ctx.fillStyle = "#161622";
      ctx.beginPath();
      ctx.moveTo(vanishX - roadTopHalf, horizonY);
      ctx.lineTo(vanishX + roadTopHalf, horizonY);
      ctx.lineTo(w * 0.5 + roadBottomHalf - steerOffset * 4, h);
      ctx.lineTo(w * 0.5 - roadBottomHalf - steerOffset * 4, h);
      ctx.closePath();
      ctx.fill();

      // Edge neon boundary strips
      ctx.strokeStyle = activeCheckpoint?.accent || "#e5af28";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(vanishX - roadTopHalf, horizonY);
      ctx.lineTo(w * 0.5 - roadBottomHalf - steerOffset * 4, h);
      ctx.moveTo(vanishX + roadTopHalf, horizonY);
      ctx.lineTo(w * 0.5 + roadBottomHalf - steerOffset * 4, h);
      ctx.stroke();

      // Projected striped road segments + trees + streetlamps
      const stride = 18;
      const baseSeg = Math.floor(dist / stride);
      for (let i = 26; i >= 1; i--) {
        const segZ = (baseSeg + i) * stride - dist;
        if (segZ <= 1.5) continue;
        const p1 = 22 / segZ;
        const p2 = 22 / (segZ + stride * 0.48);
        const y1 = horizonY + (h - horizonY) * Math.min(1.4, p1);
        const y2 = horizonY + (h - horizonY) * Math.min(1.4, p2);
        const x1 = vanishX + (w * 0.5 - vanishX - steerOffset * 4) * p1;
        const x2 = vanishX + (w * 0.5 - vanishX - steerOffset * 4) * p2;

        // Center dashed line
        ctx.strokeStyle = "rgba(255,255,255,0.65)";
        ctx.lineWidth = Math.max(1.5, 5 * p1);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Roadside streetlight poles
        const halfW = roadTopHalf + (roadBottomHalf - roadTopHalf) * p1;
        ctx.fillStyle = "rgba(254, 240, 138, 0.72)";
        ctx.beginPath();
        ctx.arc(x1 - halfW * 1.15, y1 - 65 * p1, Math.max(1.5, 5 * p1), 0, Math.PI * 2);
        ctx.arc(x1 + halfW * 1.15, y1 - 65 * p1, Math.max(1.5, 5 * p1), 0, Math.PI * 2);
        ctx.fill();
      }

      // Upcoming 3D Checkpoint Gantry Sign in distance
      CHECKPOINTS.forEach((cp) => {
        const dz = cp.z - dist;
        if (dz > 2 && dz < 220) {
          const scale = 24 / dz;
          const cy = horizonY + (h - horizonY) * Math.min(1.3, scale);
          const halfW = roadTopHalf + (roadBottomHalf - roadTopHalf) * scale;
          const cx = vanishX + (w * 0.5 - vanishX - steerOffset * 4) * scale;
          const barH = Math.max(14, 95 * scale);

          ctx.strokeStyle = cp.accent;
          ctx.lineWidth = Math.max(2, 6 * scale);
          ctx.strokeRect(cx - halfW * 1.05, cy - barH, halfW * 2.1, barH * 0.36);

          if (scale > 0.12) {
            ctx.fillStyle = "rgba(10, 10, 18, 0.9)";
            ctx.fillRect(cx - halfW * 0.9, cy - barH, halfW * 1.8, barH * 0.34);
            ctx.fillStyle = "#ffffff";
            ctx.font = `700 ${Math.round(Math.max(10, 20 * scale))}px Inter, sans-serif`;
            ctx.textAlign = "center";
            ctx.fillText(`STOP ${cp.stopNum} · ${cp.label}`, cx, cy - barH * 0.78);
          }
        }
      });

      // Projects City building silhouettes around z = 960
      PROJECTS_CITY_BUILDINGS.forEach((b) => {
        const dz = b.offsetZ - dist;
        if (dz > 3 && dz < 260) {
          const sc = 24 / dz;
          const y = horizonY + (h - horizonY) * Math.min(1.3, sc);
          const halfW = roadTopHalf + (roadBottomHalf - roadTopHalf) * sc;
          const cx = vanishX + (w * 0.5 - vanishX - steerOffset * 4) * sc;
          const bx = cx + b.side * (halfW * 1.38);
          const bw = Math.max(14, 95 * sc);
          const bh = Math.max(24, b.height * 12 * sc);

          ctx.fillStyle = "#10101a";
          ctx.strokeStyle = b.color;
          ctx.lineWidth = 2;
          ctx.fillRect(bx - bw * 0.5, y - bh, bw, bh);
          ctx.strokeRect(bx - bw * 0.5, y - bh, bw, bh);
        }
      });

      // Headlight beam cones
      const beam = ctx.createRadialGradient(
        w * 0.5 - steerOffset * 2,
        h * 0.85,
        20,
        w * 0.5 - steerOffset * 1.2,
        horizonY + 80,
        w * 0.45
      );
      beam.addColorStop(0, "rgba(254, 243, 199, 0.16)");
      beam.addColorStop(1, "rgba(254, 243, 199, 0)");
      ctx.fillStyle = beam;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [activeCheckpoint, telemetryRef]);

  return (
    <canvas
      ref={canvasRef}
      className="world-canvas-layer"
      aria-label="Fallback 2D perspective driving road environment"
    />
  );
}
