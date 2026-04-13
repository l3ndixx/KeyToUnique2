"use client"

import { useEffect, useRef, useState } from "react"
import { siInstagram, siTiktok, siTelegram, siWhatsapp } from "simple-icons"
import InteractiveNeuralVortex from "@/components/ui/interactive-neural-vortex-background"

export default function DemoOne() {
  const speed = 1.0
  const logoSrc = "/ku_logo_v5.png"
  const [processedLogoSrc, setProcessedLogoSrc] = useState(logoSrc)

  const sceneRef = useRef<HTMLDivElement>(null)
  const logoRef = useRef<HTMLDivElement>(null)
  const clockTextRef = useRef<HTMLSpanElement>(null)
  const membersTextRef = useRef<HTMLSpanElement>(null)
  const rafIdRef = useRef<number | null>(null)
  const startTimeRef = useRef<number>(0)
  const targetTiltRef = useRef({ x: 0, y: 0 })
  const currentTiltRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const formatTime = (date: Date) =>
      [date.getHours(), date.getMinutes(), date.getSeconds()]
        .map((value) => String(value).padStart(2, "0"))
        .join(":")

    if (clockTextRef.current) {
      clockTextRef.current.textContent = formatTime(new Date())
    }
    const intervalId = window.setInterval(() => {
      if (clockTextRef.current) {
        clockTextRef.current.textContent = formatTime(new Date())
      }
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [])

  useEffect(() => {
    const end = 1000
    const duration = 2000
    let startTime: number | null = null
    let animationFrameId = 0

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      const current = Math.floor(progress * end)
      if (membersTextRef.current) {
        membersTextRef.current.textContent = `${current.toLocaleString()}+ ДОВОЛЬНЫХ КЛИЕНТОВ`
      }
      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step)
      }
    }

    animationFrameId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(animationFrameId)
  }, [])

  useEffect(() => {
    const image = new Image()
    image.src = logoSrc
    image.onload = () => {
      const maxCanvasSize = 512
      const scaleFactor = Math.min(1, maxCanvasSize / Math.max(image.width, image.height))
      const width = Math.max(1, Math.floor(image.width * scaleFactor))
      const height = Math.max(1, Math.floor(image.height * scaleFactor))
      const canvas = document.createElement("canvas")
      canvas.width = width
      canvas.height = height

      const context = canvas.getContext("2d")
      if (!context) {
        setProcessedLogoSrc(logoSrc)
        return
      }

      context.drawImage(image, 0, 0, width, height)

      const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
      const data = imageData.data
      const cx = canvas.width / 2
      const cy = canvas.height / 2
      const radius = Math.min(cx, cy) * 0.98
      const radiusSq = radius * radius

      for (let i = 0; i < data.length; i += 4) {
        const x = (i / 4) % canvas.width
        const y = Math.floor(i / 4 / canvas.width)
        const dx = x - cx
        const dy = y - cy
        const distSq = dx * dx + dy * dy
        if (distSq > radiusSq) data[i + 3] = 0
      }

      context.putImageData(imageData, 0, 0)
      setProcessedLogoSrc(canvas.toDataURL())
    }

    image.onerror = () => setProcessedLogoSrc(logoSrc)
  }, [logoSrc])

  useEffect(() => {
    const updateTargetTilt = (clientX: number, clientY: number) => {
      if (!logoRef.current) return
      const rect = logoRef.current.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      const dx = (clientX - centerX) / (rect.width / 2)
      const dy = (clientY - centerY) / (rect.height / 2)

      targetTiltRef.current = {
        x: Math.max(-20, Math.min(20, -dy * 20)),
        y: Math.max(-20, Math.min(20, dx * 20)),
      }
    }

    const resetTilt = () => {
      targetTiltRef.current = { x: 0, y: 0 }
    }

    const handleMouseMove = (event: MouseEvent) => {
      updateTargetTilt(event.clientX, event.clientY)
    }

    const handleMouseLeave = () => {
      resetTilt()
    }

    const handleTouchMove = (event: TouchEvent) => {
      if (event.touches.length > 0) {
        updateTargetTilt(event.touches[0].clientX, event.touches[0].clientY)
      }
    }

    const handleTouchEnd = () => {
      resetTilt()
    }

    const animate = (time: number) => {
      if (!startTimeRef.current) startTimeRef.current = time
      const elapsed = (time - startTimeRef.current) / 1000

      const floatY = Math.sin((elapsed / 3.5) * Math.PI * 2) * 8
      const spinY = (elapsed / 6) * 360

      const bounceCycle = 4
      const bounceDuration = 0.4
      const bouncePhase = elapsed % bounceCycle
      const bounceScale =
        bouncePhase < bounceDuration
          ? 1 + 0.08 * Math.sin((bouncePhase / bounceDuration) * Math.PI)
          : 1

      currentTiltRef.current.x +=
        (targetTiltRef.current.x - currentTiltRef.current.x) * 0.12
      currentTiltRef.current.y +=
        (targetTiltRef.current.y - currentTiltRef.current.y) * 0.12

      if (logoRef.current) {
        const tiltX = currentTiltRef.current.x
        const tiltY = currentTiltRef.current.y
        logoRef.current.style.transform =
          `translateY(${floatY}px) rotateX(${tiltX}deg) rotateY(${spinY + tiltY}deg) scale(${bounceScale})`
        logoRef.current.style.boxShadow = "none"
      }

      rafIdRef.current = requestAnimationFrame(animate)
    }

    const sceneElement = sceneRef.current
    if (sceneElement) {
      sceneElement.addEventListener("mouseleave", handleMouseLeave)
      sceneElement.addEventListener("touchmove", handleTouchMove, { passive: true })
      sceneElement.addEventListener("touchend", handleTouchEnd, { passive: true })
      sceneElement.addEventListener("touchcancel", handleTouchEnd, { passive: true })
    }
    window.addEventListener("mousemove", handleMouseMove)

    rafIdRef.current = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      if (sceneElement) {
        sceneElement.removeEventListener("mouseleave", handleMouseLeave)
        sceneElement.removeEventListener("touchmove", handleTouchMove)
        sceneElement.removeEventListener("touchend", handleTouchEnd)
        sceneElement.removeEventListener("touchcancel", handleTouchEnd)
      }
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current)
    }
  }, [])

  return (
    <div ref={sceneRef} className="relative h-screen w-full overflow-hidden">
      <InteractiveNeuralVortex />

      <div className="relative z-10 h-full w-full">
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute left-1/3 top-1/4 h-32 w-32 animate-pulse rounded-full bg-gray-800/5 blur-3xl"
          style={{ animationDuration: `${3 / speed}s` }}
        />
        <div
          className="absolute bottom-1/3 right-1/4 h-24 w-24 animate-pulse rounded-full bg-white/2 blur-2xl"
          style={{ animationDuration: `${2 / speed}s`, animationDelay: "1s" }}
        />
        <div
          className="absolute right-1/3 top-1/2 h-20 w-20 animate-pulse rounded-full bg-gray-900/3 blur-xl"
          style={{ animationDuration: `${4 / speed}s`, animationDelay: "0.5s" }}
        />
      </div>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-24">
        <div
          className="pointer-events-auto isolate"
          style={{
            perspective: "700px",
            background: "transparent",
            backgroundColor: "transparent",
            mixBlendMode: "normal",
            overflow: "visible",
          }}
        >
          <div
            ref={logoRef}
            className="relative h-[100px] w-[100px]"
            style={{
              transition: "transform 0.15s ease-out",
              transformStyle: "preserve-3d",
              willChange: "transform",
              background: "transparent",
              backgroundColor: "transparent",
              mixBlendMode: "normal",
              overflow: "visible",
            }}
          >
            <div
              className="absolute inset-0"
              style={{
                transform: "translateZ(0.1px)",
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                background: "transparent",
                backgroundColor: "transparent",
                mixBlendMode: "normal",
                overflow: "visible",
              }}
            >
              <img
                src={processedLogoSrc}
                alt="KeyToUnique logo"
                draggable={false}
                style={{
                  width: "100px",
                  height: "100px",
                  objectFit: "cover",
                  objectPosition: "center",
                  transform: "scale(1)",
                  transformOrigin: "center",
                  background: "transparent",
                  backgroundColor: "transparent",
                  mixBlendMode: "normal",
                  filter: "drop-shadow(0 0 8px rgba(255, 255, 255, 0.14))",
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                }}
              />
            </div>
            <div
              className="absolute inset-0"
              style={{
                transform: "rotateY(180deg) translateZ(0.1px)",
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                background: "transparent",
                backgroundColor: "transparent",
                mixBlendMode: "normal",
                overflow: "visible",
              }}
            >
              <img
                src={processedLogoSrc}
                alt="KeyToUnique logo back"
                draggable={false}
                style={{
                  width: "100px",
                  height: "100px",
                  objectFit: "cover",
                  objectPosition: "center",
                  transform: "scale(1)",
                  transformOrigin: "center",
                  background: "transparent",
                  backgroundColor: "transparent",
                  mixBlendMode: "normal",
                  filter: "drop-shadow(0 0 8px rgba(255, 255, 255, 0.14))",
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                }}
              />
            </div>
          </div>
        </div>
        <div
          className="select-none"
          style={{
            marginTop: "30px",
            fontFamily: "Orbitron, sans-serif",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.25em",
            textTransform: "uppercase",
            color: "#e8e4df",
            textDecoration: "none",
            background: "transparent",
            textShadow:
              "0 0 8px rgba(200, 196, 190, 0.4), 0 0 20px rgba(200, 196, 190, 0.15)",
          }}
        >
          KeyToUnique
        </div>
        <div
          className="select-none"
          style={{
            marginTop: "30px",
            fontFamily: "Orbitron, sans-serif",
            fontSize: "18px",
            fontWeight: 700,
            letterSpacing: "0.35em",
            textTransform: "uppercase",
            color: "#ffffff",
            textDecoration: "none",
            background: "transparent",
            textShadow:
              "0 0 12px rgba(255,255,255,0.8), 0 0 40px rgba(255,255,255,0.3)",
            animation: "fadeIn 1.5s ease-in-out",
          }}
        >
          МАГАЗИН ОДЕЖДЫ
        </div>
        <div
          className="select-none"
          style={{
            marginTop: "20px",
            fontFamily: "Orbitron, sans-serif",
            fontSize: "10px",
            fontWeight: 400,
            letterSpacing: "0.4em",
            textTransform: "uppercase",
            color: "#7a7670",
            background: "transparent",
            textDecoration: "none",
          }}
        >
          ОСН. 2025
        </div>
        <div
          className="select-none"
          style={{
            marginTop: "10px",
            fontFamily: "Orbitron, sans-serif",
            fontSize: "12px",
            fontWeight: 400,
            letterSpacing: "0.3em",
            color: "#b0aca6",
            background: "transparent",
            textShadow: "0 0 6px rgba(138,134,128,0.4)",
          }}
        >
          <span ref={clockTextRef}>00:00:00</span>
        </div>
        <div
          className="select-none"
          style={{
            marginTop: "10px",
            fontFamily: "Orbitron, sans-serif",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.3em",
            color: "#6ee7a0",
            background: "transparent",
            textShadow: "0 0 8px rgba(74,222,128,0.6)",
          }}
        >
          <span style={{ animation: "blink 1.5s ease-in-out infinite" }}>●</span>
          <span> ОТКРЫТО</span>
        </div>
        <div
          className="select-none"
          style={{
            marginTop: "10px",
            fontFamily: "Orbitron, sans-serif",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.3em",
            color: "#e8e4df",
            background: "transparent",
            textShadow: "0 0 8px rgba(200,196,190,0.4)",
          }}
        >
          <span ref={membersTextRef}>0+ ДОВОЛЬНЫХ КЛИЕНТОВ</span>
        </div>
        <div className="pointer-events-auto mt-[16px] flex w-[min(312px,90vw)] flex-col gap-[7px]">
          <a
            href="https://www.instagram.com/keytounique/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="relative flex h-[42px] w-full items-center justify-center rounded-[6px] border border-[#E1306C] bg-[rgba(225,48,108,0.08)] transition-colors duration-200 hover:bg-[rgba(225,48,108,0.18)]"
          >
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              className="absolute left-4 overflow-visible text-[#E1306C]"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d={siInstagram.path} />
            </svg>
            <span
              style={{
                fontFamily: "Orbitron, sans-serif",
                fontSize: "10.5px",
                fontWeight: 600,
                letterSpacing: "0.18em",
                color: "#E1306C",
              }}
            >
              Instagram
            </span>
          </a>
          <a
            href="https://www.tiktok.com/@keytounique?_r=1&_t=ZS-95Tqx02mB2D"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="TikTok"
            className="relative flex h-[42px] w-full items-center justify-center rounded-[6px] border border-[#ffffff] bg-[rgba(255,255,255,0.05)] transition-colors duration-200 hover:bg-[rgba(255,255,255,0.12)]"
          >
            <span className="absolute left-4 h-4 w-4">
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                className="absolute overflow-visible text-[#69C9D0]"
                style={{ transform: "translateX(-1px)" }}
                fill="currentColor"
                aria-hidden="true"
              >
                <path d={siTiktok.path} />
              </svg>
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                className="absolute overflow-visible text-[#EE1D52]"
                style={{ transform: "translateX(1px)" }}
                fill="currentColor"
                aria-hidden="true"
              >
                <path d={siTiktok.path} />
              </svg>
            </span>
            <span
              style={{
                fontFamily: "Orbitron, sans-serif",
                fontSize: "10.5px",
                fontWeight: 600,
                letterSpacing: "0.18em",
                color: "#ffffff",
              }}
            >
              TikTok
            </span>
          </a>
          <a
            href="https://t.me/+Dy9Vtpg5tHZkOTk6"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Telegram"
            className="relative flex h-[42px] w-full items-center justify-center rounded-[6px] border border-[#29A8EB] bg-[rgba(41,168,235,0.08)] transition-colors duration-200 hover:bg-[rgba(41,168,235,0.18)]"
          >
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              className="absolute left-4 overflow-visible text-[#29A8EB]"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d={siTelegram.path} />
            </svg>
            <span
              style={{
                fontFamily: "Orbitron, sans-serif",
                fontSize: "10.5px",
                fontWeight: 600,
                letterSpacing: "0.18em",
                color: "#29A8EB",
              }}
            >
              Telegram
            </span>
          </a>
          <a
            href="https://wa.me/77056061551"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            className="relative flex h-[42px] w-full items-center justify-center rounded-[6px] border border-[#25D366] bg-[rgba(37,211,102,0.08)] transition-colors duration-200 hover:bg-[rgba(37,211,102,0.18)]"
          >
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              className="absolute left-4 overflow-visible text-[#25D366]"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d={siWhatsapp.path} />
            </svg>
            <span
              style={{
                fontFamily: "Orbitron, sans-serif",
                fontSize: "10.5px",
                fontWeight: 600,
                letterSpacing: "0.18em",
                color: "#25D366",
              }}
            >
              WhatsApp
            </span>
          </a>
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 -translate-x-1/2">
      <div className="pointer-events-auto rounded-[8px] border border-white/15 bg-black/35 px-4 py-2 backdrop-blur-sm">
        <div
          style={{
            fontFamily: "Orbitron, sans-serif",
            fontSize: "10px",
            fontWeight: 600,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "#bdb9b3",
            textAlign: "center",
          }}
        >
          Поддержка WhatsApp
        </div>
        <a
          href="https://wa.me/77056061551"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "block",
            marginTop: "4px",
            fontFamily: "Orbitron, sans-serif",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.15em",
            color: "#25D366",
            textAlign: "center",
            textDecoration: "none",
            textShadow: "0 0 8px rgba(37,211,102,0.45)",
          }}
        >
          +7 705 606 15 51
        </a>
      </div>
      </div>
      </div>
    </div>
  )
}
