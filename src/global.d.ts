/// <reference types="vite/client" />

declare const __APP_VERSION__: string;

// iOS Safari only: true when launched from the home screen.
interface Navigator {
  readonly standalone?: boolean;
}
