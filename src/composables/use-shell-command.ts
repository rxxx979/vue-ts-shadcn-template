import type { Ref } from "vue";

import { ref } from "vue";

const isCommandOpen = ref(false);

/**
 * 命令面板的共享开关
 *
 * 侧边栏、顶栏和起始页都需要打开命令面板；状态放在模块级， 不写入 localStorage，也不与持久化布局配置混在一起。
 *
 * @returns 共享的命令面板开关与操作方法
 */
export const useShellCommand = (): {
  readonly commandOpen: Ref<boolean>;
  openCommand: () => void;
  toggleCommand: () => void;
} => ({
  commandOpen: isCommandOpen,
  openCommand: (): void => {
    isCommandOpen.value = true;
  },
  toggleCommand: (): void => {
    isCommandOpen.value = !isCommandOpen.value;
  },
});
