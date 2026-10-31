"use client"

import { useEffect, useRef, useState } from "react"

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const circleRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") return

    // Show cursor after a short delay to prevent initial positioning issues
    const visibilityTimeout = setTimeout(() => {
      setIsVisible(true)
    }, 500)

    const dot = dotRef.current
    const circle = circleRef.current

    if (!dot || !circle) return

    let mouseX = 0
    let mouseY = 0
    let circleX = 0
    let circleY = 0
    let frameId = 0

    // Update dot position immediately with mouse
    const moveCursor = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY

      // Position the dot directly at the mouse position
      dot.style.left = `${mouseX}px`
      dot.style.top = `${mouseY}px`
    }

    // Animate circle with smooth following effect
    const animateCircle = () => {
      // Smooth following effect with easing
      circleX += (mouseX - circleX) * 0.1
      circleY += (mouseY - circleY) * 0.1

      // Apply the position
      circle.style.left = `${circleX}px`
      circle.style.top = `${circleY}px`

      // Continue the animation loop
      frameId = requestAnimationFrame(animateCircle)
    }

    // Delegate hover detection so elements rendered after mount are covered too
    const interactiveSelector = 'a, button, input, textarea, select, [role="button"], .interactive'

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as Element | null
      circle.classList.toggle("hovered", !!target?.closest?.(interactiveSelector))
    }

    // Add event listeners
    document.addEventListener("mousemove", moveCursor)
    document.addEventListener("mouseover", handleMouseOver)

    // Start the animation loop
    frameId = requestAnimationFrame(animateCircle)

    // Cleanup function
    return () => {
      clearTimeout(visibilityTimeout)
      cancelAnimationFrame(frameId)
      document.removeEventListener("mousemove", moveCursor)
      document.removeEventListener("mouseover", handleMouseOver)
    }
  }, [])

  return (
    <>
      <div ref={dotRef} className={`cursor-dot ${isVisible ? "opacity-100" : "opacity-0"}`}></div>
      <div ref={circleRef} className={`cursor-circle ${isVisible ? "opacity-100" : "opacity-0"}`}></div>
    </>
  )
}
