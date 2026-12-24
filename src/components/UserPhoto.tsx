"use client";

import { useState } from "react";

/** A profile picture that shows `children` (usually initials) when there is no picture or it fails to load. */
export function UserPhoto({
  src,
  alt = "",
  className = "h-full w-full object-cover",
  children,
}: {
  src: string | null | undefined;
  alt?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  if (!src || failedSrc === src) return <>{children}</>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      // Catches pictures that already failed before React attached onError.
      ref={(el) => {
        if (el?.complete && el.naturalWidth === 0) setFailedSrc(src);
      }}
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}
