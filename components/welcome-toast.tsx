"use client";

import { useEffect } from "react";
import { toast } from "sonner";

const COOKIE_NAME = "welcome-toast";
const COOKIE_VALUE = "2";
// Anchored so unrelated cookies containing the substring don't match.
const COOKIE_PATTERN = new RegExp(
  `(?:^|;\\s*)${COOKIE_NAME}=${COOKIE_VALUE}(?:;|$)`
);

export function WelcomeToast() {
  useEffect(() => {
    // ignore if screen height is too small
    if (window.innerHeight < 650) return;
    if (COOKIE_PATTERN.test(document.cookie)) return;

    toast("🛍️ Welcome to Fashion Commerce!", {
      id: "welcome-toast",
      duration: Infinity,
      onDismiss: () => {
        document.cookie = `${COOKIE_NAME}=${COOKIE_VALUE}; max-age=31536000; path=/; SameSite=Lax`;
      },
      description: (
        <>
          A modern, high-performance ecommerce application built with Next.js,
          designed for scalability, speed, and developer experience. Use code{" "}
          <strong>WELCOME10</strong> for 10% off your first order.
        </>
      ),
    });

    // The toast uses `duration: Infinity`, so dismiss it if the component
    // unmounts (client navigation, HMR, tests) to avoid a lingering toast.
    return () => {
      toast.dismiss?.("welcome-toast");
    };
  }, []);

  return null;
}
