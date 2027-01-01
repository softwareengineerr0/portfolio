'use client';

import { useReducedMotion, useSpring } from 'motion/react';
import { useEffect, useRef } from 'react';
import {
  AmbientLight,
  Color,
  DirectionalLight,
  LinearSRGBColorSpace,
  Mesh,
  MeshPhongMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  UniformsUtils,
  WebGLRenderer,
} from 'three';
import { useTheme } from '@/components/layout/theme-provider';
import { Transition } from '@/components/ui/transition';
import { useInViewport } from '@/hooks/use-in-viewport';
import { media } from '@/lib/style';
import { cleanRenderer, cleanScene, removeLights } from '@/lib/three';
import { throttle } from '@/lib/utils';
import { fragmentShader, vertexShader } from './displacement-sphere-shaders';
import styles from './displacement-sphere.module.css';

/** The colours of the sphere: its smooth parts, its sides and its folds */
const colors = {
  dark: { softColor: '#6a92f5', mainColor: '#3f78ff', deepColor: '#2350ee' },
  light: { softColor: '#9dbcff', mainColor: '#4a80ff', deepColor: '#1f50e6' },
};

const springConfig = { stiffness: 30, damping: 20, mass: 2 };

type SphereScene = {
  renderer: WebGLRenderer;
  camera: PerspectiveCamera;
  scene: Scene;
  sphere: Mesh;
  time: { value: number };
  tints: Record<keyof (typeof colors)['dark'], { value: Color }>;
};

function createSphereScene(canvas: HTMLCanvasElement): SphereScene {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: false,
    alpha: true,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: true,
  });
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = LinearSRGBColorSpace;

  const camera = new PerspectiveCamera(54, 1, 0.1, 100);
  camera.position.z = 52;

  const time = { value: 0 };
  const tints = {
    softColor: { value: new Color() },
    mainColor: { value: new Color() },
    deepColor: { value: new Color() },
  };
  const material = new MeshPhongMaterial();
  material.onBeforeCompile = shader => {
    shader.uniforms = UniformsUtils.merge([shader.uniforms]);
    shader.uniforms.time = time;
    Object.assign(shader.uniforms, tints);
    shader.vertexShader = vertexShader;
    shader.fragmentShader = fragmentShader;
  };

  const sphere = new Mesh(new SphereGeometry(32, 128, 128), material);
  const scene = new Scene();
  scene.add(sphere);

  return { renderer, camera, scene, sphere, time, tints };
}

/** The moving 3D ball behind the name on the home page */
export function DisplacementSphere() {
  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<SphereScene>(null);
  const reduceMotion = useReducedMotion();
  const inViewport = useInViewport(canvasRef, { threshold: 0.25 });
  const rotationX = useSpring(0, springConfig);
  const rotationY = useSpring(0, springConfig);

  // Build the scene once, and keep it the right size
  useEffect(() => {
    if (!canvasRef.current) return;
    let current: SphereScene;

    try {
      current = createSphereScene(canvasRef.current);
    } catch {
      // This device can't show 3D. The page works fine without the sphere.
      return;
    }

    sceneRef.current = current;
    const { renderer, camera, scene, sphere } = current;

    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight * 1.3;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      // On small screens it keeps its place on the right, but takes less of the width
      const isPhone = width <= media.mobile;
      const isSmall = width <= media.tablet;
      renderer.setPixelRatio(isPhone ? Math.min(window.devicePixelRatio, 1.5) : 1);
      sphere.scale.setScalar(isPhone ? 0.52 : isSmall ? 0.66 : 1);

      // The view is about 53 units high. This is the right edge of the screen.
      const edge = 26.5 * camera.aspect;
      if (isPhone) sphere.position.set(edge + 10, 11, 0);
      else if (isSmall) sphere.position.set(edge + 10, 13, 0);
      else sphere.position.set(22, 16, 0);

      renderer.render(scene, camera);
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
      cleanScene(scene);
      cleanRenderer(renderer);
      sceneRef.current = null;
    };
  }, []);

  // Lights are softer in dark mode and brighter in light mode
  useEffect(() => {
    const current = sceneRef.current;
    if (!current) return;

    const isLight = theme === 'light';
    const sun = new DirectionalLight(0xffffff, isLight ? 1.8 : 2.4);
    const ambient = new AmbientLight(0xffffff, isLight ? 2.7 : 0.75);
    // Small screens show only the left side of the sphere, so the light comes from there
    sun.position.set(window.innerWidth <= media.tablet ? -60 : 100, 100, 200);

    for (const [name, color] of Object.entries(colors[theme])) {
      const tint = current.tints[name as keyof typeof current.tints];
      tint.value.setStyle(color, LinearSRGBColorSpace);
    }

    current.scene.add(sun, ambient);
    current.renderer.render(current.scene, current.camera);

    return () => removeLights([sun, ambient]);
  }, [theme]);

  // Turn the sphere a little towards the mouse
  useEffect(() => {
    if (reduceMotion || !inViewport) return;

    const handleMouseMove = throttle((event: MouseEvent) => {
      rotationX.set(event.clientY / window.innerHeight / 2);
      rotationY.set(event.clientX / window.innerWidth / 2);
    }, 100);

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [inViewport, reduceMotion, rotationX, rotationY]);

  // Draw it again and again, but only while it is on screen
  useEffect(() => {
    if (reduceMotion || !inViewport) return;
    let frame = 0;
    let lastTime = 0;

    const animate = (now: number) => {
      frame = requestAnimationFrame(animate);
      const current = sceneRef.current;
      if (!current) return;

      const { renderer, scene, camera, sphere, time } = current;
      // The same speed on every screen, and no jump after a pause
      const passed = lastTime ? Math.min(now - lastTime, 50) : 0;
      lastTime = now;
      time.value += 0.00005 * passed;
      sphere.rotation.x = rotationX.get();
      sphere.rotation.y = rotationY.get();
      sphere.rotation.z += 0.00006 * passed;
      renderer.render(scene, camera);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [inViewport, reduceMotion, rotationX, rotationY]);

  return (
    <Transition in timeout={3000}>
      {({ visible }) => (
        <canvas
          aria-hidden
          className={styles.canvas}
          data-visible={visible}
          ref={canvasRef}
        />
      )}
    </Transition>
  );
}
