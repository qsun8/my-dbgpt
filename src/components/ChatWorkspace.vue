<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { Upload } from 'ant-design-vue';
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
  appCards,
  appTabs,
  dataBarItems,
  dataInsightCards,
  dataInsightTitle,
  dataLinePoints,
  dataReportSummary,
  dataStackedBars,
  dataTabs,
  databaseTree,
  excelScenarios,
  homeFeatureCards,
  knowledgeDocs,
  knowledgeTypeOptions,
  resultTableRows,
} from '../mock/chat';
import { dbgptApi } from '../services/dbgpt';
import type { KnowledgeBaseCard, KnowledgeSpaceItem, LinePoint, PageView, ResultTableRow, TreeNode } from '../types/chat';

const props = defineProps<{
  view: PageView;
}>();

const emit = defineEmits<{
  navigate: [view: PageView];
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
const knowledgeBaseCards = ref<KnowledgeBaseCard[]>([]);
const knowledgeLoading = ref(false);
const knowledgeLoadError = ref('');
const selectedKnowledgeId = ref('');
const selectedKnowledgeNodeId = ref('');
const selectedDatabaseNodeId = ref(databaseTree[1].nodes.find((item) => item.checked)?.id ?? databaseTree[1].nodes[0].id);
const uploadedExcel = ref(excelScenarios.loading.file);

watch(
  () => props.view,
  (view) => {
    if (view !== 'knowledge-list') {
      knowledgeCreateOpen.value = false;
      knowledgeDetailOpen.value = false;
    }

    if (view === 'excel-loading') {
      uploadedExcel.value = excelScenarios.loading.file;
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
const currentExcel = computed(() => (props.view === 'excel-result' ? excelScenarios.result : excelScenarios.loading));
const knowledgeNodes = computed<TreeNode[]>(() =>
  knowledgeBaseCards.value.map((item) => ({
    id: item.id,
    label: item.name,
  })),
);
const selectedKnowledge = computed(
  () => knowledgeBaseCards.value.find((item) => item.id === selectedKnowledgeId.value) ?? null,
);
const selectedDatabaseNode = computed<TreeNode>(
  () => databaseTree[1].nodes.find((item) => item.id === selectedDatabaseNodeId.value) ?? databaseTree[1].nodes[0],
);

const mapKnowledgeSpace = (item: KnowledgeSpaceItem): KnowledgeBaseCard => ({
  id: item.id || item.name,
  name: item.name,
  description: item.desc || '暂无描述',
  updatedAt: item.gmt_modified || item.gmt_created || '--',
});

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

const tableColumns = [
  { title: '排名', dataIndex: 'rank', key: 'rank' },
  { title: '完成率', dataIndex: 'completionRate', key: 'completionRate' },
  { title: '状态', dataIndex: 'status', key: 'status' },
];

const excelTableRows = computed<ResultTableRow[]>(() => currentExcel.value.resultTableRows ?? resultTableRows);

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

const beforeExcelUpload: UploadProps['beforeUpload'] = (file) => {
  if (!/\.(xlsx|xls|csv)$/i.test(file.name)) {
    return Upload.LIST_IGNORE;
  }

  const size = file.size < 1024 ? `${file.size}b` : `${Math.round(file.size / 1024)}k`;
  uploadedExcel.value = {
    name: file.name,
    sizeLabel: size,
  };
  return false;
};

const openKnowledgeCreate = () => {
  knowledgeCreateStep.value = 1;
  knowledgeCreateOpen.value = true;
};

const nextKnowledgeCreateStep = () => {
  if (knowledgeCreateStep.value === 1) {
    knowledgeCreateStep.value = 2;
    return;
  }

  knowledgeCreateOpen.value = false;
};

const openKnowledgeDetail = (id: string) => {
  if (!knowledgeBaseCards.value.some((item) => item.id === id)) {
    return;
  }

  selectedKnowledgeId.value = id;
  knowledgeDetailOpen.value = true;
};

const selectKnowledgeNode = (id: string) => {
  selectedKnowledgeNodeId.value = id;
  emit('navigate', 'knowledge-qa-chat');
};

const switchKnowledgeMode = (mode: 'qa' | 'edit') => {
  emit('navigate', mode === 'qa' ? 'knowledge-qa-chat' : 'knowledge-qa-edit');
};

const selectDataNode = (id: string) => {
  selectedDatabaseNodeId.value = id;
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

const showExcelResult = () => {
  emit('navigate', 'excel-result');
};

const handleHomeCardClick = (view: PageView) => {
  emit('navigate', view);
};

onMounted(() => {
  void loadKnowledgeSpaces();
});
</script>

<template>
  <section class="workspace">
    <div v-if="isHome" class="page-home">
      <div class="page-home__hero">
        <h1 class="page-home__title">你好，Zhang</h1>
        <div class="composer composer--home">
          <textarea v-model="homeInput" class="composer__textarea" placeholder="一起开始创作吧"></textarea>
          <div class="composer__toolbar">
            <button class="composer__ghost" type="button">
              <PlusOutlined />
            </button>
            <button class="composer__thinking" type="button">
              <StarOutlined />
              <span>深度思考</span>
            </button>
            <button class="composer__send" type="button">
              <SendOutlined />
            </button>
          </div>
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

      <div class="app-grid">
        <article v-for="app in appCards" :key="app.id" class="app-card">
          <div class="app-card__header">
            <div class="app-card__icon"></div>
            <div class="app-card__name">{{ app.name }}</div>
          </div>
          <p class="app-card__desc">{{ app.description }}</p>
          <div class="app-card__footer">
            <div class="app-card__tags">
              <span class="app-card__tag app-card__tag--status">已发布</span>
              <span class="app-card__tag">{{ app.language }}</span>
              <span class="app-card__tag">{{ app.type }}</span>
            </div>
            <div class="app-card__time">{{ app.updatedAt }}</div>
          </div>
        </article>
      </div>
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
              <input type="text" placeholder="请输入内容" />
            </label>
            <label class="form-row">
              <span>存储类型：</span>
              <input type="text" placeholder="请输入内容" />
            </label>
            <label class="form-row">
              <span>领域类型：</span>
              <input type="text" placeholder="请输入内容" />
            </label>
            <label class="form-row">
              <span>描述：</span>
              <input type="text" placeholder="请输入内容" />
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
              <input type="text" placeholder="请输入内容" />
            </label>
            <div class="form-row form-row--upload">
              <span>上传文档：</span>
              <div class="upload-panel">
                <div class="upload-panel__dropzone">
                  <LoadingOutlined class="upload-panel__cloud" />
                  <span>单击或将文件拖拽到此区域上传</span>
                </div>
                <div class="upload-file-row">
                  <FileTextOutlined />
                  <span>file_name.ppt</span>
                  <CheckCircleFilled class="upload-file-row__success" />
                </div>
                <div class="upload-file-row upload-file-row--progress">
                  <FileTextOutlined />
                  <span>file_name.ppt</span>
                  <span class="upload-file-row__percent">60%</span>
                </div>
                <div class="upload-file-progress">
                  <span class="upload-file-progress__bar"></span>
                </div>
              </div>
            </div>
          </div>

          <div class="knowledge-modal__actions">
            <button class="dark-button" type="button" @click="nextKnowledgeCreateStep">
              <span>下一步</span>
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
              <button class="icon-button" type="button"><EllipsisOutlined /></button>
              <button class="icon-button" type="button"><DeleteOutlined /></button>
            </div>
          </div>

          <div class="knowledge-drawer__toolbar">
            <button class="dark-button" type="button">
              <PlusOutlined />
              <span>新建知识库</span>
            </button>
            <button class="outline-button" type="button">Arguments</button>
          </div>

          <div class="knowledge-drawer__docs">
            <article v-for="doc in knowledgeDocs" :key="doc.id" class="doc-card">
              <div class="doc-card__head">
                <div class="doc-card__name">
                  {{ doc.name }}
                  <EyeOutlined />
                </div>
                <div class="doc-card__actions">
                  <button class="icon-button" type="button"><DeleteOutlined /></button>
                  <button class="icon-button" type="button"><ReloadOutlined /></button>
                </div>
              </div>
              <div class="doc-card__meta">
                <div>
                  <span class="doc-card__meta-label">切片：</span>
                  <span>{{ doc.chunks }}</span>
                </div>
                <div>
                  <span class="doc-card__meta-label">上次同步时间：</span>
                  <span>{{ doc.lastSyncTime }}</span>
                </div>
                <div>
                  <span class="doc-card__meta-label">状态：</span>
                  <span :class="['doc-card__status', `doc-card__status--${doc.status.toLowerCase()}`]">{{ doc.status }}</span>
                </div>
              </div>
            </article>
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

      <div :class="['split-layout', { 'split-layout--sidebar': showKnowledgeSide }]">
        <aside v-if="showKnowledgeSide" class="selection-panel">
          <div class="selection-panel__header">
            <div class="selection-panel__title">知识库</div>
            <ShrinkOutlined />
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
          <div class="conversation-area__content">
            <div v-if="props.view === 'knowledge-qa-chat'" class="bubble bubble--user bubble--compact">
              这个表中都有哪些高频销售清单不足的。
            </div>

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
                <button type="button"><PlayCircleFilled /> 运行</button>
                <button type="button"><SaveOutlined /> 保存</button>
              </div>
            </div>
          </div>

          <div class="composer composer--bottom">
            <textarea v-model="knowledgeInput" class="composer__textarea"></textarea>
            <div class="composer__toolbar">
              <button class="composer__ghost" type="button"><PlusOutlined /></button>
              <button class="composer__thinking" type="button">
                <StarOutlined />
                <span>深度思考</span>
              </button>
              <button class="composer__send" type="button"><SendOutlined /></button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="isDataView" class="page-section page-section--data">
      <template v-if="props.view === 'data-empty'">
        <div class="data-empty">
          <h2 class="data-empty__title">Text to Data</h2>
          <div class="bubble bubble--user bubble--compact">这个表中都有哪些高频销售清单不足的。</div>
          <div class="composer composer--bottom composer--wide">
            <textarea v-model="dataInput" class="composer__textarea"></textarea>
            <div class="composer__toolbar">
              <button class="composer__ghost" type="button"><PlusOutlined /></button>
              <button class="composer__thinking" type="button">
                <StarOutlined />
                <span>深度思考</span>
              </button>
              <button class="composer__send" type="button" @click="emit('navigate', 'data-chart')"><SendOutlined /></button>
            </div>
          </div>
        </div>
      </template>

      <template v-else>
        <div :class="['split-layout', { 'split-layout--sidebar': showDataSide }]">
          <aside v-if="showDataSide" class="selection-panel selection-panel--database">
            <div class="selection-panel__header">
              <div class="selection-panel__title">数据库</div>
              <ShrinkOutlined />
            </div>
            <label class="search-field">
              <SearchOutlined />
              <input v-model="dataSearch" type="text" placeholder="搜索数据集" />
            </label>
            <div class="tree-group-list">
              <section v-for="group in databaseTree" :key="group.id" class="tree-group-list__section">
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
              <div class="bubble bubble--user bubble--compact">这个表中都有哪些高频销售清单不足的。</div>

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
                <p class="data-report__summary">{{ dataReportSummary }}</p>

                <div class="result-card">
                  <div class="result-card__header">
                    <div class="result-card__tabs">
                      <button :class="['result-card__tab', { 'result-card__tab--active': activeResultTab === 'data' }]" type="button" @click="activeResultTab = 'data'">数据</button>
                      <button :class="['result-card__tab', { 'result-card__tab--active': activeResultTab === 'code' }]" type="button" @click="activeResultTab = 'code'">代码</button>
                    </div>
                    <button class="icon-button" type="button"><ShrinkOutlined /></button>
                  </div>
                  <div class="result-card__body">
                    <a-table
                      v-if="activeResultTab === 'data'"
                      :columns="tableColumns"
                      :data-source="resultTableRows"
                      :pagination="false"
                      bordered
                      size="middle"
                    />
                    <pre v-else class="result-card__code">SELECT article, COUNT(*) AS sale_count, MAX(discount_price) AS max_discount_price, staff_user_name
FROM sale_record_product
GROUP BY article, staff_user_name
HAVING COUNT(*) >= 10
ORDER BY sale_count DESC;</pre>
                  </div>
                </div>
              </div>
            </div>

            <div class="composer composer--bottom composer--data" :class="{ 'composer--selected': showDataSide }">
              <div v-if="showDataSide" class="composer__selected-tip">
                <DatabaseOutlined />
                <span>已选中一个数据集</span>
              </div>
              <textarea v-model="dataInput" class="composer__textarea"></textarea>
              <div class="composer__toolbar">
                <button class="composer__ghost" type="button"><PlusOutlined /></button>
                <button class="composer__thinking" type="button">
                  <StarOutlined />
                  <span>深度思考</span>
                </button>
                <button class="composer__send" type="button" @click="showDataReport"><SendOutlined /></button>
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
          <p class="data-report__summary">{{ currentExcel.resultSummary }}</p>
          <div class="result-card">
            <div class="result-card__header">
              <div class="result-card__tabs">
                <button :class="['result-card__tab', { 'result-card__tab--active': activeResultTab === 'data' }]" type="button" @click="activeResultTab = 'data'">数据</button>
                <button :class="['result-card__tab', { 'result-card__tab--active': activeResultTab === 'code' }]" type="button" @click="activeResultTab = 'code'">代码</button>
              </div>
              <button class="icon-button" type="button"><ShrinkOutlined /></button>
            </div>
            <div class="result-card__body">
              <a-table
                v-if="activeResultTab === 'data'"
                :columns="tableColumns"
                :data-source="excelTableRows"
                :pagination="false"
                bordered
                size="middle"
              />
              <pre v-else class="result-card__code">{{ currentExcel.resultCode }}</pre>
            </div>
          </div>
          <div class="result-card__actions">
            <button type="button"><ReloadOutlined /></button>
            <button type="button"><CopyOutlined /></button>
            <button type="button"><StarOutlined /></button>
          </div>
        </div>
      </div>

      <div class="composer composer--bottom composer--wide">
        <Upload :show-upload-list="false" :before-upload="beforeExcelUpload">
          <div class="composer__upload">
            <PlusOutlined />
            <span>请上传excel文件</span>
          </div>
        </Upload>
        <textarea v-model="excelInput" class="composer__textarea"></textarea>
        <div class="composer__toolbar">
          <button class="composer__ghost" type="button"><PlusOutlined /></button>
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
