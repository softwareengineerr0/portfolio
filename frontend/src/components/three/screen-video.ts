import {
  LinearMipmapLinearFilter,
  SRGBColorSpace,
  VideoTexture,
  type Object3D,
} from 'three';
import type { ModelScene } from './model-scene';

/** A silent video that plays on the screen of a 3D device */
export class ScreenVideo {
  private readonly video = document.createElement('video');
  private readonly texture: VideoTexture;
  private frame = 0;
  private lastTime = -1;
  private shown = false;

  constructor(
    private readonly scene: ModelScene,
    private readonly device: Object3D,
    url: string,
  ) {
    this.video.muted = true;
    this.video.loop = true;
    this.video.playsInline = true;
    this.video.src = url;

    this.texture = new VideoTexture(this.video);
    this.texture.colorSpace = SRGBColorSpace;
    this.texture.flipY = false;
    this.texture.generateMipmaps = true;
    this.texture.minFilter = LinearMipmapLinearFilter;
    this.texture.anisotropy = scene.maxAnisotropy;
  }

  play() {
    // If the browser doesn't allow it, the still picture stays on the screen
    this.video.play().catch(() => {});
    cancelAnimationFrame(this.frame);
    this.draw();
  }

  pause() {
    this.video.pause();
    cancelAnimationFrame(this.frame);
  }

  dispose() {
    this.pause();
    this.video.removeAttribute('src');
    this.video.load();
    this.texture.dispose();
  }

  private readonly draw = () => {
    this.frame = requestAnimationFrame(this.draw);

    const { currentTime, readyState } = this.video;
    const hasPicture = readyState >= HTMLMediaElement.HAVE_CURRENT_DATA;
    if (!hasPicture || this.video.paused || currentTime === this.lastTime) return;
    this.lastTime = currentTime;

    if (!this.shown) {
      this.shown = true;
      this.scene.setScreen(this.device, this.texture);
    }
    this.scene.renderScreens();
  };
}
