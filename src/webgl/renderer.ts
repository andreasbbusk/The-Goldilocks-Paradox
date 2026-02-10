import {
   BufferGeometry,
   Float32BufferAttribute,
   GLSL3,
   Mesh,
   OrthographicCamera,
   RawShaderMaterial,
   Scene,
   type Texture,
   WebGLRenderer,
} from "three";
import type { CustomUniforms } from "./settings/uniforms";

type UniformValue = number | number[] | Texture;
type UniformMap = Record<string, UniformValue>;
type DisposeFn = () => void;
type ManagedCanvas = HTMLCanvasElement & {
   __goldiloxDispose?: DisposeFn;
};

type Args = {
   vertex: string;
   fragment: string;
   uniforms: UniformMap;
   canvas?: HTMLCanvasElement;
};

type RafCallback = () => void;

type ThreeUniformMap = Record<string, { value: UniformValue }>;

function normalizeShaderSource(shaderSource: string) {
   return shaderSource
      .replace(/^[ \t]*#version\s+300\s+es[ \t]*$/gmu, "")
      .trimStart();
}

function createFullscreenTriangleGeometry() {
   const geometry = new BufferGeometry();
   geometry.setAttribute(
      "position",
      new Float32BufferAttribute(
         [
            0, 0, 0,
            1, 0, 0,
            0, 1, 0,
            0, 1, 0,
            1, 0, 0,
            1, 1, 0,
         ],
         3
      )
   );
   return geometry;
}

function toThreeUniforms(uniforms: UniformMap): ThreeUniformMap {
   return Object.fromEntries(
      Object.entries(uniforms).map(([name, value]) => [name, { value }])
   );
}

export function useGlslCanvas({
   canvas: canvasArg,
   vertex,
   fragment,
   uniforms,
}: Args) {
   const canvas = (canvasArg ?? document.querySelector("canvas")!) as ManagedCanvas;
   canvas.__goldiloxDispose?.();

   const scene = new Scene();
   const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
   camera.position.z = 1;
   const renderer = new WebGLRenderer({
      canvas,
      antialias: false,
      alpha: true,
      powerPreference: "high-performance",
   });
   renderer.setPixelRatio(1);

   const threeUniforms = toThreeUniforms(uniforms);

   const material = new RawShaderMaterial({
      vertexShader: normalizeShaderSource(vertex),
      fragmentShader: normalizeShaderSource(fragment),
      glslVersion: GLSL3,
      uniforms: threeUniforms,
   });

   const mesh = new Mesh(createFullscreenTriangleGeometry(), material);
   mesh.frustumCulled = false;
   scene.add(mesh);

   const rafCallbacks: RafCallback[] = [];
   let animationFrameId = 0;

   function syncUniforms() {
      for (const [name, value] of Object.entries(uniforms)) {
         if (threeUniforms[name]) {
            threeUniforms[name].value = value;
         } else {
            threeUniforms[name] = { value };
         }
      }
   }

   function setRendererSizeFromQuality() {
      const quality = Number(uniforms.uQuality ?? 1);
      renderer.setSize(window.innerWidth * quality, window.innerHeight * quality, false);
   }

   function raf(callback: RafCallback) {
      rafCallbacks.push(callback);
   }

   setRendererSizeFromQuality();

   function animate() {
      animationFrameId = requestAnimationFrame(animate);

      rafCallbacks.forEach((callback) => callback());

      uniforms.uTime = Number(uniforms.uTime ?? 0) + Number(uniforms.uRotationSpeed ?? 1) * 0.01;
      syncUniforms();
      renderer.render(scene, camera);
   }

   animationFrameId = requestAnimationFrame(animate);

   const resizeHandler = () => {
      uniforms.uResolution = [window.innerWidth, window.innerHeight];
      setRendererSizeFromQuality();
      syncUniforms();
   };
   window.addEventListener("resize", resizeHandler);

   const dispose = () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resizeHandler);
      window.removeEventListener("pagehide", dispose);

      mesh.geometry.dispose();
      mesh.material.dispose();
      renderer.dispose();
   };

   window.addEventListener("pagehide", dispose);
   canvas.__goldiloxDispose = dispose;

   canvas.classList.add("loaded");

   return {
      renderer,
      raf,
      uniforms: uniforms as CustomUniforms,
      canvas,
   };
}
