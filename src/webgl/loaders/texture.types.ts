export type TextureSamplerOptions = {
   minFilter?: "nearest" | "linear" | "linearMipmapLinear";
   magFilter?: "nearest" | "linear";
   wrapS?: "clamp" | "repeat" | "mirror";
   wrapT?: "clamp" | "repeat" | "mirror";
   generateMipmaps?: boolean;
};

export type TextureData = {
   path: string;
   width?: number;
   height?: number;
   options?: TextureSamplerOptions;
};
