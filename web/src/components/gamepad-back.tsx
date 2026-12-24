"use client";

import { useGamepad } from "@/lib/use-gamepad";

function back() {
  if (window.location.pathname !== "/") window.history.back();
}

export function GamepadBack() {
  useGamepad({ back });
  return null;
}
