const IWARA_LINK_HOSTS = new Set(['iwara.tv', 'www.iwara.tv']);

function encodeLinkId(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * 把 iwara.tv 的 https 链接映射到应用内路由。
 * 无法对应原生页面的链接会进入应用内网页，并带上唯一 path 参数，
 * 让 keep-alive 缓存不会复用旧的 Webview 实例。
 */
export function getIwaraLinkRoute(rawUrl: string): string | null {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || url.username || url.password || !IWARA_LINK_HOSTS.has(url.hostname.toLowerCase())) {
    return null;
  }

  const segments = url.pathname.split('/').filter(Boolean);
  if (segments.length === 0) return '/';

  if (segments[0] === 'video' && (segments.length === 2 || segments.length === 3)) {
    return segments.length === 3
      ? `/player/${segments[1]}/${segments[2]}`
      : `/player/${segments[1]}`;
  }
  if (segments[0] === 'image' && (segments.length === 2 || segments.length === 3)) {
    return `/image/${segments[1]}`;
  }
  if (segments[0] === 'profile' && segments.length === 2) {
    return `/zone/${segments[1]}`;
  }

  const normalizedUrl = url.toString();
  const query = new URLSearchParams({ url: normalizedUrl, title: 'Iwara' });
  return `/webview/${encodeLinkId(normalizedUrl)}?${query.toString()}`;
}
