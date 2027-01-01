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
  WebGLRenderTarget,
  WebGLRenderer,
  type MeshStandardMaterial,
  type Object3D,
  type Texture,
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
  private readonly shadowTarget = new WebGLRenderTarget(512, 512);
  private readonly blurTarget = new WebGLRenderTarget(512, 512);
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

  constructor(canvas: HTMLCanvasElement, cameraDistance: number) {
    this.renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: true,
    });
    this.renderer.setPixelRatio(2);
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

  render() {
    this.scene.overrideMaterial = this.depthMaterial;
    this.renderer.setRenderTarget(this.shadowTarget);
    this.renderer.render(this.scene, this.shadowCamera);
    this.scene.overrideMaterial = null;

    // The second, smaller blur makes the shadow smoother
    this.blurShadow(5);
    this.blurShadow(2);

    this.renderScreens();
  }

  /** Draw again without a new shadow. Enough when only a video on a screen changed. */
  renderScreens() {
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.scene, this.camera);
  }

  get maxAnisotropy() {
    return this.renderer.capabilities.getMaxAnisotropy();
  }

  /** Replace the picture on the screen of a device */
  setScreen(device: Object3D, texture: Texture) {
    const screen = device.getObjectByName('Screen');
    if (!(screen instanceof Mesh)) return;
    const material = screen.material as MeshBasicMaterial;
    material.map?.dispose();
    material.map = texture;
    // A video needs its own colour conversion, so the material is built again
    material.needsUpdate = true;
  }

  /** Load a device and put a screenshot on its screen */
  async loadDevice(url: string, screenshotUrl: string) {
    const [gltf, texture] = await Promise.all([
      modelLoader.loadAsync(url),
      textureLoader.loadAsync(screenshotUrl),
    ]);

    texture.colorSpace = SRGBColorSpace;
    texture.flipY = false;
    texture.anisotropy = this.maxAnisotropy;
    texture.generateMipmaps = false;
    this.renderer.initTexture(texture);

    gltf.scene.traverse((node: Object3D) => {
      if (!(node instanceof Mesh)) return;
      if (node.name === 'Screen') {
        // A screen makes its own light, so the lamps of the scene don't change its colours
        (node.material as MeshStandardMaterial).dispose();
        node.material = new MeshBasicMaterial({ map: texture });
      } else {
        (node.material as MeshStandardMaterial).color = new Color(deviceColor);
      }
    });

    return gltf.scene;
  }

  dispose() {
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
