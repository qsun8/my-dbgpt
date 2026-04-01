<script setup lang="ts">
import type { Component } from 'vue';
import type { HistoryItem, SidebarNavItem } from '../types/chat';

type NavItemWithIcon = SidebarNavItem & {
  icon: Component;
};

const props = defineProps<{
  navItems: NavItemWithIcon[];
  historyItems: HistoryItem[];
  historyLoading?: boolean;
  historyError?: string;
  activeHistoryId: string;
  activeNavKey: SidebarNavItem['key'];
}>();

const emit = defineEmits<{
  'select-history': [id: string];
  'start-new': [];
  'select-nav': [key: SidebarNavItem['key']];
}>();

const getHistoryToneClass = (tone: HistoryItem['iconTone']) => ({
  'sidebar-history__icon--ai': tone === 'ai',
  'sidebar-history__icon--doc': tone === 'doc',
  'sidebar-history__icon--db': tone === 'db',
});
</script>

<template>
  <aside class="sidebar">
    <div>
      <div class="sidebar__brand-row">
        <div class="sidebar__brand">
          <span class="sidebar__brand-mark"></span>
          <span class="sidebar__brand-text">GPT</span>
        </div>
        <button class="sidebar__collapse" type="button">
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>

      <a-button class="sidebar__new-chat" block @click="emit('start-new')">
        <template #icon>
          <span class="sidebar__new-chat-icon">＋</span>
        </template>
        新对话
      </a-button>

      <nav class="sidebar__nav">
        <button
          v-for="item in props.navItems"
          :key="item.key"
          :class="['sidebar__nav-item', { 'sidebar__nav-item--active': item.key === props.activeNavKey }]"
          type="button"
          @click="emit('select-nav', item.key)"
        >
          <component :is="item.icon" class="sidebar__nav-icon" />
          <span>{{ item.label }}</span>
        </button>
      </nav>

      <div class="sidebar__divider"></div>

      <div class="sidebar__section-title">历史记录</div>

      <div v-if="props.historyItems.length" class="sidebar__history-list">
        <button
          v-for="item in props.historyItems"
          :key="item.id"
          :class="[
            'sidebar-history',
            { 'sidebar-history--active': item.id === props.activeHistoryId },
            { 'sidebar-history--disabled': item.disabled },
          ]"
          type="button"
          @click="emit('select-history', item.id)"
        >
          <span :class="['sidebar-history__icon', getHistoryToneClass(item.iconTone)]"></span>
          <span class="sidebar-history__title">{{ item.title }}</span>
        </button>
      </div>
      <div v-else class="sidebar__history-state">
        {{ props.historyLoading ? '历史记录加载中...' : props.historyError || '暂无历史记录' }}
      </div>
    </div>

    <div class="sidebar__footer">
      <div class="sidebar-user">
        <span class="sidebar-user__avatar">Z</span>
        <span class="sidebar-user__name">Zhang</span>
      </div>
      <div class="sidebar__footer-handle"></div>
    </div>
  </aside>
</template>