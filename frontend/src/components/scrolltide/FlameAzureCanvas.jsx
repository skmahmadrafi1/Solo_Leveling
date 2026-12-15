import React, { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../motion/motionConfig';

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;
varying vec2 v_uv;
uniform float u_time;
uniform float u_intensity;
uniform vec2 u_res;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.04;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_res.x / max(1.0, u_res.y);
  vec2 p = vec2(uv.x * aspect, uv.y) * 2.1;

  float t = u_time * 0.14;
  float q = fbm(p + vec2(t * 0.6, -t * 0.4));
  float r = fbm(p + vec2(q * 1.6 - t * 0.35, t * 0.55));
  float flow = fbm(p + r * 1.8);

  // Dual-tone Flame Amber (left/bottom) & Electric Azure (right/top) over deep obsidian
  vec3 obsidian = vec3(0.025, 0.032, 0.048);
  vec3 flame = vec3(0.78, 0.34, 0.08);
  vec3 azure = vec3(0.07, 0.42, 0.72);

  float leftMask = smoothstep(0.75, 0.0, uv.x) * smoothstep(0.15, 0.95, flow);
  float rightMask = smoothstep(0.25, 1.0, uv.x) * smoothstep(0.15, 0.95, r);

  vec3 col = obsidian;
  col += flame * leftMask * 0.42 * u_intensity;
  col += azure * rightMask * 0.46 * u_intensity;

  // Fine subtle film grain
  float grain = (hash(uv * u_res + fract(u_time) * 100.0) - 0.5) * 0.028;
  col += grain;

  gl_FragColor = vec4(col, 1.0);
}
`;

/**
 * FlameAzureCanvas — Scrolltide (#sh-flame-azure) shared GPU background shader.
 * Mounted once in AppShell, adapts intensity per route, pauses when tab is hidden,
 * and falls back cleanly if WebGL or reduced motion is active.
 */
const FlameAzureCanvas = ({ intensity = 0.75 }) => {
  const canvasRef = useRef(null);
  const [fallback, setFallback] = useState(false);
  const intensityRef = useRef(intensity);
  intensityRef.current = intensity;

  const reduced = prefersReducedMotion();

  useEffect(() => {
    if (reduced) {
      setFallback(true);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) {
      setFallback(true);
      return;
    }

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      setFallback(true);
      return;
    }

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setFallback(true);
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uIntensity = gl.getUniformLocation(prog, 'u_intensity');
    const uRes = gl.getUniformLocation(prog, 'u_res');

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr * 0.65));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr * 0.65));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId;
    const start = performance.now();
    const render = () => {
      if (!document.hidden) {
        const elapsed = (performance.now() - start) * 0.001;
        gl.uniform1f(uTime, elapsed);
        gl.uniform1f(uIntensity, intensityRef.current);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [reduced]);

  if (fallback || reduced) {
    return (
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          background:
            'radial-gradient(circle at 15% 35%, rgba(180, 83, 9, 0.16) 0%, transparent 48%), radial-gradient(circle at 85% 45%, rgba(14, 116, 184, 0.2) 0%, transparent 52%), #06080c'
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        pointerEvents: 'none'
      }}
    />
  );
};

export default FlameAzureCanvas;
