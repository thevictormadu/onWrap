const host = "https://avatars.githubusercontent.com";
const imageType = /^image\/(png|jpeg|webp)$/;
const maxBytes = 96 * 1024;

export function publicAvatarUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    if (url.origin !== host || url.username || url.password || !/^\/u\/[1-9][0-9]*$/.test(url.pathname)) return null;
    return host + url.pathname + "?s=96&v=4";
  } catch { return null; }
}

export async function readAvatarData(value: unknown, signal: AbortSignal): Promise<string | null> {
  const url=publicAvatarUrl(value);
  if (!url) return null;
  try {
    const response=await fetch(url,{credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal});
    const type=response.headers.get("content-type") ?? "";
    if (!response.ok || !imageType.test(type) || Number(response.headers.get("content-length"))>maxBytes) return null;
    const bytes=new Uint8Array(await response.arrayBuffer());
    if (!bytes.length || bytes.length>maxBytes) return null;
    return "data:"+type+";base64,"+btoa(String.fromCharCode(...bytes));
  } catch { return null; }
}
