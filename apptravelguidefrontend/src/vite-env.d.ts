/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_REACT_APP_API_URI: string;
  readonly VITE_REACT_APP_NAME: string;
  readonly VITE_REACT_APP_SHORT_NAME: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
