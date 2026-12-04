// Authentic Team Kratos Racing imagery, downloaded from the official website
// (kratosracing.in) and optimised locally. Bundled so playback never depends
// on fragile external URLs.
import teamTrophy from "../assets/img/team-trophy.jpg";
import teamStage from "../assets/img/team-stage.jpg";
import teamStage2 from "../assets/img/team-stage2.jpg";
import teamWinners from "../assets/img/team-winners.jpg";
import teamPit from "../assets/img/team-pit.jpg";
import carE01 from "../assets/img/car-e01.jpg";
import car2024 from "../assets/img/car-2024.jpg";
import car2023 from "../assets/img/car-2023.jpg";
import car2022 from "../assets/img/car-2022.jpg";
import car2019 from "../assets/img/car-2019.jpg";
import car2018 from "../assets/img/car-2018.jpg";
import car2017 from "../assets/img/car-2017.jpg";
import bplan from "../assets/img/bplan.jpg";
import fsgTeam from "../assets/img/fsg-team.jpg";
import fsgSkid from "../assets/img/fsg-skid.jpg";
import logoWhite from "../assets/img/logo-white.png";
import logoCyan from "../assets/img/logo-cyan.png";
import markWhite from "../assets/img/mark-white.png";

export type Photo = {
  src: string;
  alt: string;
  /** CSS object-position — keeps faces / cars in frame when cropped to 16:9 */
  pos?: string;
  /** Native pixel width. Low-res frames are never used full-bleed. */
  width: number;
  /** Where it came from, for the credits / audit trail */
  source: string;
};

const OFFICIAL = "kratosracing.in (official website)";

export const photos = {
  trophy: { src: teamTrophy, alt: "Team Kratos lifting the Formula Bharat trophy", pos: "50% 30%", width: 1304, source: OFFICIAL },
  stage: { src: teamStage, alt: "Team Kratos celebrating on stage at Formula Bharat 2025", pos: "50% 25%", width: 1304, source: OFFICIAL },
  stage2: { src: teamStage2, alt: "Team Kratos on the podium stage", pos: "50% 30%", width: 1304, source: OFFICIAL },
  winners: { src: teamWinners, alt: "Team Kratos Racing Electric — Overall Winners", pos: "50% 35%", width: 1303, source: OFFICIAL },
  pit: { src: teamPit, alt: "Team Kratos — Winner, Cleanest Pit", pos: "50% 40%", width: 1303, source: OFFICIAL },
  carE01: { src: carE01, alt: "Kratos E01 at full attack", pos: "62% 55%", width: 1391, source: OFFICIAL },
  car2024: { src: car2024, alt: "Kratos car E39 on track", pos: "50% 60%", width: 817, source: OFFICIAL },
  car2023: { src: car2023, alt: "Kratos E01 through the autocross cones", pos: "62% 55%", width: 1390, source: OFFICIAL },
  car2022: { src: car2022, alt: "Kratos car on the practice track", pos: "40% 55%", width: 1391, source: OFFICIAL },
  car2019: { src: car2019, alt: "Kratos 2019 car at the start line", pos: "50% 50%", width: 667, source: OFFICIAL },
  car2018: { src: car2018, alt: "Kratos 2018 car", pos: "50% 55%", width: 1450, source: OFFICIAL },
  car2017: { src: car2017, alt: "Kratos 2017 car", pos: "50% 55%", width: 1400, source: OFFICIAL },
  bplan: { src: bplan, alt: "Team Kratos on stage — Business Plan Event, 3rd place", pos: "50% 50%", width: 1024, source: "Official achievements page" },
  fsgTeam: { src: fsgTeam, alt: "Team Kratos at Hockenheimring, Formula Student Germany", pos: "50% 50%", width: 640, source: "Official About page" },
  fsgSkid: { src: fsgSkid, alt: "Skidpad at Formula Student Germany, Hockenheim", pos: "50% 50%", width: 640, source: "Official About page" },
} satisfies Record<string, Photo>;

export const brand = { logoWhite, logoCyan, markWhite };

export const allPhotoUrls: string[] = [
  ...Object.values(photos).map((p) => p.src),
  logoWhite,
  logoCyan,
  markWhite,
];
