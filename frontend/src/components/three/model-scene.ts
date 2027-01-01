import {
  AmbientLight,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshDepthMaterial,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  Texture,
  WebGLRenderTarget,
  WebGLRenderer,
  type MeshStandardMaterial,
  type Object3D,
} from 'three';
import { HorizontalBlurShader } from 'three/addons/shaders/HorizontalBlurShader.js';
import { VerticalBlurShader } from 'three/addons/shaders/VerticalBlurShader.js';
import {
  cleanRenderer,
  cleanScene,
  modelLoader,
  removeLights,
  textureLoader,
} from '@/lib/three';

const shadowSize = 8;
const deviceColor = 0x1f2025;

/**
 * A screen shows its picture exactly as it is, without the lights of the scene.
 * It works the same for a photo and a video, so changing between them is instant.
 */
const createScreenMaterial = (texture: Texture) =>
  new ShaderMaterial({
    uniforms: { map: { value: texture } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D map;
      varying vec2 vUv;
      void main() {
        gl_FragColor = vec4(texture2D(map, vUv).rgb, 1.0);
      }
    `,
  });

/** One 3D picture: the devices, the lights and a soft shadow behind them */
export class ModelScene {
  readonly devices = new Group();

  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(36, 1, 0.1, 100);
  private readonly lights = [
    new AmbientLight(0xffffff, 1.2),
    new DirectionalLight(0xffffff, 1.1),
    new DirectionalLight(0xffffff, 0.8),
  ];

  // The shadow is a blurred picture of the devices, seen from behind
  private readonly shadowTarget = new WebGLRenderTarget(256, 256);
  private readonly blurTarget = new WebGLRenderTarget(256, 256);
  private readonly shadowCamera = new OrthographicCamera(
    -shadowSize / 2,
    shadowSize / 2,
    shadowSize / 2,
    -shadowSize / 2,
    0,
    1.5,
  );
  private readonly depthMaterial = new MeshDepthMaterial();
  private readonly horizontalBlur = new ShaderMaterial(HorizontalBlurShader);
  private readonly verticalBlur = new ShaderMaterial(VerticalBlurShader);
  private readonly blurPlane: Mesh;
  private frame = 0;
  private shadowIsOld = false;

  constructor(canvas: HTMLCanvasElement, cameraDistance: number) {
    this.renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      // Sharp displays don't need the extra smoothing
      antialias: window.devicePixelRatio < 1.5,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.camera.position.z = cameraDistance;

    this.lights[1].position.set(0.5, 0, 0.866);
    this.lights[2].position.set(-6, 2, 2);
    this.scene.add(this.devices, ...this.lights);

    const shadow = new Group();
    shadow.position.z = -0.8;
    shadow.rotateX(Math.PI / 2);
    this.scene.add(shadow);

    const geometry = new PlaneGeometry(shadowSize, shadowSize).rotateX(Math.PI / 2);
    const shadowPlane = new Mesh(
      geometry,
      new MeshBasicMaterial({
        map: this.shadowTarget.texture,
        opacity: 0.8,
        transparent: true,
      }),
    );
    shadowPlane.scale.y = -1;

    this.blurPlane = new Mesh(geometry);
    this.blurPlane.visible = false;
    this.shadowCamera.rotation.x = Math.PI / 2;
    shadow.add(shadowPlane, this.blurPlane, this.shadowCamera);

    // Draw depth as black that fades out, instead of white to black
    this.depthMaterial.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace(
        'gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );',
        'gl_FragColor = vec4( vec3( 0.0 ), ( 1.0 - fragCoordZ ) * 3.0 );',
      );
    };
    this.depthMaterial.depthTest = false;
    this.depthMaterial.depthWrite = false;
    this.horizontalBlur.depthTest = false;
    this.verticalBlur.depthTest = false;
  }

  resize(width: number, height: number) {
    if (!width || !height) return;
    this.renderer.setSize(width, height);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.render();
  }

  /** Draw the devices and their shadow now */
  render() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.shadowIsOld = false;
    this.drawShadow();
    this.drawDevices();
  }

  /**
   * Draw before the next frame. The animation, the mouse and the videos all use this,
   * so the picture is never drawn twice in one frame.
   */
  requestRender({ moved }: { moved: boolean }) {
    this.shadowIsOld ||= moved;
    this.frame ||= requestAnimationFrame(() => {
      this.frame = 0;
      if (this.shadowIsOld) this.drawShadow();
      this.shadowIsOld = false;
      this.drawDevices();
    });
  }

  /** Prepare the graphics card in the background, so the first picture doesn't stutter */
  async prepare() {
    await this.renderer.compileAsync(this.scene, this.camera);
  }

  private drawShadow() {
    this.scene.overrideMaterial = this.depthMaterial;
    this.renderer.setRenderTarget(this.shadowTarget);
    this.renderer.render(this.scene, this.shadowCamera);
    this.scene.overrideMaterial = null;

    // The second, smaller blur makes the shadow smoother
    this.blurShadow(5);
    this.blurShadow(2);
  }

  private drawDevices() {
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.scene, this.camera);
  }

  /** Replace the picture on the screen of a device */
  setScreen(device: Object3D, texture: Texture) {
    const screen = device.getObjectByName('Screen');
    if (!(screen instanceof Mesh)) return;
    const { map } = (screen.material as ShaderMaterial).uniforms;
    (map.value as Texture | null)?.dispose();
    map.value = texture;
  }

  /** Load a device and put a screenshot on its screen */
  async loadDevice(url: string, screenshotUrl: string) {
    const [gltf, texture] = await Promise.all([
      modelLoader.loadAsync(url),
      textureLoader.loadAsync(screenshotUrl),
    ]);

    texture.flipY = false;
    texture.generateMipmaps = false;
    this.renderer.initTexture(texture);

    gltf.scene.traverse((node: Object3D) => {
      if (!(node instanceof Mesh)) return;
      if (node.name === 'Screen') {
        (node.material as MeshStandardMaterial).dispose();
        node.material = createScreenMaterial(texture);
      } else {
        (node.material as MeshStandardMaterial).color = new Color(deviceColor);
      }
    });

    return gltf.scene;
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.devices.children.forEach(device => this.setScreen(device, new Texture()));
    this.shadowTarget.dispose();
    this.blurTarget.dispose();
    this.depthMaterial.dispose();
    this.horizontalBlur.dispose();
    this.verticalBlur.dispose();
    removeLights(this.lights);
    cleanScene(this.scene);
    cleanRenderer(this.renderer);
  }

  private blurShadow(amount: number) {
    this.blurPlane.visible = true;

    this.blurPlane.material = this.horizontalBlur;
    this.horizontalBlur.uniforms.tDiffuse.value = this.shadowTarget.texture;
    this.horizontalBlur.uniforms.h.value = amount / 256;
    this.renderer.setRenderTarget(this.blurTarget);
    this.renderer.render(this.blurPlane, this.shadowCamera);

    this.blurPlane.material = this.verticalBlur;
    this.verticalBlur.uniforms.tDiffuse.value = this.blurTarget.texture;
    this.verticalBlur.uniforms.v.value = amount / 256;
    this.renderer.setRenderTarget(this.shadowTarget);
    this.renderer.render(this.blurPlane, this.shadowCamera);

    this.blurPlane.visible = false;
  }
}
