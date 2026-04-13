import React, { useState, useEffect, useCallback, useRef } from "react";

export const CONFIG = {
  primaryColor: "139, 92, 246",
  secondaryColor: "59, 130, 246",
  sphereRotationDuration: "240s",
  gridPanDuration: "180s",
  coreGlowDuration: "25s",
  wireframeOpacity: 0.75,
  wireframeShadowIntensity: 70,
  coreBlur: 200,
  parallaxDepth: 35,
  lerpFactor: 0.08,
  sphereDensity: 12,
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export default function SphereHero() {
  const [targetMousePos, setTargetMousePos] = useState({ x: 0, y: 0 });
  const currentMousePos = useRef({ x: 0, y: 0 });
  const animationFrameRef = useRef<number | null>(null);

  const animateLerp = useCallback(() => {
    currentMousePos.current.x = lerp(currentMousePos.current.x, targetMousePos.x, CONFIG.lerpFactor);
    currentMousePos.current.y = lerp(currentMousePos.current.y, targetMousePos.y, CONFIG.lerpFactor);
    setTargetMousePos({ x: currentMousePos.current.x, y: currentMousePos.current.y });
    animationFrameRef.current = requestAnimationFrame(animateLerp);
  }, [targetMousePos.x, targetMousePos.y]);

  useEffect(() => {
    animationFrameRef.current = requestAnimationFrame(animateLerp);
    return () => {
      if (animationFrameRef.current !== null) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [animateLerp]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const x = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
    const y = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
    setTargetMousePos({ x, y });
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  const { x: smoothX, y: smoothY } = currentMousePos.current;
  const pd = CONFIG.parallaxDepth;

  const baseTranslate = `translate3d(${smoothX * pd}px, ${smoothY * pd}px, 0)`;
  const gridTranslate = `translate3d(${-smoothX * (pd / 2)}px, ${-smoothY * (pd / 2)}px, 0)`;
  const hazeTranslate = `translate3d(${smoothX * (pd / 2)}px, ${smoothY * (pd / 2)}px, 0)`;
  const tiltTranslate = `rotateX(${smoothY * 5}deg) rotateY(${-smoothX * 5}deg)`;

  const sphereRings = Array.from({ length: CONFIG.sphereDensity }, (_, i) => {
    const angle = i * (90 / (CONFIG.sphereDensity / 2));
    return (
      <div
        key={i}
        className="wireframe-line"
        style={{ transform: i % 2 === 0 ? `rotateY(${angle}deg)` : `rotateX(${angle}deg)` }}
        aria-hidden="true"
      />
    );
  });

  return (
    <div className="absolute inset-0 overflow-hidden bg-gray-950 pointer-events-none" aria-hidden="true">
      {/* Panning Grid */}
      <div className="absolute inset-0 panning-grid" style={{
        transform: gridTranslate,
        backgroundImage: "repeating-linear-gradient(to right, rgba(10,10,10,0.9) 1px, transparent 1px), repeating-linear-gradient(to bottom, rgba(10,10,10,0.9) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
        opacity: 0.15,
      }} />

      {/* Volumetric Haze */}
      <div className="absolute inset-0" style={{
        transform: hazeTranslate,
        backgroundImage: `radial-gradient(circle at 50% 50%, rgba(${CONFIG.primaryColor}, 0.15) 0%, transparent 50%)`,
        filter: "blur(150px)",
        opacity: 0.6,
        mixBlendMode: "screen",
      }} />

      {/* Deep Base + Core Glow */}
      <div className="absolute inset-0" style={{
        transform: baseTranslate,
        backgroundImage: `radial-gradient(at 50% 50%, rgba(${CONFIG.primaryColor}, 0.08) 0%, #030712 90%)`,
      }}>
        <div className="core-light absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{
          width: "400px", height: "400px",
          backgroundImage: `radial-gradient(circle, rgba(${CONFIG.secondaryColor}, 0.45) 0%, transparent 70%)`,
          filter: `blur(${CONFIG.coreBlur}px)`,
        }} />
      </div>

      {/* Sphere */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 sphere-container z-40">
        <div className="w-[700px] h-[700px] sphere-rotation" style={{
          transform: tiltTranslate,
          transformOrigin: "center center",
          animationDuration: CONFIG.sphereRotationDuration,
        }}>
          {sphereRings}
        </div>
      </div>

      {/* Bloom */}
      <div className="absolute inset-0" style={{
        transform: baseTranslate,
        backgroundImage: `radial-gradient(circle at 50% 50%, rgba(${CONFIG.primaryColor}, 0.35) 0%, transparent 50%), radial-gradient(circle at 10% 10%, rgba(${CONFIG.secondaryColor}, 0.25) 0%, transparent 30%)`,
        mixBlendMode: "screen",
        filter: "blur(100px)",
        opacity: 0.95,
      }} />

      {/* Noise */}
      <div className="absolute inset-0 noise-layer" style={{
        backgroundImage: 'url("https://framerusercontent.com/images/g0QcWrxr87K0ufOxIUFBakwYA8.png")',
        backgroundSize: "200px",
        opacity: 0.05,
        mixBlendMode: "overlay",
      }} />

      {/* Vignette */}
      <div className="absolute inset-0 vignette-overlay" />
    </div>
  );
}
