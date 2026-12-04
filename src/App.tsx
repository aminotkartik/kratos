import { useEffect, useState } from "react";
import { DesignSystem } from "./components/ds/DesignSystem";
import { RecapReel } from "./screens/RecapReel";
import { WrappedExperience } from "./components/wrapped/WrappedExperience";

type Route = "recap" | "film" | "system";

function readRoute(): Route {
  const h = window.location.hash.replace("#", "");
  if (h.startsWith("system")) return "system";
  if (h.startsWith("film")) return "film";
  return "recap";
}

/**
 * Routes
 *   /          the recap reel — fullscreen, continuous, present it or share it
 *   /#system   the design system reference (tokens, components, story frames)
 *   /#film     the original 16:9 cinematic cut
 */
export default function App() {
  const [route, setRoute] = useState<Route>(readRoute);

  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("route-ds", route === "system");
    root.classList.toggle("route-story", route === "recap" || route === "film");
  }, [route]);

  if (route === "film") return <WrappedExperience />;
  if (route === "system") return <DesignSystem />;
  return <RecapReel />;
}
