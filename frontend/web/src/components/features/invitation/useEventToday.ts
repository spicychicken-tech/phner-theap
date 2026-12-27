import { useEffect, useState } from "react";
import { eventToday } from "@/lib/invitation-form";

export function useEventToday(zone?: string) {
  const [today, setToday] = useState("");
  useEffect(() => {
    const refresh = () => setToday(eventToday(zone));
    const frame = requestAnimationFrame(refresh);
    const timer = setInterval(refresh, 60_000);
    window.addEventListener("focus", refresh);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [zone]);
  return today;
}
