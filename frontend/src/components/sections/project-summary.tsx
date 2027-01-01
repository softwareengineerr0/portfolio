'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { deviceModels } from '@/components/three/device-models';
import type { ModelDevice } from '@/components/three/model';
import { Button } from '@/components/ui/button';
import { Divider } from '@/components/ui/divider';
import { Heading } from '@/components/ui/heading';
import { Loader } from '@/components/ui/loader';
import { ScreenRecording } from '@/components/ui/screen-recording';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/text';
import { Transition } from '@/components/ui/transition';
import type { Project } from '@/content/projects';
import { useWindowSize } from '@/hooks/use-window-size';
import { media } from '@/lib/style';
import styles from './project-summary.module.css';

const Model = dynamic(
  () => import('@/components/three/model').then(module => module.Model),
  { ssr: false },
);

type ProjectSummaryProps = {
  id: string;
  number: number;
  project: Project;
  visible: boolean;
  /** Put the device on the left and the text on the right */
  alternate?: boolean;
};

export function ProjectSummary({
  id,
  number,
  project,
  visible: sectionVisible,
  alternate,
}: ProjectSummaryProps) {
  const [focused, setFocused] = useState(false);
  const { width } = useWindowSize();
  const titleId = `${id}-title`;
  const deviceFirst = alternate || width <= media.tablet;

  return (
    <Section
      className={styles.summary}
      data-alternate={alternate}
      data-first={number === 1}
      onFocus={() => setFocused(true)}
      as="section"
      aria-labelledby={titleId}
      id={id}
      tabIndex={-1}
    >
      <div className={styles.content}>
        <Transition in={sectionVisible || focused}>
          {({ visible }) => {
            const details = (
              <Details
                key="details"
                number={number}
                project={project}
                titleId={titleId}
                visible={visible}
              />
            );
            const preview = (
              <Preview
                key="preview"
                number={number}
                project={project}
                visible={visible}
              />
            );
            return deviceFirst ? [preview, details] : [details, preview];
          }}
        </Transition>
      </div>
    </Section>
  );
}

type DetailsProps = {
  number: number;
  project: Project;
  titleId: string;
  visible: boolean;
};

function Details({ number, project, titleId, visible }: DetailsProps) {
  return (
    <div className={styles.details}>
      <div aria-hidden className={styles.index}>
        <Divider
          notchWidth="64px"
          notchHeight="8px"
          collapsed={!visible}
          collapseDelay={1000}
        />
        <span className={styles.indexNumber} data-visible={visible}>
          {String(number).padStart(2, '0')}
        </span>
      </div>
      <Heading
        level={3}
        as="h2"
        className={styles.title}
        data-visible={visible}
        id={titleId}
      >
        {project.title}
      </Heading>
      <Text className={styles.description} data-visible={visible} as="p">
        {project.description}
      </Text>
      <div className={styles.buttons} data-visible={visible}>
        <Button
          iconHoverShift
          href={`/projects/${project.slug}`}
          iconEnd="arrow-right"
          aria-label={`View project: ${project.title}`}
        >
          View project
        </Button>
        {project.link && (
          <Button
            secondary
            iconHoverShift
            href={project.link.href}
            icon="chevron-right"
            aria-label={`${project.link.label}: ${project.title} (opens a new tab)`}
          >
            {project.link.label}
          </Button>
        )}
      </div>
    </div>
  );
}

type PreviewProps = { number: number; project: Project; visible: boolean };

function getModelDevices(device: Project['device']): ModelDevice[] {
  if (device.type === 'laptop') {
    const [{ image, video }] = device.screens;
    return [{ ...deviceModels.laptop, screen: image, video }];
  }
  const [back, front] = device.screens;
  return [
    {
      ...deviceModels.phone,
      screen: back.image,
      video: back.video,
      position: [-0.6, 1.1, 0],
    },
    {
      ...deviceModels.phone,
      screen: front.image,
      video: front.video,
      position: [0.6, -0.5, 0.3],
    },
  ];
}

function Preview({ number, project, visible }: PreviewProps) {
  const { device, link, slug, title } = project;
  const [modelStatus, setModelStatus] = useState<'loading' | 'ready' | 'failed'>(
    'loading',
  );
  // Keep the 3D picture on the page after it was shown once
  const [prepared, setPrepared] = useState(false);
  const [wasVisible, setWasVisible] = useState(false);
  if (visible && !wasVisible) setWasVisible(true);

  const isLaptop = device.type === 'laptop';
  const { alt } = device;

  // Get the 3D devices ready one by one while the visitor looks at the first screen,
  // so scrolling stays smooth later
  useEffect(() => {
    const timer = window.setTimeout(() => setPrepared(true), 2000 + number * 700);
    return () => clearTimeout(timer);
  }, [number]);

  return (
    <div className={styles.preview}>
      {modelStatus === 'failed' ? (
        <ScreenRecording
          className={styles.video}
          data-device={device.type}
          {...device.screens[0]}
          alt={alt}
          sizes={isLaptop ? '(max-width: 1040px) 80vw, 40vw' : '260px'}
        />
      ) : (
        <div className={styles.model} data-device={device.type}>
          {modelStatus === 'loading' && (
            <Loader center className={styles.loader} data-visible={visible} />
          )}
          {(prepared || wasVisible) && (
            <Model
              show={visible}
              alt={alt}
              devices={getModelDevices(device)}
              cameraDistance={isLaptop ? 8 : 11.5}
              showDelay={isLaptop ? 700 : 300}
              sizes={
                isLaptop
                  ? '(max-width: 1040px) 80vw, 40vw'
                  : '(max-width: 1040px) 30vw, 20vw'
              }
              onLoad={setModelStatus}
            />
          )}
          {modelStatus === 'ready' && (
            <Link
              className={styles.modelLink}
              href={link?.href ?? `/projects/${slug}`}
              aria-label={
                link ? `${title}: open the live website` : `${title}: see the project`
              }
              {...(link && { target: '_blank', rel: 'noopener noreferrer' })}
            />
          )}
        </div>
      )}
    </div>
  );
}
