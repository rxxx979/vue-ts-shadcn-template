/**
 * 轻量 SSE 客户端
 *
 * 封装 EventSource 的连接、命名事件与错误回调，返回可直接用于组件卸载的 close 函数。
 */

/**
 * 一条服务端事件
 */
export interface SseMessage {
  /**
   * 事件名（默认消息为 message）
   */
  readonly event: string;
  /**
   * 原始 data 字段
   */
  readonly data: string;
  /**
   * 事件 id（服务端提供时存在）
   */
  readonly id?: string;
}

/**
 * 连接配置
 */
export interface SseOptions {
  /**
   * 事件流地址
   */
  readonly url: string;
  /**
   * 额外的命名事件；默认监听 message
   */
  readonly events?: readonly string[];
  /**
   * 收到任意事件时回调
   */
  readonly onMessage: (message: SseMessage) => void;
  /**
   * 连接建立时回调
   */
  readonly onOpen?: () => void;
  /**
   * 连接出错时回调
   */
  readonly onError?: (error: Event) => void;
}

/**
 * 连接句柄
 */
export interface SseConnection {
  /**
   * 关闭连接并释放监听
   */
  readonly close: () => void;
  /**
   * 原始 EventSource，便于调试
   */
  readonly source: EventSource;
}

/**
 * 把原生事件转换为统一的消息结构
 *
 * @param name - 事件名
 * @param event - 原生消息事件
 *
 * @returns 统一事件结构
 */
const toMessage = (name: string, event: MessageEvent): SseMessage => {
  const payload: unknown = event.data;
  const data = typeof payload === "string" ? payload : JSON.stringify(payload);
  return { event: name, data, id: event.lastEventId };
};

/**
 * 建立 SSE 连接
 *
 * @param options - 连接配置
 *
 * @returns 连接句柄
 */
export const connectSse = (options: SseOptions): SseConnection => {
  const source = new EventSource(options.url);

  source.addEventListener("open", () => {
    options.onOpen?.();
  });

  source.addEventListener("error", (event) => {
    options.onError?.(event);
  });

  source.addEventListener("message", (event) => {
    if (!(event instanceof MessageEvent)) return;
    options.onMessage(toMessage("message", event));
  });

  for (const name of options.events ?? []) {
    source.addEventListener(name, (event) => {
      if (!(event instanceof MessageEvent)) return;
      options.onMessage(toMessage(name, event));
    });
  }

  return {
    close: (): void => {
      source.close();
    },
    source,
  };
};
