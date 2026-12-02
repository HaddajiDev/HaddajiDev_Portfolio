"use client"

import { useState } from "react"
import Link from "next/link"
import { ExternalLink } from "lucide-react"
import type { Project } from "@/lib/data"
import { UpcomingBadge } from "@/components/upcoming-badge"

/**
 * A Steam game given more room than a grid card: pitch and store link on
 * one side, a screenshot viewer with thumbnails on the other.
 */

interface SteamFeatureProps {
  project: Project
  logo?: { src: string; width: number; height: number }
  /** Pixelated logo, film grain and lifted thumbnails, for dark PSX-style art. */
  retro?: boolean
}

const SECONDARY_LINK =
  "flex w-fit items-center gap-2 rounded-lg border border-purple-500/40 px-5 py-2.5 font-medium text-purple-200 transition-colors duration-300 hover:border-purple-400 hover:text-white"

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

export function SteamFeature({ project, logo, retro = false }: SteamFeatureProps) {
  const images = project.images ?? []
  const [active, setActive] = useState(0)
  const upcoming = project.status === "upcoming"

  return (
    <div className="grid items-center gap-8 rounded-xl border border-purple-500/20 bg-gray-950/60 p-6 md:grid-cols-[1fr_1.4fr] md:p-8">
      <div className="flex flex-col gap-5">
        {upcoming && <UpcomingBadge />}

        {logo ? (
          <img
            src={logo.src}
            alt={project.title}
            width={logo.width}
            height={logo.height}
            className={`h-auto w-full max-w-[320px] ${retro ? "[image-rendering:pixelated]" : ""}`}
            draggable={false}
          />
        ) : (
          <h4 className="text-3xl font-bold">{project.title}</h4>
        )}

        {project.tagline && <p className="text-lg font-semibold text-white">{project.tagline}</p>}

        <p className="text-gray-300 leading-relaxed">{project.fullDescription || project.description}</p>

        <div className="flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <span key={tag} className="px-3 py-1 bg-gray-800 text-purple-300 rounded-full text-sm border border-purple-500/20">
              {tag}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          {project.links?.live && (
            <a
              href={project.links.live}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-fit items-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 to-purple-700 px-5 py-2.5 font-medium text-white transition-colors duration-300 hover:from-purple-600 hover:to-purple-800"
            >
              {upcoming ? "Wishlist on Steam" : "Get it on Steam"}
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
          {project.links?.itch && (
            <a href={project.links.itch} target="_blank" rel="noopener noreferrer" className={SECONDARY_LINK}>
              itch.io
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
          {project.features && (
            <Link href={`/projects/game/${project.slug}`} className={SECONDARY_LINK}>
              Details
            </Link>
          )}
        </div>
      </div>

      {images.length > 0 && (
        <div>
          <div className="relative aspect-video overflow-hidden rounded-lg bg-black ring-1 ring-purple-500/20">
            {/* every shot is stacked and cross-faded, so switching never waits on a download */}
            {images.map((src, index) => (
              <img
                key={src}
                src={src}
                alt={project.imageAlts?.[index] ?? `${project.title} screenshot ${index + 1}`}
                aria-hidden={index !== active}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 motion-reduce:transition-none ${
                  index === active ? "opacity-100" : "opacity-0"
                }`}
                draggable={false}
              />
            ))}
            {retro && (
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.15] mix-blend-overlay"
                style={{ backgroundImage: GRAIN }}
                aria-hidden="true"
              />
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-2 grid gap-2" style={{ gridTemplateColumns: `repeat(${images.length}, minmax(0, 1fr))` }}>
              {images.map((src, index) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`Show screenshot ${index + 1}`}
                  aria-pressed={index === active}
                  className={`overflow-hidden rounded-md ring-2 transition-[box-shadow,opacity] duration-300 ${
                    index === active ? "ring-purple-500" : "ring-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  {/* retro shots are very dark; lift them a little so they read at thumbnail size */}
                  <img
                    src={src}
                    alt=""
                    className={`aspect-video w-full object-cover ${retro ? "brightness-150" : ""}`}
                    draggable={false}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
