import type { Router } from 'vue-router';
import { isTauri } from '@tauri-apps/api/core';
import { getIwaraLinkRoute } from '../utils/iwaraLink';

export async function setupDeepLinkRouting(router: Router): Promise<void> {
  if (!isTauri()) return;

  try {
    const { getCurrent, onOpenUrl } = await import('@tauri-apps/plugin-deep-link');
    const openUrls = async (urls: string[] | null) => {
      for (const rawUrl of urls ?? []) {
        const target = getIwaraLinkRoute(rawUrl);
        if (!target) continue;
        try {
          await router.push(target);
        } catch (error) {
          console.error('打开链接失败:', error);
        }
      }
    };

    await onOpenUrl((urls) => {
      void openUrls(urls);
    });
    await openUrls(await getCurrent());
  } catch (error) {
    console.error('初始化深链处理失败:', error);
  }
}
