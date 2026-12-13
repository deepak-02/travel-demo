import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from './runtime';

export default function ParticleTitle({ word }: { word: string; }) {
  const host = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || !host.current) return;
    const element = host.current;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); }
    catch { return; }
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 10);
    camera.position.z = 2;
    const geometry = new THREE.BufferGeometry();
    const material = new THREE.PointsMaterial({ color: 0xf2f6fa, size: 1.8, sizeAttenuation: false, transparent: true, opacity: 0.92 });
    scene.add(new THREE.Points(geometry, material));
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    element.appendChild(renderer.domElement);
    let origins = new Float32Array(0);
    let positions = new Float32Array(0);
    const pointer = new THREE.Vector2(1e5, 1e5);
    const resize = () => {
      const w = Math.max(element.clientWidth, 1), h = Math.max(element.clientHeight, 1);
      renderer.setSize(w, h, false);
      camera.left = -w / 2; camera.right = w / 2; camera.top = h / 2; camera.bottom = -h / 2;
      camera.updateProjectionMatrix();
      const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d'); if (!ctx) return;
      ctx.font = `700 ${Math.min(w / Math.max(word.length * .68, 1), h * .74)}px 'Space Grotesk', Arial, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(word, w / 2, h / 2);
      const pixels = ctx.getImageData(0, 0, w, h).data;
      const step = w < 650 ? 4 : 5;
      const points: number[] = [];
      for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
        if (pixels[(y * w + x) * 4 + 3] > 150) points.push(x - w / 2, h / 2 - y, 0);
      }
      origins = new Float32Array(points); positions = origins.slice();
      for (let i = 0; i < positions.length; i += 3) { positions[i] += (Math.random() - .5) * 60; positions[i + 1] += (Math.random() - .5) * 60; }
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.computeBoundingSphere();
    };
    let disposed = false;
    document.fonts?.ready.then(() => { if (!disposed) resize(); });
    const observer = new ResizeObserver(resize); observer.observe(element); resize();
    const move = (e: PointerEvent) => { const b = element.getBoundingClientRect(); pointer.set(e.clientX - b.left - b.width / 2, b.height / 2 - (e.clientY - b.top)); };
    const leave = () => pointer.set(1e5, 1e5);
    element.addEventListener('pointermove', move); element.addEventListener('pointerleave', leave);
    let visible = false;
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }); intersection.observe(element);
    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;
      for (let i = 0; i < positions.length; i += 3) {
        const dx = origins[i] - pointer.x, dy = origins[i + 1] - pointer.y;
        const d = Math.hypot(dx, dy);
        const force = Math.max(0, 1 - d / 105) * 55;
        const x = origins[i] + (d > .1 ? dx / d * force : 0);
        const y = origins[i + 1] + (d > .1 ? dy / d * force : 0);
        positions[i] += (x - positions[i]) * .075; positions[i + 1] += (y - positions[i + 1]) * .075;
      }
      const position = geometry.getAttribute('position'); if (position) position.needsUpdate = true;
      renderer.render(scene, camera);
      element.classList.add('particles-ready');
    };
    frame = requestAnimationFrame(animate);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame); observer.disconnect(); intersection.disconnect();
      element.removeEventListener('pointermove', move); element.removeEventListener('pointerleave', leave);
      element.classList.remove('particles-ready'); geometry.dispose(); material.dispose(); renderer.dispose(); renderer.domElement.remove();
    };
  }, [word, reduced]);

  return <div className="particle-title" ref={host}><span>{word}</span></div>;
}
