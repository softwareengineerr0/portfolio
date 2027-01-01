import { LinearFilter, VideoTexture, type Object3D } from 'three';
import { isScrolling } from '@/lib/scrolling';
import type { ModelScene } from './model-scene';

/** A silent video that plays on the screen of a 3D device */
export class ScreenVideo {
  static readonly isSupported = 'requestVideoFrameCallback' in HTMLVideoElement.prototype;

  private readonly video = document.createElement('video');
  private readonly texture: VideoTexture;
  private request = 0;
  private shown = false;

  constructor(
    private readonly scene: ModelScene,
    private readonly device: Object3D,
    url: string,
  ) {
    this.video.muted = true;
    this.video.loop = true;
    this.video.playsInline = true;
    // Nothing is downloaded before the first play
    this.video.preload = 'none';
    this.video.src = url;

    this.texture = new VideoTexture(this.video);
    this.texture.flipY = false;
    this.texture.minFilter = LinearFilter;
  }

  play() {
    // If the browser doesn't allow it, the still picture stays on the screen
    this.video.play().catch(() => {});
    this.video.cancelVideoFrameCallback(this.request);
    this.waitForFrame();
  }

  pause() {
    this.video.pause();
    this.video.cancelVideoFrameCallback(this.request);
  }

  dispose() {
    this.pause();
    this.video.removeAttribute('src');
    this.video.load();
    this.texture.dispose();
  }

  /** Draw only when the video has a new picture, about 30 times in a second */
  private waitForFrame() {
    this.request = this.video.requestVideoFrameCallback(() => {
      this.waitForFrame();
      if (isScrolling()) return;
      if (!this.shown) {
        this.shown = true;
        this.scene.setScreen(this.device, this.texture);
      }
      this.scene.requestRender({ moved: false });
    });
  }
}
