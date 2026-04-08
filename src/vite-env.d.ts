interface ImportMetaEnv {
	readonly VITE_API_BASE_URL?: string;
	readonly VITE_DBGPT_API_KEY?: string;
	readonly VITE_DBGPT_MODEL?: string;
	readonly VITE_DBGPT_USER_NAME?: string;
	readonly VITE_DBGPT_SYS_CODE?: string;
	readonly VITE_DBGPT_KNOWLEDGE_VECTOR_TYPE?: string;
	readonly VITE_DBGPT_KNOWLEDGE_DOMAIN_TYPE?: string;
	readonly VITE_DBGPT_CHAT_NORMAL_MODE?: string;
	readonly VITE_DBGPT_CHAT_KNOWLEDGE_MODE?: string;
	readonly VITE_DBGPT_CHAT_DATA_MODE?: string;
	readonly VITE_DBGPT_CHAT_DASHBOARD_MODE?: string;
	readonly VITE_DBGPT_CHAT_EXCEL_MODE?: string;
	readonly VITE_ENABLE_LIVE_API?: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}