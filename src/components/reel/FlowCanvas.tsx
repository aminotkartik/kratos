import { useEffect, useRef } from "react";

/* ═══════════════════════════════════════════════════════════════════════════
   SPECTRAL FLOW

   A WebGL fragment shader: smooth Gaussian "pools" of heat anchored just beyond
   the top and bottom edges, plus wide curved rainbow sweeps raking across them.
   Their falloff produces the concentric spectral rings — green → red → violet →
   blue → cyan → white cores — while the centre is masked to near-black so story
   copy always reads. Moving between chapters morphs the whole arrangement, which
   is what makes the field feel like one continuous fluid rather than a series
   of backgrounds.

   Falls back to the CSS arcs in Aurora when WebGL is unavailable, and renders a
   single static frame under prefers-reduced-motion.
   ═══════════════════════════════════════════════════════════════════════════ */

const VERT = `
attribute vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uSlide;

vec2 hash2(vec2 p){
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(dot(hash2(i), f),
                 dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
             mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
                 dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x), u.y);
}
/* Spectral heat ramp: black → deep green → green → red → violet → blue → cyan → ice white */
vec3 ramp(float t){
  t = clamp(t, 0.0, 1.0);
  vec3 c = vec3(0.016, 0.028, 0.018);
  c = mix(c, vec3(0.020, 0.145, 0.035), smoothstep(0.00, 0.17, t));
  c = mix(c, vec3(0.200, 0.650, 0.120), smoothstep(0.17, 0.35, t));
  c = mix(c, vec3(0.970, 0.270, 0.130), smoothstep(0.35, 0.48, t));
  c = mix(c, vec3(0.560, 0.530, 1.000), smoothstep(0.48, 0.61, t));
  c = mix(c, vec3(0.220, 0.540, 1.000), smoothstep(0.61, 0.73, t));
  c = mix(c, vec3(0.400, 0.920, 1.000), smoothstep(0.73, 0.85, t));
  c = mix(c, vec3(0.880, 0.990, 1.000), smoothstep(0.85, 0.94, t));
  c = mix(c, vec3(1.000), smoothstep(0.94, 1.00, t));
  return c;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float t = uTime * 0.05;
  float s = uSlide;

  /* gentle organic warp so pool boundaries feel liquid, not geometric */
  vec2 wp = p + 0.04 * vec2(
    noise(p * 2.2 + vec2(0.0, t * 0.6) + s * 0.37),
    noise(p * 2.2 + vec2(5.2, 1.3) - t * 0.5 + s * 0.61));

  /* Spectral pools: smooth Gaussian blobs anchored just beyond the top
     and bottom edges. Their falloff produces the concentric heat rings
     (green glow → red → violet → blue → cyan → white core). Amplitudes
     are kept below saturation so rings stay visible; only overlapping
     cores blow out to white. */
  float v = 0.0;
  for (int i = 0; i < 5; i++){
    float fi = float(i);
    float side = (fi < 2.5) ? 1.0 : -1.0;
    float ph = fi * 2.399;
    float cx = 0.30 * sin(s * 1.31 + ph) + 0.05 * sin(t * 0.37 + fi * 1.7);
    float cy = side * (0.47 + 0.14 * sin(s * 0.83 + fi * 1.71))
             + 0.03 * cos(t * 0.29 + fi * 2.3);
    float rx = 0.15 + 0.12 * (0.5 + 0.5 * sin(s * 1.73 + fi * 3.1));
    float ry = 0.10 + 0.07 * (0.5 + 0.5 * sin(s * 1.13 + fi * 2.7));
    float amp = 0.50 + 0.35 * (0.5 + 0.5 * sin(s * 0.67 + fi * 4.1));
    vec2 d = (wp - vec2(cx, cy)) / vec2(rx, ry);
    v += amp * exp(-dot(d, d));
  }

  /* Curved sweep ridges: the wide rainbow arcs that rake across an edge */
  for (int j = 0; j < 2; j++){
    float side = (j == 0) ? 1.0 : -1.0;
    float slope = 0.85 * sin(s * 0.57 + side * 2.0 + t * 0.11);
    float curve = 1.5 * sin(s * 0.79 + side * 3.0);
    float y0 = side * (0.40 + 0.09 * sin(s * 0.91 + side + t * 0.07));
    float w = 0.10 + 0.05 * (0.5 + 0.5 * sin(s * 1.41 + side * 2.6));
    float yy = wp.y - (y0 + slope * wp.x + curve * wp.x * wp.x);
    float amp = 0.42 + 0.30 * (0.5 + 0.5 * sin(s * 1.07 + side * 1.3));
    v += amp * exp(-yy * yy / (w * w));
  }
  v = clamp(v * 0.95, 0.0, 1.0);

  /* keep the centre dark, but let edge colours stay fully vivid */
  float wob = 0.05 * noise(vec2(p.x * 1.3 + s * 0.5, t * 0.3));
  float top = smoothstep(0.56 + wob, 0.80, uv.y);
  float bot = smoothstep(0.44 - wob, 0.20, uv.y);
  float m = max(top, bot);
  m = m * m * (3.0 - 2.0 * m);

  vec3 bg = vec3(0.085, 0.086, 0.092);
  vec3 col = mix(bg, ramp(v), m);
  /* faint bloom where the core is hottest */
  col += ramp(v) * m * smoothstep(0.86, 1.0, v) * 0.12;

  /* dither against banding */
  float dith = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  gl_FragColor = vec4(col + dith, 1.0);
}
`;

