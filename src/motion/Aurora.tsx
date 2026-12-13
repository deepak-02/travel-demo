import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from './runtime';

// Flowing multi-curtain aurora borealis light field composited over the night cabin sky.
const fragment = `
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uPointer;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float curtain(vec2 p, float offset, float freq, float speed) {
    float t = uTime * speed;
    float sway = sin(p.y * freq + t + offset) * 0.14 + (noise(vec2(p.x * 2.5 + t * 0.2, p.y * 1.8 + offset)) - 0.5) * 0.12;
    float x = p.x + sway;
    float center = 0.62 + 0.16 * sin(p.y * 2.7 - t * 0.8 + offset);
    float dist = abs(x - center);
    float rays = 0.58 + 0.42 * sin(x * 110.0 + sin(p.y * 7.5 + t * 0.4) * 5.0 + t * 1.4);
    float band = exp(-dist * 14.5) * rays;
    // Vertical drapery fade: sharpest along lower rim, softly dissolving upward into night sky
    float vertical = smoothstep(0.28, 0.56, p.y) * (1.0 - smoothstep(0.76, 1.02, p.y) * 0.45);
    return band * vertical;
  }

  void main() {
    vec2 p = vUv + uPointer * 0.014;
    float c1 = curtain(p, 0.0, 4.4, 0.16) * 0.40;
    float c2 = curtain(p, 2.1, 5.2, 0.12) * 0.24;
    float c3 = curtain(p * vec2(1.04, 0.94), 4.0, 3.6, 0.10) * 0.16;

    float horizonMask = smoothstep(0.10, 0.48, p.x) * (1.0 - smoothstep(0.95, 1.04, p.x));
    float alpha = clamp((c1 + c2 + c3) * horizonMask, 0.0, 0.72);

    vec3 emerald = vec3(0.08, 0.86, 0.54);
    vec3 mint = vec3(0.28, 1.0, 0.72);
    vec3 violet = vec3(0.32, 0.42, 0.88);

    vec3 col = mix(emerald, mint, smoothstep(0.40, 0.78, p.y));
    col = mix(col, violet, smoothstep(0.74, 0.98, p.y) * 0.38);

    gl_FragColor = vec4(col, alpha);
  }
`;

export default function Aurora() {
  const host = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || !host.current) return;
    const element = host.current;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
    } catch {
      return;
    }
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
    camera.position.z = 1;
    const geometry = new THREE.PlaneGeometry(2, 2);
    const uniforms = { uTime: { value: 0 }, uPointer: { value: new THREE.Vector2() } };
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      uniforms,
      vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position,1.0);}',
      fragmentShader: fragment,
    });
    scene.add(new THREE.Mesh(geometry, material));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    element.appendChild(renderer.domElement);

    const size = () => renderer.setSize(element.clientWidth, element.clientHeight, false);
    const resize = new ResizeObserver(size);
    resize.observe(element);
    size();

    const target = new THREE.Vector2();
    const move = (e: PointerEvent) =>
      target.set(e.clientX / Math.max(window.innerWidth, 1) - 0.5, 0.5 - e.clientY / Math.max(window.innerHeight, 1));
    window.addEventListener('pointermove', move, { passive: true });

    let visible = true;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(element);

    let frame = 0;
    let last = 0;
    const animate = (time: number) => {
      frame = requestAnimationFrame(animate);
      if (!visible || document.hidden) {
        last = time;
        return;
      }
      uniforms.uTime.value += last ? Math.min((time - last) / 1000, 0.05) : 0;
      last = time;
      uniforms.uPointer.value.lerp(target, 0.04);
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      window.removeEventListener('pointermove', move);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [reduced]);

  return <div className="aurora-field" ref={host} aria-hidden="true" />;
}
