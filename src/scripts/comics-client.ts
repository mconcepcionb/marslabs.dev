export const copyText = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {}
    area.remove();
    return ok;
  }
};

export const trackComicEvent = (
  event: string,
  comicId: string,
  details: Record<string, string | number | boolean | undefined> = {},
): void => {
  const payload = { event, comic: comicId, ...details };
  window.dispatchEvent(new CustomEvent('lec:track', { detail: payload }));

  const analyticsWindow = window as unknown as {
    zaraz?: { track?: (name: string, properties?: Record<string, unknown>) => void };
  };
  try {
    analyticsWindow.zaraz?.track?.(`lec_${event}`, payload);
  } catch {}

  if (!import.meta.env.PROD) return;

  // First-party, cookieless beacon: the request lands in the existing Traefik
  // access logs (Loki) and nginx answers 204 without storing or reading a cookie.
  const params = new URLSearchParams();
  params.set('event', event);
  params.set('comic', comicId);
  for (const [key, value] of Object.entries(details)) {
    if (value !== undefined) params.set(key, String(value));
  }
  const url = `/low-effort-comics/_event?${params.toString()}`;
  try {
    if (navigator.sendBeacon?.(url)) return;
  } catch {}
  try {
    fetch(url, { method: 'POST', keepalive: true, cache: 'no-store' }).catch(() => {});
  } catch {}
};

const loadImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not load the comic image.'));
    image.src = url;
  });

export const imageUrlToBlob = async (
  url: string,
  type: 'image/png' | 'image/jpeg' = 'image/png',
  quality = 0.92,
): Promise<Blob> => {
  const image = await loadImage(url);
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is not available in this browser.');
  context.drawImage(image, 0, 0);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Could not prepare the image.'))),
      type,
      type === 'image/jpeg' ? quality : undefined,
    );
  });
};

export const canCopyImage = (): boolean =>
  typeof ClipboardItem !== 'undefined' &&
  typeof navigator.clipboard?.write === 'function' &&
  typeof Blob !== 'undefined';

export const canShareFiles = (): boolean => {
  if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') {
    return false;
  }
  try {
    const probe = new File([''], 'probe.png', { type: 'image/png' });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
};
