/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_INITIAL_GROQ_KEYS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
