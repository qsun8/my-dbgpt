export type PageView =
  | 'home'
  | 'apps'
  | 'knowledge-list'
  | 'knowledge-qa-empty'
  | 'knowledge-qa-chat'
  | 'knowledge-qa-edit'
  | 'data-empty'
  | 'data-chart'
  | 'data-sidechart'
  | 'data-report'
  | 'excel-loading'
  | 'excel-result';

export type SidebarNavItem = {
  key: 'online' | 'apps' | 'knowledge' | 'datasets';
  label: string;
  targetView: PageView;
};

export type HistoryItem = {
  id: string;
  title: string;
  iconTone: 'ai' | 'doc' | 'db';
  targetView: PageView;
  disabled?: boolean;
  chatMode?: string;
  appCode?: string;
};

export type HomeFeatureCard = {
  key: string;
  title: string;
  description: string;
  targetView: PageView;
};

export type SceneResponse = {
  chat_scene: string;
  param_title: string;
  scene_describe: string;
  scene_name: string;
  show_disable: boolean;
};

export type AppTab = {
  key: string;
  label: string;
};

export type AppCard = {
  id: string;
  name: string;
  description: string;
  language: string;
  type: string;
  updatedAt: string;
  chatScene?: string;
  appCode?: string;
  teamMode?: string;
  isCollected?: boolean;
  published?: boolean;
};

export type AppListItem = {
  app_code: string;
  app_name: string;
  app_describe: string;
  language?: 'en' | 'zh' | string;
  team_mode?: string;
  team_context?: Record<string, unknown>;
  is_collected?: string | boolean;
  updated_at?: string;
  published?: string | boolean;
};

export type AppListResponse = {
  app_list: AppListItem[];
  current_page: number;
  total_count: number;
  total_page: number;
};

export type KnowledgeBaseCard = {
  id: string;
  name: string;
  description: string;
  updatedAt: string;
};

export type KnowledgeTypeOption = {
  key: 'text' | 'url' | 'document';
  label: string;
  description: string;
};

export type KnowledgeDocItem = {
  id: string;
  name: string;
  chunks: string;
  lastSyncTime: string;
  status: 'FINISHED' | 'RUNNING';
};

export type TreeNode = {
  id: string;
  label: string;
  checked?: boolean;
};

export type TreeGroup = {
  id: string;
  label: string;
  nodes: TreeNode[];
};

export type DataTopTag = {
  label: string;
  value: string;
};

export type StackedBarItem = {
  label: string;
  values: number[];
};

export type GroupBarItem = {
  label: string;
  valueA: number;
  valueB: number;
};

export type LinePoint = {
  label: string;
  valueA: number;
  valueB: number;
  valueC: number;
};

export type DataAnalysisTab = {
  key: string;
  label: string;
};

export type ResultTableRow = {
  key: string;
  rank: string;
  completionRate: string;
  status: string;
};

export type ChatFileCard = {
  name: string;
  sizeLabel: string;
};

export type ExcelScenario = {
  title: string;
  userPrompt: string;
  file: ChatFileCard;
  loadingTitle: string;
  loadingSuffix: string;
  resultSummary?: string;
  resultCode?: string;
  resultTableRows?: ResultTableRow[];
};

export type DialoguePayload = {
  chat_mode: string;
  model?: string;
  user_name?: string;
  sys_code?: string;
  app_code?: string;
};

export type DialogueResponse = {
  conv_uid: string;
  chat_mode: string;
  user_name?: string;
  sys_code?: string;
  app_code?: string;
};

export type DialogueListItem = {
  conv_uid: string;
  chat_mode: string;
  user_input?: UserChatContent | null;
  user_name?: string;
  select_param?: string;
  app_code?: string;
  gmt_created?: string;
  gmt_modified?: string;
};

export type UserContentItem = {
  type: string;
  [key: string]: unknown;
};

export type UserMessageObject = {
  role: 'user';
  content: UserContentItem[];
};

export type UserChatContent = string | UserMessageObject;

export type ChatHistoryMessage = {
  role?: 'human' | 'view' | 'system' | 'ai';
  context?: string;
  order?: number;
  model_name?: string;
  time_stamp?: number | string | null;
};

export type KnowledgeSpaceItem = {
  id?: string;
  name: string;
  desc?: string;
  docs?: number;
  gmt_created?: string;
  gmt_modified?: string;
  owner?: string;
  vector_type?: string;
  domain_type?: string;
};

export type KnowledgeDocumentItem = {
  id: number;
  doc_name: string;
  doc_type: string;
  content?: string;
  source?: string;
  chunk_size?: string | number;
  status?: string;
  last_sync?: string;
  gmt_created?: string;
  gmt_modified?: string;
  result?: string;
  questions?: string[];
};

export type KnowledgeDocumentList = {
  data: KnowledgeDocumentItem[];
  page: number;
  total: number;
};

export type DatasourceItem = {
  id?: string | number;
  type?: string;
  db_name?: string;
  description?: string;
  params?: Record<string, unknown>;
  gmt_created?: string;
  gmt_modified?: string;
};

export type ChatResultRow = Record<string, unknown> & {
  key: string;
};

export type ParsedChatResult = {
  summary: string;
  sql?: string;
  rows: ChatResultRow[];
  raw: string;
};

export type UploadExcelPayload = {
  conv_uid: string;
  chat_mode: string;
  model_name?: string;
  temperature?: number;
  max_new_tokens?: number;
  user_name?: string;
  sys_code?: string;
  files: File[];
};

export type UploadResourcePayload = UploadExcelPayload;

export type V1ChatPayload = {
  conv_uid: string;
  chat_mode: string;
  user_input: UserChatContent;
  model_name?: string;
  select_param?: string;
  user_name?: string;
  sys_code?: string;
  incremental?: boolean;
  temperature?: number;
  max_new_tokens?: number;
  app_code?: string;
  ext_info?: Record<string, unknown>;
};

export type V2ChatPayload = {
  messages: string;
  model: string;
  stream?: boolean;
  chat_mode?: string;
  chat_param?: string;
  conv_uid?: string;
  user_name?: string;
  sys_code?: string;
  incremental?: boolean;
};

export type ChatCompletionMessage = {
  role?: string;
  content?: string | null;
};

export type ChatCompletionChoice = {
  index?: number;
  message?: ChatCompletionMessage;
  finish_reason?: string | null;
};

export type ChatCompletionResponse = {
  id?: string;
  model?: string;
  choices?: ChatCompletionChoice[];
};