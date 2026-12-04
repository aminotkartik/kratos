import { photos } from "../../../data/assets";
import { academics, isFilled } from "../../../data/kratosWrapped";
import { ExpValue, Kinetic, Photo } from "../primitives";

/** SCENE 04 — ACADEMIC DAMAGE REPORT (a telemetry screen in catastrophic failure) */
export function AcademicDamage() {
  return (
    <section className="scene acad">
      <div className="acad-bg">
        <Photo photo={photos.car2019} grade="red" move="in" dur={5} />
      </div>
      <div className="acad-errlog mono" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => (
          <span key={i}>{`ERR_0x${(0x47 + i * 13).toString(16).toUpperCase().padStart(4, "0")} :: ATTENDANCE_NOT_FOUND`}</span>
        ))}
      </div>
      <div className="acad-rededge" />

      <header className="acad-head">
        <span className="acad-warn" aria-hidden="true">
          ⚠
        </span>
        <Kinetic text={academics.kicker} variant="slide" delay={0.05} stagger={0.02} className="acad-kicker" as="h2" />
        <span className="acad-sys mono">SYSTEM STATUS: CRITICAL</span>
      </header>

      <div className="acad-panel sysfail">
        {academics.rows.map((r, i) => {
          const filled = isFilled(r.value);
          return (
            <div key={r.id} className={`acad-row tone-${r.tone}`} style={{ ["--d" as string]: `${0.35 + i * 0.32}s`, ["--lv" as string]: r.level }}>
              <span className="acad-label">{r.label}</span>
              <span className="acad-bar">
                <i />
              </span>
              <span className={`acad-val ${filled ? "" : "acad-fallback"}`}>{filled ? <ExpValue value={r.value as string | number} /> : r.fallback}</span>
            </div>
          );
        })}
      </div>

      <div className="acad-stamps">
        <div className="stamp stamp-ok" style={{ ["--d" as string]: "2.3s" }}>
          <small>TECH INSPECTION</small>
          <b>PASSED ✔</b>
        </div>
        <div className="stamp stamp-bad" style={{ ["--d" as string]: "3.1s" }}>
          <small>ATTENDANCE</small>
          <b>FAILED ✖</b>
        </div>
      </div>

      <div className="acad-headline">
        <Kinetic text={academics.headline[0]} variant="rise" delay={2.4} stagger={0.015} className="acad-h1" as="h2" />
        <Kinetic text={academics.headline[1]} variant="slam" delay={3.2} stagger={0.02} className="acad-h2" as="h2" />
      </div>
    </section>
  );
}
