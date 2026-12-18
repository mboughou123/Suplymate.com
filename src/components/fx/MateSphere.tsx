"use client";

import { useEffect, useRef } from "react";

/**
 * Mate's glass sphere: a short looping video. The footage is on black, so the
 * edge is faded out with a radial mask and the sphere sits best on dark,
 * blue surfaces. Plays only while on screen; under reduced motion it shows
 * the still poster instead.
 */
export default function MateSphere({ size = 220, className = "" }: { size?: number; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.removeAttribute("autoplay");
      video.pause();
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    io.observe(video);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className={className}
      width={size}
      height={size}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      poster="/video/mate/mate-sphere-poster.webp"
      aria-hidden
      style={{
        width: size,
        height: size,
        objectFit: "cover",
        borderRadius: "50%",
        WebkitMaskImage: "radial-gradient(circle closest-side, #000 78%, transparent 96%)",
        maskImage: "radial-gradient(circle closest-side, #000 78%, transparent 96%)",
      }}
    >
      <source src="/video/mate/mate-sphere.webm" type="video/webm" />
      <source src="/video/mate/mate-sphere.mp4" type="video/mp4" />
    </video>
  );
}
