<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  AppstoreOutlined,
  DatabaseOutlined,
  FileTextOutlined,
  MessageOutlined,
} from '@ant-design/icons-vue';
import AppSidebar from './components/AppSidebar.vue';
import ChatWorkspace from './components/ChatWorkspace.vue';
import { defaultView, sidebarNavItems } from './mock/chat';
import { dbgptApi } from './services/dbgpt';
import type { DialogueListItem, HistoryItem, PageView, SidebarNavItem } from './types/chat';

type HistoryUpdatePayload = {
  conversationId?: string;
  view?: PageView;
};

const currentView = ref<PageView>(defaultView);
const activeHistoryId = ref('');
const historyItems = ref<HistoryItem[]>([]);
const historyLoading = ref(false);
const historyError = ref('');

const selectedHistory = computed(() => {
  return historyItems.value.find((item) => item.id === activeHistoryId.value) ?? null;
});

const navItems = [
  { ...sidebarNavItems[0], icon: MessageOutlined },
  { ...sidebarNavItems[1], icon: AppstoreOutlined },
  { ...sidebarNavItems[2], icon: FileTextOutlined },
  { ...sidebarNavItems[3], icon: DatabaseOutlined },
];

const viewToNavMap: Record<PageView, SidebarNavItem['key']> = {
  home: 'online',
  apps: 'apps',
  'knowledge-list': 'knowledge',
  'knowledge-qa-empty': 'online',
  'knowledge-qa-chat': 'online',
  'knowledge-qa-edit': 'online',
  'data-empty': 'datasets',
  'data-chart': 'datasets',
  'data-sidechart': 'datasets',
  'data-report': 'datasets',
  'excel-loading': 'online',
  'excel-result': 'online',
};

const activeNavKey = computed(() => viewToNavMap[currentView.value]);

const truncateTitle = (value: string) => {
  const normalized = value.replace(/\s+/g, ' ').trim();

  if (!normalized) {
    return '新的对话';
  }

  return normalized.length > 16 ? `${normalized.slice(0, 16)}...` : normalized;
};

const mapDialogueToView = (chatMode: string): PageView => {
  const normalizedMode = chatMode.toLowerCase();

  if (normalizedMode.includes('excel')) {
    return 'excel-result';
  }

  if (normalizedMode.includes('knowledge')) {
    return 'knowledge-qa-chat';
  }

  if (normalizedMode.includes('db') || normalizedMode.includes('data') || normalizedMode.includes('dashboard')) {
    return 'data-sidechart';
  }

  return 'home';
};

const mapDialogueToTone = (chatMode: string): HistoryItem['iconTone'] => {
  const normalizedMode = chatMode.toLowerCase();

  if (normalizedMode.includes('knowledge')) {
    return 'db';
  }

  if (normalizedMode.includes('db') || normalizedMode.includes('data')) {
    return 'ai';
  }

  return 'doc';
};

const getDialogueTitle = (item: DialogueListItem) => {
  if (typeof item.user_input === 'string') {
    return truncateTitle(item.user_input);
  }

  if (item.chat_mode.toLowerCase().includes('knowledge')) {
    return '知识库问答';
  }

  if (item.chat_mode.toLowerCase().includes('excel')) {
    return '分析Excel文档';
  }

  if (item.chat_mode.toLowerCase().includes('db') || item.chat_mode.toLowerCase().includes('data')) {
    return '数据分析会话';
  }

  return '新的对话';
};

const loadDialogues = async () => {
  historyLoading.value = true;
  historyError.value = '';

  try {
    const dialogues = await dbgptApi.getDialogueList();

    historyItems.value = [...dialogues]
      .sort((left, right) => {
        const rightTime = new Date(right.gmt_modified ?? right.gmt_created ?? 0).getTime();
        const leftTime = new Date(left.gmt_modified ?? left.gmt_created ?? 0).getTime();
        return rightTime - leftTime;
      })
      .map((item) => ({
        id: item.conv_uid,
        title: getDialogueTitle(item),
        iconTone: mapDialogueToTone(item.chat_mode),
        targetView: mapDialogueToView(item.chat_mode),
        chatMode: item.chat_mode,
        appCode: item.app_code,
      }));

    if (activeHistoryId.value && !historyItems.value.some((item) => item.id === activeHistoryId.value)) {
      activeHistoryId.value = '';
    }
  } catch (error) {
    historyItems.value = [];
    historyError.value = error instanceof Error ? error.message : '历史记录加载失败';
  } finally {
    historyLoading.value = false;
  }
};

const selectHistory = (id: string) => {
  const target = historyItems.value.find((item) => item.id === id);

  if (!target) {
    return;
  }

  activeHistoryId.value = id;
  currentView.value = target.targetView;
};

const startNew = () => {
  currentView.value = 'home';
  activeHistoryId.value = '';
};

const selectNav = (key: SidebarNavItem['key']) => {
  const target = sidebarNavItems.find((item) => item.key === key);

  if (!target) {
    return;
  }

  currentView.value = target.targetView;
};

const navigate = (view: PageView) => {
  currentView.value = view;
};

const handleHistoryUpdated = async (payload?: HistoryUpdatePayload) => {
  if (payload?.view) {
    currentView.value = payload.view;
  }

  if (payload?.conversationId) {
    activeHistoryId.value = payload.conversationId;
  }

  await loadDialogues();
};

onMounted(() => {
  void loadDialogues();
});
</script>

<template>
  <main class="app-shell">
    <AppSidebar
      :nav-items="navItems"
      :history-items="historyItems"
      :history-loading="historyLoading"
      :history-error="historyError"
      :active-history-id="activeHistoryId"
      :active-nav-key="activeNavKey"
      @select-history="selectHistory"
      @select-nav="selectNav"
      @start-new="startNew"
    />
    <ChatWorkspace
      :view="currentView"
      :conversation-id="activeHistoryId"
      :history-chat-mode="selectedHistory?.chatMode"
      :history-app-code="selectedHistory?.appCode"
      :history-title="selectedHistory?.title"
      @navigate="navigate"
      @history-updated="handleHistoryUpdated"
    />
  </main>
</template>