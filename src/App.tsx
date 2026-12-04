import { useEffect, useState } from "react";
import { DesignSystem } from "./components/ds/DesignSystem";
import { WrappedExperience } from "./components/wrapped/WrappedExperience";

type Route = "ds" | "story";

function readRoute(): Route {
  return window.location.hash.replace("#", "").startsWith("story") ? "story" : "ds";
}

export default function App() {
  const [route, setRoute] = useState<Route>(readRoute);

  useEffect(() => {
    document.documentElement.classList.toggle("route-ds", route === "ds");
  }, [route]);

  useEffect(() => {
    const on = () => setRoute(readRoute());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);

  return route === "story" ? <WrappedExperience /> : <DesignSystem />;
}