type Props = {
  /** chapter index — drives the morph between arrangements */
  slide: number;
  /** freeze the field (paused playback) without losing its current state */
  paused?: boolean;
  className?: string;
};

export function FlowCanvas({ slide, paused = false, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const state = useRef({ gl: null as WebGLRenderingContext | null, uniforms: {} as Record<string, WebGLUniformLocation | null> });

  const slideTarget = useRef(slide);
  const slideCurrent = useRef(slide);
  const pausedRef = useRef(paused);
  const timeRef = useRef(14);

  useEffect(() => {
    slideTarget.current = slide;
  }, [slide]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const host = canvas.parentElement;
    if (!host) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const gl =
      (canvas.getContext("webgl", {
        antialias: false,
        alpha: false,
        depth: false,
        stencil: false,
        powerPreference: "low-power",
      }) as WebGLRenderingContext | null) ??
      (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);

    /* no WebGL: leave the CSS arcs in place, just mark the host */
    if (!gl) {
      host.classList.add("no-webgl");
      return;
    }

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn("flow shader:", gl.getShaderInfoLog(sh));
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      host.classList.add("no-webgl");
      return;
    }
    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      host.classList.add("no-webgl");
      return;
    }
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      res: gl.getUniformLocation(program, "uRes"),
      time: gl.getUniformLocation(program, "uTime"),
      slide: gl.getUniformLocation(program, "uSlide"),
    };
    state.current = { gl, uniforms };
    host.classList.add("has-webgl");

    const draw = () => {
      if (canvas.width === 0) return;
      gl.uniform2f(uniforms.res, canvas.width, canvas.height);
      gl.uniform1f(uniforms.time, timeRef.current);
      gl.uniform1f(uniforms.slide, slideCurrent.current);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    /* Render below native resolution: the look is soft anyway, and it keeps
       phones cool. */
    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 2) * 0.5;
      const w = Math.max(2, Math.min(1024, Math.round(host.clientWidth * scale)));
      const h = Math.max(2, Math.min(1600, Math.round(host.clientHeight * scale)));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      draw();
    };

    let raf = 0;
    let running = false;
    let lastTs = 0;

    const frame = (ts: number) => {
      if (!running) return;
      const dt = Math.min(0.1, (ts - lastTs) / 1000 || 0.016);
      lastTs = ts;
      if (!pausedRef.current) {
        timeRef.current += dt;
        slideCurrent.current += (slideTarget.current - slideCurrent.current) * (1 - Math.exp(-dt * 2.4));
      }
      draw();
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || reduceMotion.matches || document.hidden) return;
      running = true;
      lastTs = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onLost = (e: Event) => {
      e.preventDefault();
      stop();
      host.classList.remove("has-webgl");
      host.classList.add("no-webgl");
    };

    const onVisibility = () => (document.hidden ? stop() : start());
    const onReduce = () => {
      if (reduceMotion.matches) {
        stop();
        slideCurrent.current = slideTarget.current;
        draw();
      } else start();
    };

    canvas.addEventListener("webglcontextlost", onLost);
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    reduceMotion.addEventListener?.("change", onReduce);

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(host);

    resize();
    if (reduceMotion.matches) draw();
    else start();

    return () => {
      stop();
      ro?.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      reduceMotion.removeEventListener?.("change", onReduce);
    };
  }, []);

  return <canvas ref={canvasRef} className={`flow-canvas ${className ?? ""}`} aria-hidden="true" />;
}
