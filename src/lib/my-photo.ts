"use client";

import { useEffect, useState } from "react";

const PHOTO_CHANGED = "suplymate:photo-changed";

/** Tells the header and menus that the signed-in user changed or removed their picture. */
export function announceMyPhoto(url: string) {
  window.dispatchEvent(new CustomEvent<string>(PHOTO_CHANGED, { detail: url }));
}

/** The signed-in user's profile picture. The session does not carry it, so it is read once per mount. */
export function useMyPhoto(signedIn: boolean): string | null {
  const [photo, setPhoto] = useState<string | null>(null);

  useEffect(() => {
    if (!signedIn) {
      setPhoto(null);
      return;
    }
    let active = true;
    const onChange = (e: Event) => {
      active = false; // a newer picture wins over a request still in flight
      setPhoto((e as CustomEvent<string>).detail || null);
    };
    window.addEventListener(PHOTO_CHANGED, onChange);
    fetch("/api/account/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((me: { image?: string | null } | null) => active && setPhoto(me?.image ?? null))
      .catch(() => {});
    return () => {
      active = false;
      window.removeEventListener(PHOTO_CHANGED, onChange);
    };
  }, [signedIn]);

  return photo;
}
