import { RecapReel } from "./screens/RecapReel";
import { ExportStudio } from "./screens/ExportStudio";

/**
 * The reel is the only page.
 *
 * The design-system gallery, the cinematic 16:9 cut and the framed-card player
 * are gone from the shipped app: what you land on is the story itself.
 */
export default function App() {
  /* `/export` is the recorder the MP4 harness drives. It renders the same reel,
     so the file it produces is the reel and not a second implementation of it. */
  const isExport = new URLSearchParams(window.location.search).has("export");
  return isExport ? <ExportStudio /> : <RecapReel />;
}
