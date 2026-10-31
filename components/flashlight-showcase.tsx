"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { ExternalLink, Images } from "lucide-react"
import type { Project } from "@/lib/data"

/**
 * A screenshot kept almost black, lit only by a torch beam that follows the
 * pointer, the way Two-Fifteen itself is played. With no pointer over it the
 * beam drifts on its own; with reduced motion it stays still in the middle.
 */

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

export function FlashlightShowcase({ project }: { project: Project }) {
  const sceneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const panel = sceneRef.current
    if (!panel) return

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    let pointer: { x: number; y: number } | null = null
    let beam: { x: number; y: number } | null = null
    let frameId = 0
    const start = performance.now()

    const setBeam = (x: number, y: number) => {
      panel.style.setProperty("--beam-x", `${x}px`)
      panel.style.setProperty("--beam-y", `${y}px`)
    }

    const tick = (now: number) => {
      const { width, height } = panel.getBoundingClientRect()
      const t = (now - start) / 1000

      // Follow the pointer when there is one, otherwise wander slowly around the frame
      const target = pointer ?? {
        x: width * (0.5 + 0.3 * Math.sin(t * 0.43)),
        y: height * (0.45 + 0.22 * Math.sin(t * 0.71 + 1)),
      }

      beam = beam ?? { x: width / 2, y: height * 0.45 }
      beam.x += (target.x - beam.x) * 0.12
      beam.y += (target.y - beam.y) * 0.12
      setBeam(beam.x, beam.y)

      frameId = requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (!reduceMotion && !frameId) frameId = requestAnimationFrame(tick)
    }

    const stopLoop = () => {
      cancelAnimationFrame(frameId)
      frameId = 0
    }

    const handlePointerMove = (e: PointerEvent) => {
      const rect = panel.getBoundingClientRect()
      pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top }
      if (reduceMotion) setBeam(pointer.x, pointer.y)
    }

    const handlePointerLeave = () => {
      pointer = null
    }

    panel.addEventListener("pointermove", handlePointerMove)
    panel.addEventListener("pointerleave", handlePointerLeave)

    // Only animate while the panel is on screen
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) startLoop()
      else stopLoop()
    })
    observer.observe(panel)

    return () => {
      stopLoop()
      observer.disconnect()
      panel.removeEventListener("pointermove", handlePointerMove)
      panel.removeEventListener("pointerleave", handlePointerLeave)
    }
  }, [])

  return (
    <div className="relative overflow-hidden rounded-2xl bg-black ring-1 ring-purple-500/20 shadow-[0_30px_60px_-30px_rgba(88,28,135,0.6)]">
      <div
        ref={sceneRef}
        className="relative aspect-[4/3] [--beam-r:110px] [--beam-x:50%] [--beam-y:45%] sm:aspect-[16/9] sm:[--beam-r:170px] lg:aspect-[21/9]"
      >
        <img
          src={project.images?.[4]}
          alt={`${project.title}: a figure standing in a lit upstairs window at night`}
          className="absolute inset-0 h-full w-full object-cover [filter:brightness(2.2)_contrast(1.1)]"
          draggable={false}
        />

        {/* the dark, with one hole in it */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle var(--beam-r) at var(--beam-x) var(--beam-y), transparent 0%, rgba(0,0,0,0.55) 45%, rgba(0,0,0,0.97) 100%)",
          }}
          aria-hidden="true"
        />
        {/* warm spill so the beam reads as light even where the wall is black */}
        <div
          className="pointer-events-none absolute inset-0 mix-blend-screen"
          style={{
            background:
              "radial-gradient(circle var(--beam-r) at var(--beam-x) var(--beam-y), rgba(255,214,160,0.16) 0%, rgba(255,214,160,0.05) 50%, transparent 75%)",
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.18] mix-blend-overlay"
          style={{ backgroundImage: GRAIN }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black to-transparent sm:h-1/2 sm:from-black/90"
          aria-hidden="true"
        />
      </div>

      {/* below the picture on phones, laid over its bottom edge from sm up */}
      <div className="relative flex flex-col gap-5 px-5 pb-5 sm:pointer-events-none sm:absolute sm:inset-x-0 sm:bottom-0 sm:flex-row sm:items-end sm:justify-between sm:p-8 [&_a]:pointer-events-auto">
        <div className="flex max-w-md flex-col gap-3">
          <img
            src="/two-fifteen/logo.png"
            alt={project.title}
            width={517}
            height={69}
            className="h-auto w-full max-w-[300px] [image-rendering:pixelated]"
            draggable={false}
          />
          <p className="text-sm text-gray-300 sm:text-base">{project.description}</p>
        </div>

        <div className="flex shrink-0 gap-3">
          {project.links?.live && (
            <a
              href={project.links.live}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-gradient-to-r from-purple-500 to-purple-700 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-300 hover:from-purple-600 hover:to-purple-800 sm:flex-none sm:px-5"
            >
              Get it on Steam
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
          <Link
            href={`/projects/game/${project.slug}`}
            className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-purple-500/40 px-4 py-2.5 text-sm font-medium text-purple-200 transition-colors duration-300 hover:border-purple-400 hover:text-white sm:flex-none sm:px-5"
          >
            <Images className="h-4 w-4" />
            Screenshots
          </Link>
        </div>
      </div>
    </div>
  )
}
