import {
   ClampToEdgeWrapping,
   DataTexture,
   LinearFilter,
   LinearMipmapLinearFilter,
   MirroredRepeatWrapping,
   NearestFilter,
   RGBAFormat,
   RepeatWrapping,
   TextureLoader,
   type Texture,
   UnsignedByteType,
} from "three";
import type { TextureData, TextureSamplerOptions } from "./texture.types";

const textureLoader = new TextureLoader();

const filterMap = {
   nearest: NearestFilter,
   linear: LinearFilter,
   linearMipmapLinear: LinearMipmapLinearFilter,
} as const;

const wrappingMap = {
   clamp: ClampToEdgeWrapping,
   repeat: RepeatWrapping,
   mirror: MirroredRepeatWrapping,
} as const;

function applySamplerOptions(
   texture: Texture,
   samplerOptions?: TextureSamplerOptions
) {
   texture.minFilter = filterMap[samplerOptions?.minFilter ?? "linear"];
   texture.magFilter = filterMap[samplerOptions?.magFilter ?? "linear"];
   texture.wrapS = wrappingMap[samplerOptions?.wrapS ?? "repeat"];
   texture.wrapT = wrappingMap[samplerOptions?.wrapT ?? "repeat"];
   texture.generateMipmaps = samplerOptions?.generateMipmaps ?? false;
   texture.needsUpdate = true;
}

function createFallbackTexture() {
   const data = new Uint8Array([0, 0, 0, 255]);
   const texture = new DataTexture(data, 1, 1, RGBAFormat, UnsignedByteType);
   texture.needsUpdate = true;
   applySamplerOptions(texture, {
      minFilter: "linear",
      magFilter: "linear",
      wrapS: "clamp",
      wrapT: "clamp",
      generateMipmaps: false,
   });
   return texture;
}

export async function loadTexture(
   url: string,
   samplerOptions?: TextureSamplerOptions
) {
   try {
      const texture = await textureLoader.loadAsync(url);
      applySamplerOptions(texture, samplerOptions);
      return texture;
   } catch (error) {
      console.warn(`Failed to load texture: ${url}`, error);
      return createFallbackTexture();
   }
}

export async function loadTextures(texturesData: TextureData[]) {
   const basePath = import.meta.env.BASE_URL;
   const textures: Texture[] = [];
   for (const { path, options } of texturesData) {
      textures.push(await loadTexture(`${basePath}${path}`, options));
   }
   return textures;
}
