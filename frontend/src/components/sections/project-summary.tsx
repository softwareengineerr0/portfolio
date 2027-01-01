'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useTheme } from '@/components/layout/theme-provider';
import { deviceModels } from '@/components/three/device-models';
import type { ModelDevice } from '@/components/three/model';
import { Button } from '@/components/ui/button';
import { Divider } from '@/components/ui/divider';
import { Heading } from '@/components/ui/heading';
import { Image } from '@/components/ui/image';
import { Loader } from '@/components/ui/loader';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/text';
import { Transition } from '@/components/ui/transition';
import type { Project } from '@/content/projects';
import { useWindowSize } from '@/hooks/use-window-size';
import { cssProps, media } from '@/lib/style';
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
                device={project.device}
                title={project.title}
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
      <div className={styles.button} data-visible={visible}>
        <Button
          iconHoverShift
          href={`/projects/${project.slug}`}
          iconEnd="arrow-right"
          aria-label={`View project: ${project.title}`}
        >
          View project
        </Button>
      </div>
    </div>
  );
}

type PreviewProps = { device: Project['device']; title: string; visible: boolean };

function getModelDevices(device: Project['device']): ModelDevice[] {
  if (device.type === 'laptop') {
    return [{ ...deviceModels.laptop, screen: device.screens[0] }];
  }
  return [
    { ...deviceModels.phone, screen: device.screens[0], position: [-0.6, 1.1, 0] },
    { ...deviceModels.phone, screen: device.screens[1], position: [0.6, -0.5, 0.3] },
  ];
}

function Preview({ device, title, visible }: PreviewProps) {
  const [modelStatus, setModelStatus] = useState<'loading' | 'ready' | 'failed'>(
    'loading',
  );
  // Keep the 3D picture on the page after it was shown once
  const [wasVisible, setWasVisible] = useState(false);
  if (visible && !wasVisible) setWasVisible(true);

  const { theme } = useTheme();
  const isLaptop = device.type === 'laptop';
  const alt = `Screenshot of ${title}`;

  return (
    <div className={styles.preview}>
      <svg
        aria-hidden
        className={styles.svg}
        data-device={device.type}
        data-visible={visible && modelStatus === 'ready'}
        style={cssProps({ opacity: theme === 'light' ? 0.7 : 1 })}
        viewBox="0 0 751 136"
      >
        <use href="/icons/katakana.svg#katakana-project" />
      </svg>
      {modelStatus === 'failed' ? (
        <Image src={device.screens[0]} alt={alt} sizes="(max-width: 1040px) 80vw, 40vw" />
      ) : (
        <div className={styles.model} data-device={device.type}>
          {modelStatus === 'loading' && (
            <Loader center className={styles.loader} data-visible={visible} />
          )}
          {wasVisible && (
            <Model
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
        </div>
      )}
    </div>
  );
}
