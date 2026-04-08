import type {
  AppListResponse,
  ChatCompletionResponse,
  ChatHistoryMessage,
  DatasourceItem,
  DialoguePayload,
  DialogueListItem,
  DialogueResponse,
  KnowledgeDocumentList,
  KnowledgeSpaceItem,
  SceneResponse,
  UploadExcelPayload,
  UploadResourcePayload,
  V1ChatPayload,
  V2ChatPayload,
} from '../types/chat';
import { request, requestEventStream } from './http';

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

  getDialogueScenes() {
    return request<SceneResponse[]>('/api/v1/chat/dialogue/scenes', {
      method: 'POST',
    });
  },

  getAppList(data: Record<string, unknown> = { page: 1, page_size: 24 }) {
    const page = Number(data.page ?? 1);
    const pageSize = Number(data.page_size ?? 24);

    return request<AppListResponse>(`/api/v1/app/list?page=${page}&page_size=${pageSize}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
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

  createKnowledgeSpace(payload: {
    name: string;
    vector_type: string;
    domain_type: string;
    desc: string;
    owner?: string;
  }) {
    return request<unknown>('/knowledge/space/add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  },

  deleteKnowledgeSpace(name: string) {
    return request<unknown>('/knowledge/space/delete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name }),
    });
  },

  getKnowledgeArguments(spaceId: string) {
    return request<Record<string, unknown>>(`/knowledge/${spaceId}/arguments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });
  },

  getKnowledgeDocuments(spaceName: string, data: Record<string, unknown> = { page: 1, page_size: 20 }) {
    return request<KnowledgeDocumentList>(`/knowledge/${spaceName}/document/list`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
  },

  uploadKnowledgeDocument(spaceName: string, payload: { doc_name: string; doc_type: string; file: File }) {
    const formData = new FormData();
    formData.append('doc_name', payload.doc_name);
    formData.append('doc_type', payload.doc_type);
    formData.append('doc_file', payload.file);

    return request<unknown>(`/knowledge/${spaceName}/document/upload`, {
      method: 'POST',
      body: formData,
    });
  },

  deleteKnowledgeDocument(spaceName: string, doc_name: string) {
    return request<unknown>(`/knowledge/${spaceName}/document/delete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ doc_name }),
    });
  },

  syncKnowledgeDocument(spaceName: string, docIds: number[], modelName?: string) {
    return request<unknown>(`/knowledge/${spaceName}/document/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ doc_ids: docIds, ...(modelName ? { model_name: modelName } : {}) }),
    });
  },

  getDatasourceList() {
    return request<DatasourceItem[]>('/api/v2/serve/datasources', {
      method: 'GET',
    });
  },

  getModelTypes() {
    return request<string[]>('/api/v1/model/types', {
      method: 'GET',
    });
  },

  uploadResource(payload: UploadResourcePayload) {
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

  uploadExcel(payload: UploadExcelPayload) {
    return this.uploadResource(payload);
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

  chatCompletionV1Stream(payload: V1ChatPayload) {
    return requestEventStream('/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  },

  chatCompletionV2(payload: V2ChatPayload) {
    return request<ChatCompletionResponse>('/api/v2/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  },
};