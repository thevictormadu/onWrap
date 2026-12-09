export function validateShareDate(date:string, ceiling:string) {
  if (!/^2026-\d{2}-\d{2}$/.test(date) || date<"2026-01-01" || date>ceiling) return null;
  const parsed=new Date(date+"T00:00:00Z");
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0,10)===date ? date : null;
}

export function recapSharePath(username:string, through:string) {
  return "/2026/share/"+encodeURIComponent(username.toLowerCase())+"/"+encodeURIComponent(through);
}

export function publicShareOrigin() {
  const configured=process.env.NEXT_PUBLIC_BASE_URL?.trim();
  try {
    const url=new URL(configured || "https://on-wrap.vercel.app");
    if ((url.protocol==="http:" || url.protocol==="https:") && !url.username && !url.password) return url.origin;
  } catch {}
  return "https://on-wrap.vercel.app";
}
