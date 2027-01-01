'use client';

import { animate, useReducedMotion, useSpring } from 'motion/react';
import { getImageProps, type StaticImageData } from 'next/image';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { MathUtils } from 'three';
import { useInViewport } from '@/hooks/use-in-viewport';
import { pickFromSrcSet } from '@/lib/image';
import { cssProps, numToMs } from '@/lib/style';
import { throttle } from '@/lib/utils';
import type { DeviceModel } from './device-models';
import { ModelScene } from './model-scene';
import { ScreenVideo } from './screen-video';
import styles from './model.module.css';

const springConfig = { stiffness: 40, damping: 20, mass: 1.4, restSpeed: 0.001 };

export type ModelDevice = DeviceModel & {
  screen: StaticImageData;
  /** A video that plays on the screen after the device opens */
  video?: string;
  position?: [x: number, y: number, z: number];
};

type ModelProps = {
  devices: ModelDevice[];
  /** Describe the picture for people who can't see it */
  alt: string;
  /** How wide the screenshot is on the page, like the sizes of an image */
  sizes: string;
  cameraDistance: number;
  showDelay?: number;
  /** Called when the 3D picture is ready, or when this device can't show 3D */
  onLoad: (result: 'ready' | 'failed') => void;
};

/** A 3D phone or laptop with a screenshot on it */
export function Model({
  devices,
  alt,
  sizes,
  cameraDistance,
  showDelay = 0,
  onLoad,
}: ModelProps) {
  const [loaded, setLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<ModelScene>(null);
  const videosRef = useRef<ScreenVideo[]>([]);
  const inViewport = useInViewport(containerRef, { threshold: 0.2 });
  const reduceMotion = useReducedMotion();
  const rotationX = useSpring(0, springConfig);
  const rotationY = useSpring(0, springConfig);

  const finish = useEffectEvent((result: 'ready' | 'failed') => {
    setLoaded(result === 'ready');
    onLoad(result);
  });

  const addDevices = useEffectEvent(
    async (scene: ModelScene, isActive: () => boolean) => {
      const animations: Array<{ stop: () => void }> = [];

      const loadedDevices = await Promise.all(
        devices.map(async device => {
          const { srcSet = '' } = getImageProps({
            src: device.screen,
            alt: '',
            sizes,
          }).props;
          return scene.loadDevice(device.url, await pickFromSrcSet(srcSet, sizes));
        }),
      );

      if (!isActive()) return animations;

      loadedDevices.forEach((object, index) => {
        const { animation, position = [0, 0, 0] } = devices[index];
        const delay = (index * 300 + showDelay) / 1000;
        object.position.set(...position);
        scene.devices.add(object);
        if (reduceMotion) return;

        const { video } = devices[index];
        if (video) videosRef.current.push(new ScreenVideo(scene, object, video));

        if (animation === 'spring-up') {
          object.position.y = position[1] - 1;
          animations.push(
            animate(position[1] - 1, position[1], {
              type: 'spring',
              delay,
              stiffness: 60,
              damping: 20,
              restSpeed: 0.0001,
              restDelta: 0.0001,
              onUpdate: value => {
                object.position.y = value;
                scene.render();
              },
            }),
          );
          return;
        }

        const lid = object.getObjectByName('Frame');
        if (!lid) return;
        lid.rotation.x = MathUtils.degToRad(90);
        animations.push(
          animate(lid.rotation.x, 0, {
            type: 'spring',
            delay: delay + 0.3,
            stiffness: 80,
            damping: 20,
            restSpeed: 0.0001,
            restDelta: 0.0001,
            onUpdate: value => {
              lid.rotation.x = value;
              scene.render();
            },
          }),
        );
      });

      scene.render();
      finish('ready');
      return animations;
    },
  );

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let active = true;
    let animations: Array<{ stop: () => void }> = [];
    let scene: ModelScene;

    try {
      scene = new ModelScene(canvas, cameraDistance);
    } catch {
      // This device can't show 3D
      queueMicrotask(() => finish('failed'));
      return;
    }

    sceneRef.current = scene;

    const resizeObserver = new ResizeObserver(() =>
      scene.resize(container.clientWidth, container.clientHeight),
    );
    resizeObserver.observe(container);

    addDevices(scene, () => active).then(
      result => {
        animations = result;
      },
      () => active && finish('failed'),
    );

    return () => {
      active = false;
      resizeObserver.disconnect();
      animations.forEach(animation => animation.stop());
      videosRef.current.forEach(video => video.dispose());
      videosRef.current = [];
      scene.dispose();
      sceneRef.current = null;
    };
  }, [cameraDistance]);

  // Play the videos only while the device is on screen
  useEffect(() => {
    if (!loaded || !inViewport) return;
    const videos = videosRef.current;
    const timer = window.setTimeout(
      () => videos.forEach(video => video.play()),
      showDelay + 600,
    );

    return () => {
      clearTimeout(timer);
      videos.forEach(video => video.pause());
    };
  }, [loaded, inViewport, showDelay]);

  // Turn the devices a little towards the mouse
  useEffect(() => {
    if (!inViewport || reduceMotion) return;

    const draw = () => {
      const scene = sceneRef.current;
      if (!scene) return;
      scene.devices.rotation.x = rotationX.get();
      scene.devices.rotation.y = rotationY.get();
      scene.render();
    };

    const handleMouseMove = throttle((event: MouseEvent) => {
      rotationX.set((event.clientY / window.innerHeight - 0.5) / 2);
      rotationY.set((event.clientX / window.innerWidth - 0.5) / 2);
    }, 100);

    const stopX = rotationX.on('change', draw);
    const stopY = rotationY.on('change', draw);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      stopX();
      stopY();
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [inViewport, reduceMotion, rotationX, rotationY]);

  return (
    <div
      className={styles.model}
      data-loaded={loaded}
      style={cssProps({ delay: numToMs(showDelay) })}
      ref={containerRef}
      role="img"
      aria-label={alt}
    >
      <canvas className={styles.canvas} ref={canvasRef} />
    </div>
  );
}
