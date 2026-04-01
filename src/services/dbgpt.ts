import type {
  ChatHistoryMessage,
  DialoguePayload,
  DialogueListItem,
  DialogueResponse,
  KnowledgeSpaceItem,
  UploadExcelPayload,
  V1ChatPayload,
  V2ChatPayload,
} from '../types/chat';
import { request } from './http';

export const dbgptApi = {
  createDialogue(payload: DialoguePayload) {
    const body = {
      chat_mode: payload.chat_mode,
      ...(payload.model ? { model: payload.model } : {}),
      ...(payload.user_name ? { user_name: payload.user_name } : {}),
      ...(payload.sys_code ? { sys_code: payload.sys_code } : {}),
      ...(payload.app_code ? { app_code: payload.app_code } : {}),
    };

    return request<DialogueResponse>(
      '/api/v1/chat/dialogue/new',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      },
      {
        chat_mode: payload.chat_mode,
        model_name: payload.model,
      },
    );
  },

  getDialogueList() {
    return request<DialogueListItem[]>('/api/v1/chat/dialogue/list', {
      method: 'GET',
    });
  },

  getChatHistory(convUid: string) {
    return request<ChatHistoryMessage[]>('/api/v1/chat/dialogue/messages/history', {
      method: 'GET',
    }, {
      con_uid: convUid,
    });
  },

  getKnowledgeSpaces(data: Record<string, unknown> = {}) {
    return request<KnowledgeSpaceItem[]>('/knowledge/space/list', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
  },

  uploadExcel(payload: UploadExcelPayload) {
    const formData = new FormData();

    payload.files.forEach((file) => {
      formData.append('doc_files', file);
    });

    return request<unknown>(
      '/api/v1/resource/file/upload',
      {
        method: 'POST',
        body: formData,
      },
      {
        conv_uid: payload.conv_uid,
        chat_mode: payload.chat_mode,
        model_name: payload.model_name,
        user_name: payload.user_name,
        sys_code: payload.sys_code,
        temperature: payload.temperature,
        max_new_tokens: payload.max_new_tokens,
      },
    );
  },

  chatCompletionV1(payload: V1ChatPayload) {
    return request<unknown>('/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  },

  chatCompletionV2(payload: V2ChatPayload) {
    return request<unknown>('/api/v2/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  },
};