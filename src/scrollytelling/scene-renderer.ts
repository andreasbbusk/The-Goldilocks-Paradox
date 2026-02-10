import type { Texture } from "three";
import { loadTextures } from "../webgl/loaders/texture.loader";
import { useGlslCanvas } from "../webgl/renderer";
import earthFragmentShader from "../webgl/shaders/earth.fragment.glsl?raw";
import planetFragmentShader from "../webgl/shaders/planet.fragment.glsl?raw";
import vertexShader from "../webgl/shaders/vertex.glsl?raw";
import { defaultUniforms } from "../webgl/settings/uniforms";
import { starsTexture } from "../webgl/textures/starsTexture";
import type { ChapterId } from "./chapters";

type UniformValue = number | number[] | Texture;
type UniformMap = Record<string, UniformValue>;

type SceneConfig = {
   fragment: string;
   uniforms: UniformMap;
};

export async function createSceneRenderer(canvas: HTMLCanvasElement) {
   const [
      uEarthColor,
      uEarthNight,
      uEarthClouds,
      uEarthSpecular,
      uEarthBump,
      uVenusColor,
      uMarsColor,
      uStars,
   ] = await loadTextures([
      { path: "2k_earth_color.jpeg" },
      { path: "2k_earth_night.jpeg" },
      { path: "2k_earth_clouds.jpeg" },
      { path: "2k_earth_specular.jpeg" },
      { path: "2k_earth_bump.jpg" },
      { path: "2k_venus.jpg" },
      { path: "2k_mars.jpg" },
      starsTexture,
   ]);

   const sceneConfigs: Record<ChapterId, SceneConfig> = {
      earth: {
         fragment: earthFragmentShader,
         uniforms: {
            uCloudsScale: -1,
            uCloudsSpeed: -1,
            uAmbientLight: 0.002,
            uEarthColor,
            uEarthNight,
            uEarthClouds,
            uEarthSpecular,
            uEarthBump,
            uStars,
         },
      },
      venus: {
         fragment: planetFragmentShader,
         uniforms: {
            uBumpStrength: 0.005,
            uAtmosphereColor: [0.9, 0.3, 0],
            uAtmosphereDensity: 0.1,
            uPlanetColor: uVenusColor,
            uStars,
         },
      },
      mars: {
         fragment: planetFragmentShader,
         uniforms: {
            uAtmosphereColor: [0.9, 0.15, 0],
            uAtmosphereDensity: 0.2,
            uPlanetColor: uMarsColor,
            uStars,
         },
      },
   };

   let activeChapterId: ChapterId | null = null;

   return {
      renderChapter(chapterId: ChapterId) {
         if (activeChapterId === chapterId) {
            return;
         }

         activeChapterId = chapterId;
         const scene = sceneConfigs[chapterId];

         useGlslCanvas({
            canvas,
            vertex: vertexShader,
            fragment: scene.fragment,
            uniforms: {
               ...defaultUniforms,
               ...scene.uniforms,
            },
         });
      },
   };
}
