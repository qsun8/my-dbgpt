<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { message, Modal, Upload } from 'ant-design-vue';
import type { UploadProps } from 'ant-design-vue';
import {
  CheckCircleFilled,
  CheckOutlined,
  CloseOutlined,
  CopyOutlined,
  DatabaseOutlined,
  DeleteOutlined,
  EllipsisOutlined,
  EyeOutlined,
  FileTextOutlined,
  LoadingOutlined,
  PlayCircleFilled,
  PlusOutlined,
  ReloadOutlined,
  SaveOutlined,
  SearchOutlined,
  SendOutlined,
  ShrinkOutlined,
  StarOutlined,
} from '@ant-design/icons-vue';
import {
  appTabs,
  dataBarItems,
  dataInsightCards,
  dataInsightTitle,
  dataLinePoints,
  dataReportSummary,
  dataStackedBars,
  dataTabs,
  excelScenarios,
  homeFeatureCards,
  knowledgeTypeOptions,
  resultTableRows,
} from '../mock/chat';
import { dbgptApi } from '../services/dbgpt';
import type {
  AppCard,
  ChatHistoryMessage,
  ChatResultRow,
  DatasourceItem,
  KnowledgeBaseCard,
  KnowledgeDocumentItem,
  KnowledgeSpaceItem,
  LinePoint,
  PageView,
  ParsedChatResult,
  ResultTableRow,
  SceneResponse,
  TreeGroup,
  TreeNode,
} from '../types/chat';

const DEFAULT_MODEL = import.meta.env.VITE_DBGPT_MODEL ?? 'gpt-4o';
const DEFAULT_USER_NAME = import.meta.env.VITE_DBGPT_USER_NAME ?? 'zhang';
const DEFAULT_SYS_CODE = import.meta.env.VITE_DBGPT_SYS_CODE ?? '';
const DEFAULT_VECTOR_TYPE = import.meta.env.VITE_DBGPT_KNOWLEDGE_VECTOR_TYPE ?? 'VectorStore';
const DEFAULT_DOMAIN_TYPE = import.meta.env.VITE_DBGPT_KNOWLEDGE_DOMAIN_TYPE ?? 'Normal';

const CHAT_MODES = {
  normal: import.meta.env.VITE_DBGPT_CHAT_NORMAL_MODE ?? 'chat_normal',
  knowledge: import.meta.env.VITE_DBGPT_CHAT_KNOWLEDGE_MODE ?? 'chat_knowledge',
  data: import.meta.env.VITE_DBGPT_CHAT_DATA_MODE ?? 'chat_with_db_execute',
  dashboard: import.meta.env.VITE_DBGPT_CHAT_DASHBOARD_MODE ?? 'chat_dashboard',
  excel: import.meta.env.VITE_DBGPT_CHAT_EXCEL_MODE ?? 'chat_excel',
} as const;

const props = defineProps<{
  view: PageView;
  conversationId?: string;
  historyChatMode?: string;
  historyAppCode?: string;
  historyTitle?: string;
}>();

type ChatTurn = {
  id: string;
  question: string;
  answer: string;
  pending?: boolean;
};

type HomeChatContext = {
  title: string;
  chatMode: string;
  appCode?: string;
};

type AttachmentScope = 'home' | 'knowledge' | 'data';

type AttachmentItem = {
  id: string;
  name: string;
  sizeLabel: string;
  file: File;
  uploaded: boolean;
};

type FavoriteResultKind = 'data' | 'excel';

type FavoriteResultItem = {
  id: string;
  kind: FavoriteResultKind;
  title: string;
  question: string;
  summary: string;
  code: string;
  createdAt: string;
};

const FAVORITE_RESULTS_STORAGE_KEY = 'my-dbgpt.favorite-results';

const emit = defineEmits<{
  navigate: [view: PageView];
  'history-updated': [payload?: { conversationId?: string; view?: PageView }];
}>();

const homeInput = ref('');
const knowledgeInput = ref('');
const dataInput = ref('');
const excelInput = ref('');
const appSearch = ref('');
const knowledgeSearch = ref('');
const dataSearch = ref('');
const activeAppTab = ref(appTabs[0].key);
const activeResultTab = ref('data');
const activeDataTab = ref(dataTabs[0].key);
const knowledgeCreateOpen = ref(false);
const knowledgeCreateStep = ref<1 | 2>(1);
const selectedKnowledgeType = ref<'text' | 'url' | 'document'>('text');
const knowledgeDetailOpen = ref(false);
const knowledgeCreateSubmitting = ref(false);
const knowledgeBaseCards = ref<KnowledgeBaseCard[]>([]);
const knowledgeDocuments = ref<KnowledgeDocumentItem[]>([]);
const knowledgeDocumentsLoading = ref(false);
const knowledgeDocumentsError = ref('');
const knowledgeArgumentsText = ref('');
const knowledgeLoading = ref(false);
const knowledgeLoadError = ref('');
const dataSources = ref<DatasourceItem[]>([]);
const dataSourcesLoading = ref(false);
const dataSourcesError = ref('');
const sceneCards = ref<AppCard[]>([]);
const scenesLoading = ref(false);
const scenesError = ref('');
const homeChatContext = ref<HomeChatContext | null>(null);
const selectedKnowledgeId = ref('');
const selectedKnowledgeNodeId = ref('');
const selectedDatabaseNodeId = ref('');
const uploadedExcel = ref(excelScenarios.loading.file);
const uploadedExcelFile = ref<File | null>(null);
const uploadedExcelConversationId = ref('');
const homeConversationId = ref('');
const knowledgeConversationId = ref('');
const dataConversationId = ref('');
const dashboardConversationId = ref('');
const excelConversationId = ref('');
const homeSubmitting = ref(false);
const knowledgeSubmitting = ref(false);
const dataSubmitting = ref(false);
const excelSubmitting = ref(false);
const homeMessages = ref<ChatTurn[]>([]);
const knowledgeMessages = ref<ChatTurn[]>([]);
const dataSummary = ref('');
const dataSql = ref('');
const dataRows = ref<ChatResultRow[]>([]);
const dataLastQuestion = ref('');
const excelSummary = ref(excelScenarios.result.resultSummary ?? '');
const excelCode = ref(excelScenarios.result.resultCode ?? '');
const excelRows = ref<ChatResultRow[]>(
  resultTableRows.map((row) => ({ ...row })),
);
const dataResultCollapsed = ref(false);
const excelResultCollapsed = ref(false);
const knowledgeSidebarCollapsed = ref(false);
const homeAttachmentInput = ref<HTMLInputElement | null>(null);
const knowledgeAttachmentInput = ref<HTMLInputElement | null>(null);
const dataAttachmentInput = ref<HTMLInputElement | null>(null);
const excelAttachmentInput = ref<HTMLInputElement | null>(null);
const homeAttachments = ref<AttachmentItem[]>([]);
const knowledgeAttachments = ref<AttachmentItem[]>([]);
const dataAttachments = ref<AttachmentItem[]>([]);
const favoriteResultIds = ref<string[]>([]);
const knowledgeCreateForm = ref({
  name: '',
  vectorType: DEFAULT_VECTOR_TYPE,
  domainType: DEFAULT_DOMAIN_TYPE,
  desc: '',
  docName: '',
  file: null as File | null,
});

watch(
  () => props.view,
  (view) => {
    if (view !== 'knowledge-list') {
      knowledgeCreateOpen.value = false;
      knowledgeDetailOpen.value = false;
    }

    if (view === 'excel-loading') {
      uploadedExcel.value = uploadedExcelFile.value
        ? uploadedExcel.value
        : excelScenarios.loading.file;
    }
  },
  { immediate: true },
);

watch(
  () => [props.conversationId, props.view] as const,
  ([conversationId, view]) => {
    if (!conversationId) {
      if (view === 'home') {
        homeMessages.value = [];
      }

      if (view === 'knowledge-qa-chat') {
        knowledgeMessages.value = [];
      }
      return;
    }

    if (view === 'home') {
      if (props.historyAppCode && props.historyChatMode) {
        homeChatContext.value = {
          title: props.historyTitle || '新的对话',
          chatMode: props.historyChatMode,
          appCode: props.historyAppCode,
        };
      } else if (conversationId) {
        homeChatContext.value = null;
      }
      void loadConversationHistory('home', conversationId);
    }

    if (view === 'knowledge-qa-chat') {
      void loadConversationHistory('knowledge', conversationId);
    }
  },
  { immediate: true },
);

const isHome = computed(() => props.view === 'home');
const isApps = computed(() => props.view === 'apps');
const isKnowledgeList = computed(() => props.view === 'knowledge-list');
const isKnowledgeQa = computed(() => ['knowledge-qa-empty', 'knowledge-qa-chat', 'knowledge-qa-edit'].includes(props.view));
const isDataView = computed(() => ['data-empty', 'data-chart', 'data-sidechart', 'data-report'].includes(props.view));
const isExcelView = computed(() => ['excel-loading', 'excel-result'].includes(props.view));
const showKnowledgeSide = computed(() => props.view === 'knowledge-qa-chat' || props.view === 'knowledge-qa-edit');
const showDataSide = computed(() => props.view === 'data-sidechart' || props.view === 'data-report');
const isKnowledgeEdit = computed(() => props.view === 'knowledge-qa-edit');
const showKnowledgeSidebar = computed(() => showKnowledgeSide.value && !knowledgeSidebarCollapsed.value);
const hasHomeConversation = computed(() => homeMessages.value.length > 0);
const hasKnowledgeConversation = computed(() => knowledgeMessages.value.length > 0);
const homeConversationTitle = computed(() => homeChatContext.value?.title || props.historyTitle || '新的对话');
const currentExcel = computed(() => (props.view === 'excel-result' ? excelScenarios.result : excelScenarios.loading));
const filteredKnowledgeCards = computed(() => {
  const keyword = knowledgeSearch.value.trim().toLowerCase();

  if (!keyword) {
    return knowledgeBaseCards.value;
  }

  return knowledgeBaseCards.value.filter((item) => {
    return item.name.toLowerCase().includes(keyword) || item.description.toLowerCase().includes(keyword);
  });
});
const knowledgeNodes = computed<TreeNode[]>(() =>
  filteredKnowledgeCards.value.map((item) => ({
    id: item.id,
    label: item.name,
  })),
);
const selectedKnowledge = computed(
  () => knowledgeBaseCards.value.find((item) => item.id === selectedKnowledgeId.value) ?? null,
);
const selectedDatabaseItem = computed(
  () => dataSources.value.find((item) => String(item.id ?? item.db_name ?? '') === selectedDatabaseNodeId.value) ?? null,
);

