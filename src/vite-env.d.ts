/// <reference types="vite/client" />
import type { ThreeElements } from "@react-three/fiber";

declare module "react" {
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }

  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}

declare global {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}
