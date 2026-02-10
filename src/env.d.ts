/// <reference types="astro/client" />

declare module "*.glsl" {
   const shaderSource: string;
   export default shaderSource;
}

declare module "*.glsl?raw" {
   const shaderSource: string;
   export default shaderSource;
}