const selectedDatabaseName = computed(() => {
  const item = selectedDatabaseItem.value;
  if (!item) {
    return '';
  }

  const params = item.params ?? {};
  const database = params.database;
  const name = params.name;
  return String(item.db_name ?? database ?? name ?? item.id ?? '');
});

const selectedDatabaseNode = computed<TreeNode>(() => ({
  id: selectedDatabaseNodeId.value,
  label: selectedDatabaseName.value || '未选择数据集',
}));

const filteredDatabaseTree = computed<TreeGroup[]>(() => {
  const keyword = dataSearch.value.trim().toLowerCase();
  const nodes = dataSources.value
    .filter((item) => {
      const label = String(item.db_name ?? item.params?.database ?? item.params?.name ?? item.id ?? '').toLowerCase();
      const description = String(item.description ?? '').toLowerCase();
      return !keyword || label.includes(keyword) || description.includes(keyword);
    })
    .map<TreeNode>((item) => ({
      id: String(item.id ?? item.db_name ?? item.params?.database ?? item.params?.name ?? ''),
      label: String(item.db_name ?? item.params?.database ?? item.params?.name ?? item.id ?? ''),
      checked: String(item.id ?? item.db_name ?? '') === selectedDatabaseNodeId.value,
    }));

  return [
    {
      id: 'datasources',
      label: 'Databases Snapshots',
      nodes,
    },
  ];
});

const filteredAppCards = computed(() => {
  const keyword = appSearch.value.trim().toLowerCase();

  if (!keyword) {
    return sceneCards.value;
  }

  return sceneCards.value.filter((item) => {
    return item.name.toLowerCase().includes(keyword) || item.description.toLowerCase().includes(keyword);
  });
});

const mapKnowledgeSpace = (item: KnowledgeSpaceItem): KnowledgeBaseCard => ({
  id: item.id || item.name,
  name: item.name,
  description: item.desc || '暂无描述',
  updatedAt: item.gmt_modified || item.gmt_created || '--',
});

const mapSceneCard = (item: SceneResponse): AppCard => ({
  id: item.chat_scene,
  name: item.scene_name,
  description: item.scene_describe,
  language: item.show_disable ? '禁用' : '已启用',
  type: item.param_title || '通用对话',
  updatedAt: item.chat_scene,
  chatScene: item.chat_scene,
  published: !item.show_disable,
});

const mapAppCard = (item: {
  app_code: string;
  app_name: string;
  app_describe: string;
  language?: string;
  team_mode?: string;
  team_context?: Record<string, unknown>;
  is_collected?: string | boolean;
  updated_at?: string;
  published?: string | boolean;
}): AppCard => ({
  id: item.app_code,
  name: item.app_name,
  description: item.app_describe || '暂无应用描述',
  language: item.language === 'zh' ? '中文' : item.language === 'en' ? 'English' : item.language || '--',
  type: item.team_mode || 'app',
  updatedAt: item.updated_at || '--',
  chatScene: String(item.team_context?.chat_scene ?? 'chat_agent'),
  appCode: item.app_code,
  teamMode: item.team_mode,
  isCollected: item.is_collected === true || item.is_collected === 'true',
  published: item.published === true || item.published === 'true',
});

