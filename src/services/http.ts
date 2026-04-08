const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:5670').trim();
const API_KEY = import.meta.env.VITE_DBGPT_API_KEY ?? '';

type RequestParams = Record<string, string | number | boolean | undefined | null>;

type ResultEnvelope<T> = {
  data?: T;
  success?: boolean;
  err_msg?: string | null;
  err_code?: string | null;
};

export const buildUrl = (path: string, params?: RequestParams) => {
  const query = new URLSearchParams();

  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.append(key, String(value));
    }
  });

  const queryString = query.toString();
  const base = `${API_BASE_URL}${path}`;
  return queryString ? `${base}?${queryString}` : base;
};

const unwrapResult = <T>(payload: unknown): T => {
  if (
    payload &&
    typeof payload === 'object' &&
    ('success' in payload || 'data' in payload || 'err_msg' in payload)
  ) {
    const envelope = payload as ResultEnvelope<T>;

    if (envelope.success === false) {
      throw new Error(envelope.err_msg || envelope.err_code || 'DBGPT request failed');
    }

    if ('data' in envelope) {
      return envelope.data as T;
    }
  }

  return payload as T;
};

const parseStreamChunk = (raw: string): { content: string; replace: boolean } => {
  if (!raw || raw === '[DONE]') {
    return { content: '', replace: false };
  }

  if (raw.startsWith('[ERROR]')) {
    throw new Error(raw.replace('[ERROR]', '').trim() || 'DBGPT stream failed');
  }

  try {
    const payload = JSON.parse(raw) as {
      vis?: string;
      text?: string;
      choices?: Array<{
        delta?: { content?: string | null };
        message?: { content?: string | null };
      }>;
    };

    const choice = payload.choices?.[0];
    if (typeof choice?.delta?.content === 'string') {
      return { content: choice.delta.content, replace: false };
    }

    if (typeof choice?.message?.content === 'string') {
      return { content: choice.message.content, replace: true };
    }

    if (typeof payload.vis === 'string') {
      return { content: payload.vis.replace(/\\n/g, '\n'), replace: true };
    }

    if (typeof payload.text === 'string') {
      return { content: payload.text.replace(/\\n/g, '\n'), replace: true };
    }
  } catch {
    return { content: raw.replace(/\\n/g, '\n'), replace: false };
  }

  return { content: '', replace: false };
};

export const request = async <T>(
  path: string,
  init: RequestInit = {},
  params?: RequestParams,
): Promise<T> => {
  const headers = new Headers(init.headers ?? {});

  if (API_KEY) {
    headers.set('Authorization', `Bearer ${API_KEY}`);
  }

  const response = await fetch(buildUrl(path, params), {
    ...init,
    headers,
  });

  const rawText = await response.text();
  const payload = rawText ? JSON.parse(rawText) : null;

  if (!response.ok) {
    const errorMessage =
      (payload && typeof payload === 'object' && 'err_msg' in payload && (payload as ResultEnvelope<T>).err_msg) ||
      response.statusText ||
      'Request failed';
    throw new Error(errorMessage || 'Request failed');
  }

  return unwrapResult<T>(payload);
};

export const requestEventStream = async (
  path: string,
  init: RequestInit = {},
  params?: RequestParams,
): Promise<string> => {
  const headers = new Headers(init.headers ?? {});

  if (API_KEY) {
    headers.set('Authorization', `Bearer ${API_KEY}`);
  }

  const response = await fetch(buildUrl(path, params), {
    ...init,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    let errorMessage = response.statusText || 'Request failed';

    if (errorText) {
      try {
        const payload = JSON.parse(errorText) as ResultEnvelope<unknown>;
        errorMessage = payload.err_msg || payload.err_code || errorMessage;
      } catch {
        errorMessage = errorText;
      }
    }

    throw new Error(errorMessage || 'Request failed');
  }

  if (!response.body) {
    return '';
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let output = '';
  let done = false;

  const consumeBlock = (block: string) => {
    const data = block
      .split(/\r?\n/)
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).trimStart())
      .join('\n');

    if (!data) {
      return;
    }

    if (data === '[DONE]') {
      done = true;
      return;
    }

    const chunk = parseStreamChunk(data);
    if (chunk.replace) {
      output = chunk.content;
    } else {
      output += chunk.content;
    }
  };

  while (!done) {
    const result = await reader.read();
    buffer += decoder.decode(result.value ?? new Uint8Array(), { stream: !result.done });

    const blocks = buffer.split(/\r?\n\r?\n/);
    buffer = blocks.pop() ?? '';

    blocks.forEach(consumeBlock);

    if (result.done) {
      break;
    }
  }

  if (buffer.trim()) {
    consumeBlock(buffer);
  }

  return output.trim();
};