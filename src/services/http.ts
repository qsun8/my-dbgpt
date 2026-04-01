const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';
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