const extractChartPayload = (content: string) => {
  const match = content.match(/<chart-view\s+content="([\s\S]*)"\s*\/>/);
  if (!match) {
    return null;
  }

  const normalized = match[1].replace(/&quot;/g, '"').replace(/&#34;/g, '"');

  try {
    return JSON.parse(normalized) as { sql?: string; data?: Array<Record<string, unknown>>; type?: string };
  } catch {
    try {
      return JSON.parse(normalized.replace(/\\"/g, '"')) as { sql?: string; data?: Array<Record<string, unknown>>; type?: string };
    } catch {
      return null;
    }
  }
};

const normalizeRows = (rows: Array<Record<string, unknown>>): ChatResultRow[] => {
  return rows.map((row, index) => ({
    key: String(index + 1),
    ...row,
  }));
};

const parseChatResult = (raw: string): ParsedChatResult => {
  const chartPayload = extractChartPayload(raw);
  const summary = raw.replace(/<chart-view[\s\S]*?\/>/, '').trim();
  return {
    summary: summary || raw,
    sql: chartPayload?.sql,
    rows: chartPayload?.data ? normalizeRows(chartPayload.data) : [],
    raw,
  };
};

const buildTurnId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const mapHistoryToTurns = (messages: ChatHistoryMessage[]): ChatTurn[] => {
  const turns: ChatTurn[] = [];
  let pendingQuestion = '';

  messages
    .slice()
    .sort((left, right) => Number(left.order ?? 0) - Number(right.order ?? 0))
    .forEach((item) => {
      const content = item.context?.trim();
      if (!content) {
        return;
      }

      if (item.role === 'human') {
        pendingQuestion = content;
        return;
      }

      if (item.role === 'ai' || item.role === 'view') {
        if (!pendingQuestion) {
          turns.push({
            id: buildTurnId(),
            question: '',
            answer: content,
          });
          return;
        }

        turns.push({
          id: buildTurnId(),
          question: pendingQuestion,
          answer: content,
        });
        pendingQuestion = '';
      }
    });

  if (pendingQuestion) {
    turns.push({
      id: buildTurnId(),
      question: pendingQuestion,
      answer: '',
      pending: true,
    });
  }

  return turns;
};

const appendPendingTurn = (list: ChatTurn[], question: string) => {
  return [
    ...list,
    {
      id: buildTurnId(),
      question,
      answer: '',
      pending: true,
    },
  ];
};

const resolvePendingTurn = (list: ChatTurn[], answer: string) => {
  if (!list.length) {
    return list;
  }

  const next = [...list];
  const last = next[next.length - 1];
  next[next.length - 1] = {
    ...last,
    answer,
    pending: false,
  };
  return next;
};

const loadConversationHistory = async (view: 'home' | 'knowledge', conversationId: string) => {
  try {
    const messages = await dbgptApi.getChatHistory(conversationId);
    const turns = mapHistoryToTurns(messages);

    if (view === 'home') {
      homeConversationId.value = conversationId;
      homeMessages.value = turns;
      return;
    }

    knowledgeConversationId.value = conversationId;
    knowledgeMessages.value = turns;
  } catch (error) {
    message.error(error instanceof Error ? error.message : '加载历史消息失败');
  }
};

const createTableColumns = (rows: ChatResultRow[]) => {
  if (!rows.length) {
    return [
      { title: '排名', dataIndex: 'rank', key: 'rank' },
      { title: '完成率', dataIndex: 'completionRate', key: 'completionRate' },
      { title: '状态', dataIndex: 'status', key: 'status' },
    ];
  }

  return Object.keys(rows[0])
    .filter((key) => key !== 'key')
    .map((key) => ({
      title: key,
      dataIndex: key,
      key,
    }));
};

const loadKnowledgeSpaces = async () => {
  knowledgeLoading.value = true;
  knowledgeLoadError.value = '';

  try {
    const spaces = await dbgptApi.getKnowledgeSpaces();
    knowledgeBaseCards.value = spaces.map(mapKnowledgeSpace);
  } catch (error) {
    knowledgeBaseCards.value = [];
    knowledgeLoadError.value = error instanceof Error ? error.message : '知识库加载失败';
  } finally {
    knowledgeLoading.value = false;
  }
};

const loadKnowledgeDocuments = async (spaceName?: string) => {
  if (!spaceName) {
    knowledgeDocuments.value = [];
    return;
  }

  knowledgeDocumentsLoading.value = true;
  knowledgeDocumentsError.value = '';

  try {
    const result = await dbgptApi.getKnowledgeDocuments(spaceName, { page: 1, page_size: 50 });
    knowledgeDocuments.value = result.data ?? [];
  } catch (error) {
    knowledgeDocuments.value = [];
    knowledgeDocumentsError.value = error instanceof Error ? error.message : '知识文档加载失败';
  } finally {
    knowledgeDocumentsLoading.value = false;
  }
};

const loadDatasources = async () => {
  dataSourcesLoading.value = true;
  dataSourcesError.value = '';

  try {
    dataSources.value = await dbgptApi.getDatasourceList();
  } catch (error) {
    dataSources.value = [];
    dataSourcesError.value = error instanceof Error ? error.message : '数据源加载失败';
  } finally {
    dataSourcesLoading.value = false;
  }
};

const loadScenes = async () => {
  scenesLoading.value = true;
  scenesError.value = '';

  try {
    const apps = await dbgptApi.getAppList({ page: 1, page_size: 48 });
    sceneCards.value = apps.app_list.map(mapAppCard);
  } catch (error) {
    try {
      const scenes = await dbgptApi.getDialogueScenes();
      sceneCards.value = scenes.map(mapSceneCard);
      scenesError.value = '';
    } catch (sceneError) {
      sceneCards.value = [];
      scenesError.value = sceneError instanceof Error ? sceneError.message : '应用场景加载失败';
    }
  } finally {
    scenesLoading.value = false;
  }
};

watch(
  knowledgeBaseCards,
  (items) => {
    if (!items.length) {
      selectedKnowledgeId.value = '';
      selectedKnowledgeNodeId.value = '';
      knowledgeDetailOpen.value = false;
      return;
    }

    if (!items.some((item) => item.id === selectedKnowledgeId.value)) {
      selectedKnowledgeId.value = items[0].id;
    }

    if (!items.some((item) => item.id === selectedKnowledgeNodeId.value)) {
      selectedKnowledgeNodeId.value = items[0].id;
    }
  },
  { immediate: true },
);

watch(
  dataSources,
  (items) => {
    if (!items.length) {
      selectedDatabaseNodeId.value = '';
      return;
    }

    const hasSelected = items.some((item) => String(item.id ?? item.db_name ?? '') === selectedDatabaseNodeId.value);
    if (!hasSelected) {
      selectedDatabaseNodeId.value = String(items[0].id ?? items[0].db_name ?? '');
    }
  },
  { immediate: true },
);

const dataTableColumns = computed(() => createTableColumns(dataRows.value));
const excelTableColumns = computed(() => createTableColumns(excelRows.value));
const displayedDataRows = computed(() => {
  if (dataRows.value.length) {
    return dataRows.value;
  }

  return resultTableRows.map((row) => ({ ...row }));
});
const displayedExcelRows = computed(() => {
  if (excelRows.value.length) {
    return excelRows.value;
  }

  return (currentExcel.value.resultTableRows ?? resultTableRows).map((row) => ({ ...row }));
});
const displayedDataSummary = computed(() => dataSummary.value || dataReportSummary);
const displayedDataSql = computed(() => {
  return dataSql.value || `SELECT article, COUNT(*) AS sale_count, MAX(discount_price) AS max_discount_price, staff_user_name
FROM sale_record_product
GROUP BY article, staff_user_name
HAVING COUNT(*) >= 10
ORDER BY sale_count DESC;`;
});
const displayedExcelSummary = computed(() => excelSummary.value || currentExcel.value.resultSummary || '');
const displayedExcelCode = computed(() => excelCode.value || currentExcel.value.resultCode || '');

const stackedColors = ['#6a5ce6', '#42a0ea', '#e84f98', '#ff456c'];
const maxStackedTotal = Math.max(...dataStackedBars.map((item) => item.values.reduce((sum, value) => sum + value, 0)));
const maxBarValue = Math.max(...dataBarItems.flatMap((item) => [item.valueA, item.valueB]));
const maxLineValue = Math.max(...dataLinePoints.flatMap((item) => [item.valueA, item.valueB, item.valueC]));

const linePoints = (key: keyof LinePoint) =>
  dataLinePoints
    .map((item, index) => {
      const x = 28 + index * 56;
      const y = 210 - (Number(item[key]) / maxLineValue) * 150;
      return `${x},${y}`;
    })
    .join(' ');

const barHeight = (value: number) => `${(value / maxBarValue) * 260}px`;

const formatFileSize = (size: number) => {
  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${Math.round(size / 1024)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const createAttachmentItem = (file: File): AttachmentItem => ({
  id: buildTurnId(),
  name: file.name,
  sizeLabel: formatFileSize(file.size),
  file,
  uploaded: false,
});

const getAttachmentStore = (scope: AttachmentScope) => {
  if (scope === 'home') {
    return homeAttachments;
  }

  if (scope === 'knowledge') {
    return knowledgeAttachments;
  }

  return dataAttachments;
};

const openAttachmentPicker = (scope: AttachmentScope | 'excel') => {
  const target =
    scope === 'home'
      ? homeAttachmentInput.value
      : scope === 'knowledge'
        ? knowledgeAttachmentInput.value
        : scope === 'data'
          ? dataAttachmentInput.value
          : excelAttachmentInput.value;

  target?.click();
};

const appendAttachments = (scope: AttachmentScope, files: File[]) => {
  if (!files.length) {
    return;
  }

  const store = getAttachmentStore(scope);
  const next = [...store.value];

  files.forEach((file) => {
    const exists = next.some((item) => item.name === file.name && item.file.size === file.size);
    if (!exists) {
      next.push(createAttachmentItem(file));
    }
  });

  store.value = next;
  message.success(`已添加 ${files.length} 个附件，发送问题时会自动上传`);
};

const handleAttachmentChange = (scope: AttachmentScope, event: Event) => {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);
  appendAttachments(scope, files);
  input.value = '';
};

const removeAttachment = (scope: AttachmentScope, id: string) => {
  const store = getAttachmentStore(scope);
  store.value = store.value.filter((item) => item.id !== id);
};

const uploadPendingAttachments = async (scope: AttachmentScope, convUid: string, chatMode: string) => {
  const store = getAttachmentStore(scope);
  const pendingFiles = store.value.filter((item) => !item.uploaded).map((item) => item.file);

  if (!pendingFiles.length) {
    return;
  }

  await dbgptApi.uploadResource({
    conv_uid: convUid,
    chat_mode: chatMode,
    model_name: DEFAULT_MODEL,
    user_name: DEFAULT_USER_NAME,
    sys_code: DEFAULT_SYS_CODE,
    files: pendingFiles,
  });

  store.value = store.value.map((item) => ({
    ...item,
    uploaded: true,
  }));
};

const buildFavoriteId = (kind: FavoriteResultKind, question: string, summary: string, code: string) => {
  const source = `${kind}|${question}|${summary}|${code}`;
  let hash = 0;

  for (let index = 0; index < source.length; index += 1) {
    hash = (hash * 31 + source.charCodeAt(index)) >>> 0;
  }

  return `${kind}-${hash}`;
};

const readFavoriteResults = () => {
  if (typeof window === 'undefined') {
    return [] as FavoriteResultItem[];
  }

  try {
    const raw = window.localStorage.getItem(FAVORITE_RESULTS_STORAGE_KEY);
    if (!raw) {
      return [] as FavoriteResultItem[];
    }

    const parsed = JSON.parse(raw) as FavoriteResultItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [] as FavoriteResultItem[];
  }
};

const syncFavoriteIds = () => {
  favoriteResultIds.value = readFavoriteResults().map((item) => item.id);
};

const persistFavoriteResults = (items: FavoriteResultItem[]) => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(FAVORITE_RESULTS_STORAGE_KEY, JSON.stringify(items));
  favoriteResultIds.value = items.map((item) => item.id);
};

const buildFavoritePayload = (kind: FavoriteResultKind): FavoriteResultItem | null => {
  if (kind === 'data') {
    if (!displayedDataSummary.value && !displayedDataSql.value) {
      return null;
    }

    return {
      id: buildFavoriteId(kind, dataLastQuestion.value, displayedDataSummary.value, displayedDataSql.value),
      kind,
      title: '数据分析结果',
      question: dataLastQuestion.value,
      summary: displayedDataSummary.value,
      code: displayedDataSql.value,
      createdAt: new Date().toISOString(),
    };
  }

  if (!displayedExcelSummary.value && !displayedExcelCode.value) {
    return null;
  }

  return {
    id: buildFavoriteId(kind, excelInput.value || uploadedExcel.value.name, displayedExcelSummary.value, displayedExcelCode.value),
    kind,
    title: 'Excel 分析结果',
    question: excelInput.value || uploadedExcel.value.name,
    summary: displayedExcelSummary.value,
    code: displayedExcelCode.value,
    createdAt: new Date().toISOString(),
  };
};

const isFavorited = (kind: FavoriteResultKind) => {
  const payload = buildFavoritePayload(kind);
  return payload ? favoriteResultIds.value.includes(payload.id) : false;
};

const toggleFavoriteResult = (kind: FavoriteResultKind) => {
  const payload = buildFavoritePayload(kind);
  if (!payload) {
    message.info('当前没有可收藏的结果');
    return;
  }

  const existing = readFavoriteResults();
  const hasSaved = existing.some((item) => item.id === payload.id);

  if (hasSaved) {
    persistFavoriteResults(existing.filter((item) => item.id !== payload.id));
    message.success('已取消本地收藏');
    return;
  }

  persistFavoriteResults([payload, ...existing].slice(0, 50));
  message.success('结果已收藏到本地');
};

const beforeKnowledgeUpload: UploadProps['beforeUpload'] = (file) => {
  knowledgeCreateForm.value.file = file;
  if (!knowledgeCreateForm.value.docName) {
    knowledgeCreateForm.value.docName = file.name;
  }
  return false;
};

const beforeExcelUpload: UploadProps['beforeUpload'] = (file) => {
  if (!/\.(xlsx|xls|csv)$/i.test(file.name)) {
    return Upload.LIST_IGNORE;
  }

  uploadedExcel.value = {
    name: file.name,
    sizeLabel: formatFileSize(file.size),
  };
  uploadedExcelFile.value = file;
  uploadedExcelConversationId.value = '';
  excelConversationId.value = '';
  return false;
};

const handleExcelAttachmentChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  if (!file) {
    return;
  }

  if (!/\.(xlsx|xls|csv)$/i.test(file.name)) {
    message.error('仅支持上传 xlsx、xls 或 csv 文件');
    input.value = '';
    return;
  }

  uploadedExcel.value = {
    name: file.name,
    sizeLabel: formatFileSize(file.size),
  };
  uploadedExcelFile.value = file;
  uploadedExcelConversationId.value = '';
  excelConversationId.value = '';
  message.success('Excel 文件已更新');
  input.value = '';
};

const openKnowledgeCreate = () => {
  knowledgeCreateStep.value = 1;
  knowledgeCreateForm.value = {
    name: '',
    vectorType: DEFAULT_VECTOR_TYPE,
    domainType: DEFAULT_DOMAIN_TYPE,
    desc: '',
    docName: '',
    file: null,
  };
  knowledgeCreateOpen.value = true;
};

const nextKnowledgeCreateStep = async () => {
  if (knowledgeCreateStep.value === 1) {
    if (!knowledgeCreateForm.value.name.trim()) {
      message.error('请先填写知识库名称');
      return;
    }

    knowledgeCreateStep.value = 2;
    return;
  }

  knowledgeCreateSubmitting.value = true;

  try {
    await dbgptApi.createKnowledgeSpace({
      name: knowledgeCreateForm.value.name.trim(),
      vector_type: knowledgeCreateForm.value.vectorType.trim() || DEFAULT_VECTOR_TYPE,
      domain_type: knowledgeCreateForm.value.domainType.trim() || DEFAULT_DOMAIN_TYPE,
      desc: knowledgeCreateForm.value.desc.trim(),
      owner: DEFAULT_USER_NAME,
    });

    if (knowledgeCreateForm.value.file) {
      await dbgptApi.uploadKnowledgeDocument(knowledgeCreateForm.value.name.trim(), {
        doc_name: knowledgeCreateForm.value.docName.trim() || knowledgeCreateForm.value.file.name,
        doc_type: selectedKnowledgeType.value,
        file: knowledgeCreateForm.value.file,
      });
    }

    await loadKnowledgeSpaces();
    selectedKnowledgeId.value = knowledgeCreateForm.value.name.trim();
    selectedKnowledgeNodeId.value = knowledgeCreateForm.value.name.trim();
    knowledgeCreateOpen.value = false;
    message.success('知识库创建成功');
  } catch (error) {
    message.error(error instanceof Error ? error.message : '知识库创建失败');
  } finally {
    knowledgeCreateSubmitting.value = false;
  }
};

const openKnowledgeDetail = async (id: string) => {
  if (!knowledgeBaseCards.value.some((item) => item.id === id)) {
    return;
  }

  selectedKnowledgeId.value = id;
  knowledgeDetailOpen.value = true;
  knowledgeArgumentsText.value = '';
  await loadKnowledgeDocuments(knowledgeBaseCards.value.find((item) => item.id === id)?.name);
};

const selectKnowledgeNode = (id: string) => {
  selectedKnowledgeNodeId.value = id;
  selectedKnowledgeId.value = id;
  knowledgeConversationId.value = '';
  emit('navigate', 'knowledge-qa-chat');
};

const switchKnowledgeMode = (mode: 'qa' | 'edit') => {
  emit('navigate', mode === 'qa' ? 'knowledge-qa-chat' : 'knowledge-qa-edit');
};

const toggleKnowledgeSidebar = () => {
  knowledgeSidebarCollapsed.value = !knowledgeSidebarCollapsed.value;
};

const selectDataNode = (id: string) => {
  selectedDatabaseNodeId.value = id;
  dataConversationId.value = '';
  dashboardConversationId.value = '';
  emit('navigate', 'data-sidechart');
};

const collapseDataSide = () => {
  emit('navigate', 'data-chart');
};

const expandDataSide = () => {
  emit('navigate', 'data-sidechart');
};

const showDataReport = () => {
  emit('navigate', 'data-report');
};

const copyDataResult = async () => {
  const content = `${displayedDataSummary.value}\n\n${displayedDataSql.value}`.trim();
  if (!content) {
    return;
  }

  try {
    await navigator.clipboard.writeText(content);
    message.success('结果已复制');
  } catch {
    Modal.info({
      title: '复制失败',
      content: '当前环境不支持剪贴板写入。',
    });
  }
};

const showExcelResult = () => {
  void submitExcelQuestion();
};

const handleHomeCardClick = (view: PageView) => {
  emit('navigate', view);
};

const openAppChat = async (app: AppCard) => {
  if (scenesLoading.value) {
    return;
  }

  try {
    const chatMode = app.chatScene || 'chat_agent';
    const response = await dbgptApi.createDialogue({
      chat_mode: chatMode,
      model: DEFAULT_MODEL,
      user_name: DEFAULT_USER_NAME,
      sys_code: DEFAULT_SYS_CODE,
      app_code: app.appCode,
    });

    homeChatContext.value = {
      title: app.name,
      chatMode,
      appCode: app.appCode,
    };
    homeConversationId.value = response.conv_uid;
    homeMessages.value = [];
    emit('history-updated', { conversationId: response.conv_uid, view: 'home' });
  } catch (error) {
    message.error(error instanceof Error ? error.message : '进入应用失败');
  }
};

const ensureDialogue = async (chatMode: string, currentId: string, appCode?: string) => {
  if (currentId) {
    return currentId;
  }

  const response = await dbgptApi.createDialogue({
    chat_mode: chatMode,
    model: DEFAULT_MODEL,
    user_name: DEFAULT_USER_NAME,
    sys_code: DEFAULT_SYS_CODE,
    app_code: appCode,
  });

  return response.conv_uid;
};

const runChat = async (payload: {
  chatMode: string;
  convUid: string;
  userInput: string;
  selectParam?: string;
  appCode?: string;
}) => {
  return dbgptApi.chatCompletionV1Stream({
    conv_uid: payload.convUid,
    chat_mode: payload.chatMode,
    model_name: DEFAULT_MODEL,
    user_input: payload.userInput,
    select_param: payload.selectParam,
    user_name: DEFAULT_USER_NAME,
    sys_code: DEFAULT_SYS_CODE,
    incremental: false,
    app_code: payload.appCode,
  });
};

const submitHomeQuestion = async () => {
  const question = homeInput.value.trim();
  if (!question || homeSubmitting.value) {
    return;
  }

  homeSubmitting.value = true;
  homeMessages.value = appendPendingTurn(homeMessages.value, question);

  try {
    const chatMode = homeChatContext.value?.chatMode || CHAT_MODES.normal;
    const appCode = homeChatContext.value?.appCode;
    const convUid = await ensureDialogue(chatMode, homeConversationId.value || '', appCode);
    homeConversationId.value = convUid;
    await uploadPendingAttachments('home', convUid, chatMode);
    const answer = await runChat({ chatMode, convUid, userInput: question, appCode });
    homeMessages.value = resolvePendingTurn(homeMessages.value, answer);
    homeInput.value = '';
    emit('history-updated', { conversationId: convUid, view: 'home' });
  } catch (error) {
    homeMessages.value = homeMessages.value.filter((item) => !item.pending);
    message.error(error instanceof Error ? error.message : '发送失败');
  } finally {
    homeSubmitting.value = false;
  }
};

const submitKnowledgeQuestion = async () => {
  const question = knowledgeInput.value.trim();
  const knowledge = selectedKnowledge.value;
  if (!question || !knowledge || knowledgeSubmitting.value) {
    return;
  }

  knowledgeSubmitting.value = true;
  knowledgeMessages.value = appendPendingTurn(knowledgeMessages.value, question);

  try {
    const convUid = await ensureDialogue(CHAT_MODES.knowledge, knowledgeConversationId.value);
    knowledgeConversationId.value = convUid;
    await uploadPendingAttachments('knowledge', convUid, CHAT_MODES.knowledge);
    const answer = await runChat({
      chatMode: CHAT_MODES.knowledge,
      convUid,
      userInput: question,
      selectParam: knowledge.name,
    });
    knowledgeMessages.value = resolvePendingTurn(knowledgeMessages.value, answer);
    knowledgeInput.value = '';
    emit('history-updated', { conversationId: convUid, view: 'knowledge-qa-chat' });
    emit('navigate', 'knowledge-qa-chat');
  } catch (error) {
    knowledgeMessages.value = knowledgeMessages.value.filter((item) => !item.pending);
    message.error(error instanceof Error ? error.message : '知识库问答失败');
  } finally {
    knowledgeSubmitting.value = false;
  }
};

const submitDataQuestion = async () => {
  const question = dataInput.value.trim();
  if (!question || !selectedDatabaseName.value || dataSubmitting.value) {
    return;
  }

  dataSubmitting.value = true;
  const isDashboardMode = props.view === 'data-report';
  const targetView: PageView = 'data-report';

  try {
    const existingConvUid = isDashboardMode ? dashboardConversationId.value : dataConversationId.value;
    const convUid = await ensureDialogue(isDashboardMode ? CHAT_MODES.dashboard : CHAT_MODES.data, existingConvUid);

    if (isDashboardMode) {
      dashboardConversationId.value = convUid;
    } else {
      dataConversationId.value = convUid;
    }

    await uploadPendingAttachments('data', convUid, isDashboardMode ? CHAT_MODES.dashboard : CHAT_MODES.data);

    const answer = await runChat({
      chatMode: isDashboardMode ? CHAT_MODES.dashboard : CHAT_MODES.data,
      convUid,
      userInput: question,
      selectParam: selectedDatabaseName.value,
    });
    const parsed = parseChatResult(answer);
    dataSummary.value = parsed.summary;
    dataSql.value = parsed.sql ?? '';
    dataRows.value = parsed.rows;
    dataLastQuestion.value = question;
    emit('history-updated', { conversationId: convUid, view: targetView });
    emit('navigate', targetView);
  } catch (error) {
    message.error(error instanceof Error ? error.message : '数据分析失败');
  } finally {
    dataSubmitting.value = false;
  }
};

const submitExcelQuestion = async () => {
  const question = excelInput.value.trim();
  if (!question || !uploadedExcelFile.value || excelSubmitting.value) {
    if (!uploadedExcelFile.value) {
      message.error('请先上传 Excel 文件');
    }
    return;
  }

  excelSubmitting.value = true;

  try {
    const convUid = await ensureDialogue(CHAT_MODES.excel, excelConversationId.value);
    excelConversationId.value = convUid;

    if (uploadedExcelConversationId.value !== convUid) {
      await dbgptApi.uploadExcel({
        conv_uid: convUid,
        chat_mode: CHAT_MODES.excel,
        model_name: DEFAULT_MODEL,
        user_name: DEFAULT_USER_NAME,
        sys_code: DEFAULT_SYS_CODE,
        files: [uploadedExcelFile.value],
      });
      uploadedExcelConversationId.value = convUid;
    }

    const answer = await runChat({
      chatMode: CHAT_MODES.excel,
      convUid,
      userInput: question,
    });
    const parsed = parseChatResult(answer);
    excelSummary.value = parsed.summary;
    excelCode.value = parsed.sql ?? '';
    excelRows.value = parsed.rows;
    emit('history-updated', { conversationId: convUid, view: 'excel-result' });
    emit('navigate', 'excel-result');
  } catch (error) {
    message.error(error instanceof Error ? error.message : 'Excel 分析失败');
  } finally {
    excelSubmitting.value = false;
  }
};

const showKnowledgeArguments = async () => {
  if (!selectedKnowledge.value) {
    return;
  }

  try {
    const result = await dbgptApi.getKnowledgeArguments(selectedKnowledge.value.id);
    knowledgeArgumentsText.value = JSON.stringify(result, null, 2);
  } catch (error) {
    message.error(error instanceof Error ? error.message : '加载 Arguments 失败');
  }
};

const deleteKnowledgeSpace = async () => {
  if (!selectedKnowledge.value) {
    return;
  }

  const confirmed = window.confirm(`确认删除知识库 ${selectedKnowledge.value.name} 吗？`);
  if (!confirmed) {
    return;
  }

  try {
    await dbgptApi.deleteKnowledgeSpace(selectedKnowledge.value.name);
    knowledgeDetailOpen.value = false;
    await loadKnowledgeSpaces();
    message.success('知识库已删除');
  } catch (error) {
    message.error(error instanceof Error ? error.message : '删除知识库失败');
  }
};

const deleteKnowledgeDocument = async (docName: string) => {
  if (!selectedKnowledge.value) {
    return;
  }

  try {
    await dbgptApi.deleteKnowledgeDocument(selectedKnowledge.value.name, docName);
    await loadKnowledgeDocuments(selectedKnowledge.value.name);
    message.success('文档已删除');
  } catch (error) {
    message.error(error instanceof Error ? error.message : '删除文档失败');
  }
};

const syncKnowledgeDocument = async (docId: number) => {
  if (!selectedKnowledge.value) {
    return;
  }

  try {
    await dbgptApi.syncKnowledgeDocument(selectedKnowledge.value.name, [docId], DEFAULT_MODEL);
    await loadKnowledgeDocuments(selectedKnowledge.value.name);
    message.success('文档同步任务已提交');
  } catch (error) {
    message.error(error instanceof Error ? error.message : '同步文档失败');
  }
};

const copyExcelResult = async () => {
  const content = `${displayedExcelSummary.value}\n\n${displayedExcelCode.value}`.trim();
  if (!content) {
    return;
  }

  try {
    await navigator.clipboard.writeText(content);
    message.success('结果已复制');
  } catch {
    Modal.info({
      title: '复制失败',
      content: '当前环境不支持剪贴板写入。',
    });
  }
};

onMounted(() => {
  syncFavoriteIds();
  void loadKnowledgeSpaces();
  void loadDatasources();
  void loadScenes();
});
</script>

<template>
  <section class="workspace">
    <div v-if="isHome" :class="['page-home', { 'page-home--chat': hasHomeConversation }]">
      <div v-if="!hasHomeConversation" class="page-home__hero">
        <h1 class="page-home__title">你好，Zhang</h1>
        <div v-if="homeChatContext" class="dataset-chip dataset-chip--knowledge home-context-chip">
          <div class="dataset-chip__icon"><DatabaseOutlined /></div>
          <div class="dataset-chip__label">当前应用：{{ homeChatContext.title }}</div>
        </div>
        <input ref="homeAttachmentInput" class="composer__file-input" type="file" multiple @change="handleAttachmentChange('home', $event)" />
        <div class="composer composer--home">
          <textarea v-model="homeInput" class="composer__textarea" placeholder="一起开始创作吧"></textarea>
          <div v-if="homeAttachments.length" class="attachment-list">
            <div v-for="item in homeAttachments" :key="item.id" class="attachment-chip">
              <span class="attachment-chip__name">{{ item.name }}</span>
              <span class="attachment-chip__meta">{{ item.sizeLabel }} · {{ item.uploaded ? '已上传' : '待发送' }}</span>
              <button class="attachment-chip__remove" type="button" @click="removeAttachment('home', item.id)">
                <CloseOutlined />
              </button>
            </div>
          </div>
          <div class="composer__toolbar">
            <button class="composer__ghost" type="button" @click="openAttachmentPicker('home')">
              <PlusOutlined />
            </button>
            <button class="composer__thinking" type="button">
              <StarOutlined />
              <span>深度思考</span>
            </button>
            <button class="composer__send" type="button" @click="submitHomeQuestion">
              <SendOutlined />
            </button>
          </div>
        </div>

        <div v-if="homeMessages.length" class="conversation-area__content conversation-thread">
          <template v-for="item in homeMessages" :key="item.id">
            <div v-if="item.question" class="bubble bubble--user bubble--compact">{{ item.question }}</div>
            <div class="thread-answer-card">
              <div class="thread-answer-card__title">DB-GPT</div>
              <div class="thread-answer-card__body">{{ item.answer || '正在生成回答...' }}</div>
            </div>
          </template>
        </div>

        <div class="feature-grid">
          <button
            v-for="card in homeFeatureCards"
            :key="card.key"
            class="feature-card"
            type="button"
            @click="handleHomeCardClick(card.targetView)"
          >
            <div class="feature-card__title">{{ card.title }}</div>
            <div class="feature-card__desc">{{ card.description }}</div>
          </button>
        </div>
      </div>
      <div v-else class="chat-shell">
        <div class="chat-shell__header">
          <div>
            <div class="chat-shell__eyebrow">AI 对话</div>
            <h2 class="chat-shell__title">{{ homeConversationTitle }}</h2>
          </div>
          <div v-if="homeChatContext" class="dataset-chip dataset-chip--knowledge home-context-chip">
            <div class="dataset-chip__icon"><DatabaseOutlined /></div>
            <div class="dataset-chip__label">当前应用：{{ homeChatContext.title }}</div>
          </div>
        </div>

        <div class="chat-shell__body">
          <div class="message-list">
            <template v-for="item in homeMessages" :key="item.id">
              <div v-if="item.question" class="message-row message-row--user">
                <div class="message-bubble message-bubble--user">
                  <div class="message-bubble__label">你</div>
                  <div class="message-bubble__text">{{ item.question }}</div>
                </div>
              </div>
              <div class="message-row message-row--assistant">
                <div class="message-avatar">AI</div>
                <div class="message-bubble message-bubble--assistant">
                  <div class="message-bubble__label">DB-GPT</div>
                  <div class="message-bubble__text">{{ item.answer || '正在生成回答...' }}</div>
                </div>
              </div>
            </template>
          </div>
        </div>

        <input ref="homeAttachmentInput" class="composer__file-input" type="file" multiple @change="handleAttachmentChange('home', $event)" />
        <div class="composer composer--chat">
          <textarea v-model="homeInput" class="composer__textarea" placeholder="继续追问，或开始一个新问题"></textarea>
          <div v-if="homeAttachments.length" class="attachment-list">
            <div v-for="item in homeAttachments" :key="item.id" class="attachment-chip">
              <span class="attachment-chip__name">{{ item.name }}</span>
              <span class="attachment-chip__meta">{{ item.sizeLabel }} · {{ item.uploaded ? '已上传' : '待发送' }}</span>
              <button class="attachment-chip__remove" type="button" @click="removeAttachment('home', item.id)">
                <CloseOutlined />
              </button>
            </div>
          </div>
          <div class="composer__toolbar">
            <button class="composer__ghost" type="button" @click="openAttachmentPicker('home')">
              <PlusOutlined />
            </button>
            <button class="composer__thinking" type="button">
              <StarOutlined />
              <span>深度思考</span>
            </button>
            <button class="composer__send" type="button" @click="submitHomeQuestion">
              <SendOutlined />
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="isApps" class="page-section page-section--apps">
      <div class="page-toolbar">
        <h2 class="page-toolbar__title">应用管理</h2>
        <label class="search-field search-field--wide">
          <SearchOutlined />
          <input v-model="appSearch" type="text" placeholder="搜索应用程序" />
        </label>
      </div>

      <div class="app-tabs">
        <button
          v-for="tab in appTabs"
          :key="tab.key"
          :class="['app-tabs__item', { 'app-tabs__item--active': activeAppTab === tab.key }]"
          type="button"
          @click="activeAppTab = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>

      <div v-if="scenesLoading" class="state-panel">应用场景加载中...</div>
      <div v-else-if="scenesError" class="state-panel state-panel--error">{{ scenesError }}</div>
      <div v-else-if="filteredAppCards.length" class="app-grid">
        <article v-for="app in filteredAppCards" :key="app.id" class="app-card app-card--interactive" @click="openAppChat(app)">
          <div class="app-card__header">
            <div class="app-card__icon"></div>
            <div class="app-card__name">{{ app.name }}</div>
          </div>
          <p class="app-card__desc">{{ app.description }}</p>
          <div class="app-card__footer">
            <div class="app-card__tags">
              <span class="app-card__tag app-card__tag--status">{{ app.published === false ? '未发布' : '已发布' }}</span>
              <span class="app-card__tag">{{ app.language }}</span>
              <span class="app-card__tag">{{ app.type }}</span>
            </div>
            <div class="app-card__time">{{ app.updatedAt }}</div>
          </div>
        </article>
      </div>
      <div v-else class="state-panel">当前没有可用应用场景</div>
    </div>

    <div v-else-if="isKnowledgeList" class="page-section page-section--knowledge-list">
      <div class="page-toolbar">
        <h2 class="page-toolbar__title">知识库管理</h2>
        <button class="dark-button" type="button" @click="openKnowledgeCreate">
          <PlusOutlined />
          <span>新建知识库</span>
        </button>
      </div>

      <div v-if="knowledgeLoading" class="state-panel">知识库加载中...</div>
      <div v-else-if="knowledgeLoadError" class="state-panel state-panel--error">
        <span>{{ knowledgeLoadError }}</span>
        <button class="outline-button" type="button" @click="loadKnowledgeSpaces">重新加载</button>
      </div>
      <div v-else-if="knowledgeBaseCards.length" class="knowledge-grid">
        <article
          v-for="knowledge in knowledgeBaseCards"
          :key="knowledge.id"
          class="knowledge-card"
        >
          <div class="knowledge-card__head">
            <div class="knowledge-card__db-icon"></div>
            <div class="knowledge-card__name">{{ knowledge.name }}</div>
          </div>
          <div class="knowledge-card__desc">{{ knowledge.description }}</div>
          <div class="knowledge-card__foot">
            <span>{{ knowledge.updatedAt }}</span>
            <button class="knowledge-card__more" type="button" @click="openKnowledgeDetail(knowledge.id)">
              <EllipsisOutlined />
            </button>
          </div>
        </article>
      </div>
      <div v-else class="state-panel">
        <span>当前没有知识库，请先从后端创建后再进入该页面。</span>
        <button class="outline-button" type="button" @click="loadKnowledgeSpaces">刷新列表</button>
      </div>

      <div v-if="knowledgeCreateOpen" class="overlay">
        <div class="overlay__mask"></div>
        <div class="knowledge-modal">
          <div class="knowledge-modal__header">
            <div class="knowledge-modal__title">新建知识库</div>
            <button class="icon-button" type="button" @click="knowledgeCreateOpen = false">
              <CloseOutlined />
            </button>
          </div>

          <div class="knowledge-steps">
            <div class="knowledge-steps__item">
              <span :class="['knowledge-steps__circle', { 'knowledge-steps__circle--done': knowledgeCreateStep > 1, 'knowledge-steps__circle--active': knowledgeCreateStep === 1 }]">
                <CheckOutlined v-if="knowledgeCreateStep > 1" />
                <span v-else>1</span>
              </span>
              <span>知识库配置</span>
            </div>
            <span class="knowledge-steps__line"></span>
            <div class="knowledge-steps__item">
              <span :class="['knowledge-steps__circle', { 'knowledge-steps__circle--active': knowledgeCreateStep === 2 }]">2</span>
              <span>知识库类型</span>
            </div>
            <span class="knowledge-steps__line"></span>
            <div class="knowledge-steps__item">
              <span class="knowledge-steps__circle">3</span>
              <span>{{ knowledgeCreateStep === 1 ? '完成' : '切片' }}</span>
            </div>
          </div>

          <div v-if="knowledgeCreateStep === 1" class="form-grid">
            <label class="form-row">
              <span>知识库名称：</span>
              <input v-model="knowledgeCreateForm.name" type="text" placeholder="请输入内容" />
            </label>
            <label class="form-row">
              <span>存储类型：</span>
              <input v-model="knowledgeCreateForm.vectorType" type="text" placeholder="请输入内容" />
            </label>
            <label class="form-row">
              <span>领域类型：</span>
              <input v-model="knowledgeCreateForm.domainType" type="text" placeholder="请输入内容" />
            </label>
            <label class="form-row">
              <span>描述：</span>
              <input v-model="knowledgeCreateForm.desc" type="text" placeholder="请输入内容" />
            </label>
          </div>

          <div v-else class="form-grid form-grid--type">
            <div class="form-row form-row--top">
              <span>知识库类型：</span>
              <div class="knowledge-type-grid">
                <button
                  v-for="option in knowledgeTypeOptions"
                  :key="option.key"
                  :class="['knowledge-type-card', { 'knowledge-type-card--active': selectedKnowledgeType === option.key }]"
                  type="button"
                  @click="selectedKnowledgeType = option.key"
                >
                  <div class="knowledge-type-card__title">{{ option.label }}</div>
                  <div class="knowledge-type-card__desc">{{ option.description }}</div>
                </button>
              </div>
            </div>
            <label class="form-row">
              <span>名称：</span>
              <input v-model="knowledgeCreateForm.docName" type="text" placeholder="请输入内容" />
            </label>
            <div class="form-row form-row--upload">
              <span>上传文档：</span>
              <Upload :show-upload-list="false" :before-upload="beforeKnowledgeUpload">
                <div class="upload-panel">
                  <div class="upload-panel__dropzone">
                    <LoadingOutlined class="upload-panel__cloud" />
                    <span>单击或将文件拖拽到此区域上传</span>
                  </div>
                  <div v-if="knowledgeCreateForm.file" class="upload-file-row">
                    <FileTextOutlined />
                    <span>{{ knowledgeCreateForm.file.name }}</span>
                    <CheckCircleFilled class="upload-file-row__success" />
                  </div>
                </div>
              </Upload>
            </div>
          </div>

          <div class="knowledge-modal__actions">
            <button class="dark-button" type="button" @click="nextKnowledgeCreateStep">
              <span>{{ knowledgeCreateStep === 1 ? '下一步' : knowledgeCreateSubmitting ? '创建中...' : '创建知识库' }}</span>
            </button>
          </div>
        </div>
      </div>

      <div v-if="knowledgeDetailOpen && selectedKnowledge" class="overlay overlay--drawer">
        <div class="overlay__mask" @click="knowledgeDetailOpen = false"></div>
        <aside class="knowledge-drawer">
          <div class="knowledge-drawer__header">
            <div class="knowledge-drawer__title">知识库详情</div>
            <button class="icon-button" type="button" @click="knowledgeDetailOpen = false">
              <CloseOutlined />
            </button>
          </div>

          <div class="knowledge-drawer__hero">
            <div class="knowledge-card__db-icon"></div>
            <div>
              <div class="knowledge-drawer__name">{{ selectedKnowledge.name }}</div>
              <div class="knowledge-drawer__desc">{{ selectedKnowledge.description }}</div>
            </div>
            <div class="knowledge-drawer__hero-actions">
              <button class="icon-button" type="button" @click="showKnowledgeArguments"><EllipsisOutlined /></button>
              <button class="icon-button" type="button" @click="deleteKnowledgeSpace"><DeleteOutlined /></button>
            </div>
          </div>

          <div class="knowledge-drawer__toolbar">
            <button class="dark-button" type="button" @click="openKnowledgeCreate">
              <PlusOutlined />
              <span>新建知识库</span>
            </button>
            <button class="outline-button" type="button" @click="showKnowledgeArguments">Arguments</button>
          </div>

          <pre v-if="knowledgeArgumentsText" class="result-card__code">{{ knowledgeArgumentsText }}</pre>

          <div class="knowledge-drawer__docs">
            <div v-if="knowledgeDocumentsLoading" class="state-panel state-panel--inline">知识文档加载中...</div>
            <div v-else-if="knowledgeDocumentsError" class="state-panel state-panel--inline state-panel--error">{{ knowledgeDocumentsError }}</div>
            <article v-for="doc in knowledgeDocuments" :key="doc.id" class="doc-card">
              <div class="doc-card__head">
                <div class="doc-card__name">
                  {{ doc.doc_name }}
                  <EyeOutlined />
                </div>
                <div class="doc-card__actions">
                  <button class="icon-button" type="button" @click="deleteKnowledgeDocument(doc.doc_name)"><DeleteOutlined /></button>
                  <button class="icon-button" type="button" @click="syncKnowledgeDocument(doc.id)"><ReloadOutlined /></button>
                </div>
              </div>
              <div class="doc-card__meta">
                <div>
                  <span class="doc-card__meta-label">切片：</span>
                  <span>{{ doc.chunk_size || '--' }}</span>
                </div>
                <div>
                  <span class="doc-card__meta-label">上次同步时间：</span>
                  <span>{{ doc.last_sync || doc.gmt_modified || '--' }}</span>
                </div>
                <div>
                  <span class="doc-card__meta-label">状态：</span>
                  <span :class="['doc-card__status', `doc-card__status--${String(doc.status || 'finished').toLowerCase()}`]">{{ doc.status || 'FINISHED' }}</span>
                </div>
              </div>
            </article>
            <div v-if="!knowledgeDocumentsLoading && !knowledgeDocuments.length" class="state-panel state-panel--inline">当前知识库暂无文档</div>
          </div>
        </aside>
      </div>
    </div>

    <div v-else-if="isKnowledgeQa" class="page-section page-section--qa">
      <div class="switch-pill switch-pill--centered">
        <button
          :class="['switch-pill__item', { 'switch-pill__item--active': !isKnowledgeEdit }]"
          type="button"
          @click="switchKnowledgeMode('qa')"
        >
          知识库问答
        </button>
        <button
          :class="['switch-pill__item', { 'switch-pill__item--active': isKnowledgeEdit }]"
          type="button"
          @click="switchKnowledgeMode('edit')"
        >
          编辑
        </button>
      </div>

      <div :class="['split-layout', { 'split-layout--sidebar': showKnowledgeSidebar }]">
        <aside v-if="showKnowledgeSidebar" class="selection-panel">
          <div class="selection-panel__header">
            <div class="selection-panel__title">知识库</div>
            <button class="icon-button" type="button" @click="toggleKnowledgeSidebar"><ShrinkOutlined /></button>
          </div>
          <label class="search-field">
            <SearchOutlined />
            <input v-model="knowledgeSearch" type="text" placeholder="搜索知识库" />
          </label>
          <div v-if="knowledgeLoading" class="state-panel state-panel--inline">知识库加载中...</div>
          <div v-else-if="knowledgeLoadError" class="state-panel state-panel--inline state-panel--error">
            <span>{{ knowledgeLoadError }}</span>
            <button class="outline-button" type="button" @click="loadKnowledgeSpaces">重试</button>
          </div>
          <div v-else-if="knowledgeNodes.length" class="tree-list">
            <button
              v-for="node in knowledgeNodes"
              :key="node.id"
              :class="['tree-list__item', { 'tree-list__item--active': node.id === selectedKnowledgeNodeId }]"
              type="button"
              @click="selectKnowledgeNode(node.id)"
            >
              <span class="tree-list__caret">›</span>
              <span class="tree-list__icon tree-list__icon--knowledge"></span>
              <span class="tree-list__label">{{ node.label }}</span>
              <CheckOutlined v-if="node.id === selectedKnowledgeNodeId" class="tree-list__check" />
            </button>
          </div>
          <div v-else class="state-panel state-panel--inline">暂无可用知识库</div>
        </aside>

        <div class="conversation-area">
          <div v-if="showKnowledgeSide && !showKnowledgeSidebar" class="dataset-chip" @click="toggleKnowledgeSidebar">
            <div class="dataset-chip__icon"><DatabaseOutlined /></div>
            <div class="dataset-chip__label">展开知识库侧栏</div>
            <ShrinkOutlined />
          </div>
          <div class="conversation-area__content">
            <template v-if="props.view === 'knowledge-qa-chat'">
              <div class="chat-panel">
                <div class="chat-panel__header">
                  <div>
                    <div class="chat-shell__eyebrow">知识库问答</div>
                    <div class="chat-panel__title">{{ selectedKnowledge?.name || '请选择一个知识库' }}</div>
                  </div>
                  <div v-if="selectedKnowledge" class="dataset-chip dataset-chip--knowledge">
                    <div class="dataset-chip__icon"><DatabaseOutlined /></div>
                    <div class="dataset-chip__label">当前知识库：{{ selectedKnowledge.name }}</div>
                  </div>
                </div>

                <div v-if="hasKnowledgeConversation" class="message-list message-list--knowledge">
                  <template v-for="item in knowledgeMessages" :key="item.id">
                    <div v-if="item.question" class="message-row message-row--user">
                      <div class="message-bubble message-bubble--user">
                        <div class="message-bubble__label">你</div>
                        <div class="message-bubble__text">{{ item.question }}</div>
                      </div>
                    </div>
                    <div class="message-row message-row--assistant">
                      <div class="message-avatar message-avatar--knowledge">KB</div>
                      <div class="message-bubble message-bubble--assistant message-bubble--knowledge">
                        <div class="message-bubble__label">知识库回答</div>
                        <div class="message-bubble__text">{{ item.answer || '正在基于知识库检索并生成回答...' }}</div>
                      </div>
                    </div>
                  </template>
                </div>

                <div v-else class="qa-empty-state">
                  <div class="qa-empty-state__title">开始知识库问答</div>
                  <div class="qa-empty-state__desc">
                    {{ selectedKnowledge ? `当前将基于 ${selectedKnowledge.name} 检索并回答问题。` : '请先在左侧选择一个知识库。' }}
                  </div>
                </div>
              </div>
            </template>

            <div v-if="props.view === 'knowledge-qa-edit'" class="editor-board">
              <div class="editor-board__tabs">
                <button
                  v-for="tab in dataTabs"
                  :key="tab.key"
                  :class="['editor-board__tab', { 'editor-board__tab--active': activeDataTab === tab.key }]"
                  type="button"
                  @click="activeDataTab = tab.key"
                >
                  {{ tab.label }}
                </button>
              </div>
              <div class="editor-board__actions">
                <button type="button" @click="selectedKnowledge && loadKnowledgeDocuments(selectedKnowledge.name)"><PlayCircleFilled /> 运行</button>
                <button type="button" @click="showKnowledgeArguments"><SaveOutlined /> 保存</button>
              </div>
            </div>
          </div>

          <input ref="knowledgeAttachmentInput" class="composer__file-input" type="file" multiple @change="handleAttachmentChange('knowledge', $event)" />
          <div class="composer composer--bottom composer--chat composer--knowledge-chat">
            <textarea v-model="knowledgeInput" class="composer__textarea"></textarea>
            <div v-if="knowledgeAttachments.length" class="attachment-list">
              <div v-for="item in knowledgeAttachments" :key="item.id" class="attachment-chip">
                <span class="attachment-chip__name">{{ item.name }}</span>
                <span class="attachment-chip__meta">{{ item.sizeLabel }} · {{ item.uploaded ? '已上传' : '待发送' }}</span>
                <button class="attachment-chip__remove" type="button" @click="removeAttachment('knowledge', item.id)">
                  <CloseOutlined />
                </button>
              </div>
            </div>
            <div class="composer__toolbar">
              <button class="composer__ghost" type="button" @click="openAttachmentPicker('knowledge')"><PlusOutlined /></button>
              <button class="composer__thinking" type="button">
                <StarOutlined />
                <span>深度思考</span>
              </button>
              <button class="composer__send" type="button" @click="submitKnowledgeQuestion"><SendOutlined /></button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="isDataView" class="page-section page-section--data">
      <template v-if="props.view === 'data-empty'">
        <div class="data-empty">
          <h2 class="data-empty__title">Text to Data</h2>
          <div class="bubble bubble--user bubble--compact">{{ dataLastQuestion || '这个表中都有哪些高频销售清单不足的。' }}</div>
          <div class="composer composer--bottom composer--wide">
            <textarea v-model="dataInput" class="composer__textarea"></textarea>
            <div class="composer__toolbar">
              <button class="composer__ghost" type="button"><PlusOutlined /></button>
              <button class="composer__thinking" type="button">
                <StarOutlined />
                <span>深度思考</span>
              </button>
              <button class="composer__send" type="button" @click="submitDataQuestion"><SendOutlined /></button>
            </div>
          </div>
        </div>
      </template>

      <template v-else>
        <div :class="['split-layout', { 'split-layout--sidebar': showDataSide }]">
          <aside v-if="showDataSide" class="selection-panel selection-panel--database">
            <div class="selection-panel__header">
              <div class="selection-panel__title">数据库</div>
              <button class="icon-button" type="button" @click="collapseDataSide"><ShrinkOutlined /></button>
            </div>
            <label class="search-field">
              <SearchOutlined />
              <input v-model="dataSearch" type="text" placeholder="搜索数据集" />
            </label>
            <div v-if="dataSourcesLoading" class="state-panel state-panel--inline">数据源加载中...</div>
            <div v-else-if="dataSourcesError" class="state-panel state-panel--inline state-panel--error">{{ dataSourcesError }}</div>
            <div class="tree-group-list">
              <section v-for="group in filteredDatabaseTree" :key="group.id" class="tree-group-list__section">
                <div class="tree-group-list__title">{{ group.label }}</div>
                <div v-if="group.nodes.length" class="tree-list">
                  <button
                    v-for="node in group.nodes"
                    :key="node.id"
                    :class="['tree-list__item', { 'tree-list__item--active': node.id === selectedDatabaseNodeId }]"
                    type="button"
                    @click="selectDataNode(node.id)"
                  >
                    <span class="tree-list__caret">›</span>
                    <DatabaseOutlined class="tree-list__db-icon" />
                    <span class="tree-list__label">{{ node.label }}</span>
                    <CheckOutlined v-if="node.id === selectedDatabaseNodeId" class="tree-list__check" />
                  </button>
                </div>
              </section>
            </div>
          </aside>

          <div class="conversation-area conversation-area--data">
            <div v-if="props.view === 'data-chart'" class="dataset-chip" @click="expandDataSide">
              <div class="dataset-chip__icon"><DatabaseOutlined /></div>
              <div class="dataset-chip__label">数据库：{{ selectedDatabaseNode.label }}</div>
              <ShrinkOutlined />
            </div>

            <div class="conversation-area__content">
              <h2 v-if="props.view !== 'data-chart'" class="data-title">Text to Data</h2>
              <div class="bubble bubble--user bubble--compact">{{ dataLastQuestion || '这个表中都有哪些高频销售清单不足的。' }}</div>

              <div v-if="props.view === 'data-chart' || props.view === 'data-sidechart'" class="data-dashboard">
                <div v-if="props.view === 'data-sidechart'" class="composer__selected-tip composer__selected-tip--inline" @click="collapseDataSide">
                  <DatabaseOutlined />
                  <span>已选中一个数据集</span>
                </div>
                <section class="data-panel data-panel--wide">
                  <div class="data-panel__title">{{ dataInsightTitle }}</div>
                  <div class="stacked-chart">
                    <div class="stacked-chart__legend">
                      <span v-for="(color, index) in stackedColors" :key="color">
                        <i :style="{ background: color }"></i>
                        图例{{ String.fromCharCode(65 + index) }}
                      </span>
                    </div>
                    <div class="stacked-chart__body">
                      <div v-for="item in dataStackedBars" :key="item.label" class="stacked-chart__row">
                        <div class="stacked-chart__label">{{ item.label }}</div>
                        <div class="stacked-chart__bar">
                          <span
                            v-for="(value, index) in item.values"
                            :key="`${item.label}-${index}`"
                            class="stacked-chart__segment"
                            :style="{ width: `${(value / maxStackedTotal) * 100}%`, background: stackedColors[index] }"
                          ></span>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                <div class="data-insight-grid">
                  <section v-for="card in dataInsightCards" :key="card.id" class="data-panel">
                    <div class="data-panel__title data-panel__title--left">{{ card.title }}</div>
                    <div class="data-panel__desc">{{ card.description }}</div>

                    <div v-if="card.id === 'orders-1'" class="bar-chart">
                      <div class="bar-chart__legend">
                        <span><i style="background:#6a5ce6"></i>图例A</span>
                        <span><i style="background:#e84f98"></i>图例B</span>
                      </div>
                      <div class="bar-chart__body">
                        <div v-for="item in dataBarItems" :key="item.label" class="bar-chart__group">
                          <div class="bar-chart__bars">
                            <span class="bar-chart__bar bar-chart__bar--a" :style="{ height: barHeight(item.valueA) }"></span>
                            <span class="bar-chart__bar bar-chart__bar--b" :style="{ height: barHeight(item.valueB) }"></span>
                          </div>
                          <div class="bar-chart__label">{{ item.label }}</div>
                        </div>
                      </div>
                    </div>

                    <div v-else class="line-chart">
                      <div class="line-chart__legend">
                        <span><i style="background:#3f5bff"></i>图例A</span>
                        <span><i style="background:#ff4d8c"></i>图例B</span>
                        <span><i style="background:#29a4ff"></i>图例C</span>
                      </div>
                      <svg viewBox="0 0 400 240" class="line-chart__svg">
                        <polyline :points="linePoints('valueA')" class="line-chart__poly line-chart__poly--a" />
                        <polyline :points="linePoints('valueB')" class="line-chart__poly line-chart__poly--b" />
                        <polyline :points="linePoints('valueC')" class="line-chart__poly line-chart__poly--c" />
                      </svg>
                      <div class="line-chart__tooltip">
                        <div class="line-chart__tooltip-title">AAA</div>
                        <div>图例A <strong>999</strong></div>
                        <div>图例B <strong>999</strong></div>
                        <div>图例C <strong>999</strong></div>
                      </div>
                    </div>
                  </section>
                </div>
              </div>

              <div v-else-if="props.view === 'data-report'" class="data-report">
                <div class="composer__selected-tip composer__selected-tip--inline">
                  <DatabaseOutlined />
                  <span>已选中一个数据集</span>
                </div>
                <h3 class="data-report__title">高频销售商品清单（售出≥10笔，潜在低库存预警）</h3>
                <p class="data-report__summary">{{ displayedDataSummary }}</p>

                <div class="result-card">
                  <div class="result-card__header">
                    <div class="result-card__tabs">
                      <button :class="['result-card__tab', { 'result-card__tab--active': activeResultTab === 'data' }]" type="button" @click="activeResultTab = 'data'">数据</button>
                      <button :class="['result-card__tab', { 'result-card__tab--active': activeResultTab === 'code' }]" type="button" @click="activeResultTab = 'code'">代码</button>
                    </div>
                    <button class="icon-button" type="button" @click="dataResultCollapsed = !dataResultCollapsed"><ShrinkOutlined /></button>
                  </div>
                  <div v-show="!dataResultCollapsed" class="result-card__body">
                    <a-table
                      v-if="activeResultTab === 'data'"
                      :columns="dataTableColumns"
                      :data-source="displayedDataRows"
                      :pagination="false"
                      bordered
                      size="middle"
                    />
                    <pre v-else class="result-card__code">{{ displayedDataSql }}</pre>
                  </div>
                </div>
                <div class="result-card__actions">
                  <button type="button" @click="copyDataResult"><CopyOutlined /></button>
                  <button :class="{ 'result-card__action--active': isFavorited('data') }" type="button" @click="toggleFavoriteResult('data')"><StarOutlined /></button>
                </div>
              </div>
            </div>

            <input ref="dataAttachmentInput" class="composer__file-input" type="file" multiple @change="handleAttachmentChange('data', $event)" />
            <div class="composer composer--bottom composer--data" :class="{ 'composer--selected': showDataSide }">
              <div v-if="showDataSide" class="composer__selected-tip">
                <DatabaseOutlined />
                <span>已选中一个数据集</span>
              </div>
              <textarea v-model="dataInput" class="composer__textarea"></textarea>
              <div v-if="dataAttachments.length" class="attachment-list">
                <div v-for="item in dataAttachments" :key="item.id" class="attachment-chip">
                  <span class="attachment-chip__name">{{ item.name }}</span>
                  <span class="attachment-chip__meta">{{ item.sizeLabel }} · {{ item.uploaded ? '已上传' : '待发送' }}</span>
                  <button class="attachment-chip__remove" type="button" @click="removeAttachment('data', item.id)">
                    <CloseOutlined />
                  </button>
                </div>
              </div>
              <div class="composer__toolbar">
                <button class="composer__ghost" type="button" @click="openAttachmentPicker('data')"><PlusOutlined /></button>
                <button class="composer__thinking" type="button">
                  <StarOutlined />
                  <span>深度思考</span>
                </button>
                <button class="composer__send" type="button" @click="submitDataQuestion"><SendOutlined /></button>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>

    <div v-else-if="isExcelView" class="page-section page-section--excel">
      <div class="excel-header">{{ currentExcel.title }}</div>
      <div class="excel-stage">
        <div class="excel-stage__right">
          <div class="file-bubble">
            <div class="file-bubble__icon">X</div>
            <div>
              <div class="file-bubble__name">{{ uploadedExcel.name }}</div>
              <div class="file-bubble__meta">{{ uploadedExcel.sizeLabel }}</div>
            </div>
          </div>
          <div class="bubble bubble--user bubble--small">{{ currentExcel.userPrompt }}</div>
        </div>

        <div class="assistant-status">
          <span class="assistant-status__spinner"></span>
          <span class="assistant-status__title">{{ currentExcel.loadingTitle }}</span>
          <span class="assistant-status__caret">⌄</span>
          <span class="assistant-status__suffix">{{ currentExcel.loadingSuffix }}</span>
        </div>

        <div v-if="props.view === 'excel-result'" class="data-report data-report--excel">
          <p class="data-report__summary">{{ displayedExcelSummary }}</p>
          <div class="result-card">
            <div class="result-card__header">
              <div class="result-card__tabs">
                <button :class="['result-card__tab', { 'result-card__tab--active': activeResultTab === 'data' }]" type="button" @click="activeResultTab = 'data'">数据</button>
                <button :class="['result-card__tab', { 'result-card__tab--active': activeResultTab === 'code' }]" type="button" @click="activeResultTab = 'code'">代码</button>
              </div>
              <button class="icon-button" type="button" @click="excelResultCollapsed = !excelResultCollapsed"><ShrinkOutlined /></button>
            </div>
            <div v-show="!excelResultCollapsed" class="result-card__body">
              <a-table
                v-if="activeResultTab === 'data'"
                :columns="excelTableColumns"
                :data-source="displayedExcelRows"
                :pagination="false"
                bordered
                size="middle"
              />
              <pre v-else class="result-card__code">{{ displayedExcelCode }}</pre>
            </div>
          </div>
          <div class="result-card__actions">
            <button type="button" @click="submitExcelQuestion"><ReloadOutlined /></button>
            <button type="button" @click="copyExcelResult"><CopyOutlined /></button>
            <button :class="{ 'result-card__action--active': isFavorited('excel') }" type="button" @click="toggleFavoriteResult('excel')"><StarOutlined /></button>
          </div>
        </div>
      </div>

      <div class="composer composer--bottom composer--wide">
        <input ref="excelAttachmentInput" class="composer__file-input" type="file" accept=".xlsx,.xls,.csv" @change="handleExcelAttachmentChange" />
        <Upload :show-upload-list="false" :before-upload="beforeExcelUpload">
          <div class="composer__upload">
            <PlusOutlined />
            <span>请上传excel文件</span>
          </div>
        </Upload>
        <textarea v-model="excelInput" class="composer__textarea"></textarea>
        <div class="composer__toolbar">
          <button class="composer__ghost" type="button" @click="openAttachmentPicker('excel')"><PlusOutlined /></button>
          <button class="composer__thinking" type="button">
            <StarOutlined />
            <span>深度思考</span>
          </button>
          <button class="composer__send" type="button" @click="showExcelResult"><SendOutlined /></button>
        </div>
      </div>
    </div>
  </section>
</template>
