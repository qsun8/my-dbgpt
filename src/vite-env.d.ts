interface ImportMetaEnv {
	readonly VITE_API_BASE_URL?: string;
	readonly VITE_DBGPT_API_KEY?: string;
	readonly VITE_DBGPT_MODEL?: string;
	readonly VITE_ENABLE_LIVE_API?: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}