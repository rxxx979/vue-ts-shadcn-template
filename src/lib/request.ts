import type { KyInstance } from "ky";

import ky from "ky";

import { API_BASE_URI } from "@/lib/env";

/**
 * 全局请求客户端，url 为不以 / 开头的相对路径； 错误抛 ky 原生错误：非 2xx 为 HTTPError（error.response.status 取状态码，error.data 为预解析响应体）
 */
export const client: KyInstance = ky.create({
  // 补齐尾斜杠：否则 "users" 这类相对 url 会替换掉基础路径的最后一段
  baseUrl: API_BASE_URI.endsWith("/") ? API_BASE_URI : `${API_BASE_URI}/`,
  timeout: 10_000,
});

/**
 * URL 查询参数
 */
type QueryParams = Readonly<Record<string, string | number | boolean>>;

/**
 * 传输进度；totalBytes 在服务端未返回 Content-Length 时为 0
 */
export interface TransferProgress {
  /**
   * 百分比，0–1
   */
  readonly percent: number;
  /**
   * 已传输字节数
   */
  readonly transferredBytes: number;
  /**
   * 预估总字节数
   */
  readonly totalBytes: number;
}

/**
 * 下载结果
 */
export interface DownloadResult {
  blob: Blob;
  /**
   * 从 Content-Disposition 解析；服务端未返回时为 undefined
   */
  filename: string | undefined;
}

/**
 * GET 请求
 *
 * @param url - 相对路径，不以 / 开头
 * @param params - URL 查询参数
 *
 * @returns 解析后的 JSON
 */
export const get = async <T = unknown>(url: string, params?: QueryParams): Promise<T> =>
  client.get<T>(url, { searchParams: params }).json();

/**
 * POST 请求，body 以 JSON 发送
 *
 * @param url - 相对路径，不以 / 开头
 * @param body - 请求体
 *
 * @returns 解析后的 JSON
 */
export const post = async <T = unknown>(url: string, body?: unknown): Promise<T> =>
  client.post<T>(url, { json: body }).json();

/**
 * PUT 请求，body 以 JSON 发送
 *
 * @param url - 相对路径，不以 / 开头
 * @param body - 请求体
 *
 * @returns 解析后的 JSON
 */
export const put = async <T = unknown>(url: string, body?: unknown): Promise<T> =>
  client.put<T>(url, { json: body }).json();

/**
 * PATCH 请求，body 以 JSON 发送
 *
 * @param url - 相对路径，不以 / 开头
 * @param body - 请求体
 *
 * @returns 解析后的 JSON
 */
export const patch = async <T = unknown>(url: string, body?: unknown): Promise<T> =>
  client.patch<T>(url, { json: body }).json();

/**
 * DELETE 请求（delete 是保留字，故命名 del）
 *
 * @param url - 相对路径，不以 / 开头
 * @param params - URL 查询参数
 *
 * @returns 解析后的 JSON
 */
export const del = async <T = unknown>(url: string, params?: QueryParams): Promise<T> =>
  client.delete<T>(url, { searchParams: params }).json();

/**
 * 从 Content-Disposition 解析文件名，优先取 RFC 5987 的 filename*（UTF-8 编码）
 *
 * @param disposition - 响应头原始值
 *
 * @returns 文件名；响应头未携带时为 undefined
 */
const filenameFromDisposition = (disposition: string | null): string | undefined => {
  if (disposition === null) return undefined;
  const encoded = /filename\*=(?:utf-8'''?)?([^;]+)/i.exec(disposition)?.[1];
  if (encoded !== undefined) return decodeURIComponent(encoded.trim());
  return /filename=\s*"?([^";]+)"?/i.exec(disposition)?.[1]?.trim();
};

/**
 * 单请求文件上传，进度走回调；大文件不受 10s 超时限制，signal 可取消
 *
 * @param url - 相对路径，不以 / 开头
 * @param body - FormData 请求体
 * @param onProgress - 上传进度回调
 * @param signal - 取消信号
 *
 * @returns 解析后的 JSON
 */
export const upload = async <T = unknown>(
  url: string,
  body: FormData,
  onProgress?: (progress: TransferProgress) => void,
  signal?: AbortSignal,
): Promise<T> => client.post<T>(url, { body, timeout: false, signal, onUploadProgress: onProgress }).json();

/**
 * 文件下载，进度走回调，await 结果携带文件内容与文件名；不限时，signal 可取消
 *
 * @param url - 相对路径，不以 / 开头
 * @param params - URL 查询参数
 * @param onProgress - 下载进度回调
 * @param signal - 取消信号
 *
 * @returns 文件 Blob 与文件名
 */
export const download = async (
  url: string,
  params?: QueryParams,
  onProgress?: (progress: TransferProgress) => void,
  signal?: AbortSignal,
): Promise<DownloadResult> => {
  const response = await client.get(url, {
    searchParams: params,
    timeout: false,
    signal,
    onDownloadProgress: onProgress,
  });
  return {
    blob: await response.blob(),
    filename: filenameFromDisposition(response.headers.get("content-disposition")),
  };
};
