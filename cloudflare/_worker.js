const recipient = "clflemmens@icloud.com";
const sender = "Colin Lemmens <contact@clfl.nl>";
const rateLimitMs = 60 * 60 * 1000;
const steamId = "76561199563402896";
const jsonHeaders = {"Content-Type":"application/json; charset=utf-8", "Cache-Control":"no-store"};
const securityHeaders = {
  "X-Content-Type-Options":"nosniff",
  "X-Frame-Options":"DENY",
  "Referrer-Policy":"strict-origin-when-cross-origin",
  "Permissions-Policy":"camera=(), geolocation=(), microphone=()",
  "Strict-Transport-Security":"max-age=31536000",
};
const maxContactBodyBytes = 16 * 1024;
const maintenanceMode = false;
const maintenancePath = "/maintenance.html";
const json = (status, body) => new Response(JSON.stringify(body), {status, headers:{...jsonHeaders, ...securityHeaders}});
const withSecurityHeaders = response => {
  const headers = new Headers(response.headers);
  for (const [name,value] of Object.entries(securityHeaders)) headers.set(name, value);
  return new Response(response.body, {status:response.status, statusText:response.statusText, headers});
};
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const decodeHtml = value => String(value ?? "").replace(/&nbsp;|&#160;/gi," ").replace(/&amp;/gi,"&").replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&#(\d+);/g,(_,code)=>String.fromCodePoint(Number(code))).replace(/&#x([\da-f]+);/gi,(_,code)=>String.fromCodePoint(parseInt(code,16)));
const isEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
const isPhone = value => /^(?:06\d{8}|\+316\d{8})$/.test(value.replace(/[\s-]/g,""));
async function checkEmailDomain(email) {
  const domain = email.slice(email.lastIndexOf("@") + 1).toLowerCase();
  const query = async type => {
    const url = new URL("https://cloudflare-dns.com/dns-query");
    url.searchParams.set("name", domain);
    url.searchParams.set("type", type);
    try {
      const response = await fetch(url, {headers:{accept:"application/dns-json"}, signal:AbortSignal.timeout(3000)});
      if (!response.ok) return null;
      const result = await response.json();
      if (result.Status === 3) return false;
      if (result.Status !== 0) return null;
      return Array.isArray(result.Answer) && result.Answer.length > 0 ? true : "absent";
    } catch { return null; }
  };
  const mx = await query("MX");
  if (mx === true || mx === false) return mx;
  const [a, aaaa] = await Promise.all([query("A"), query("AAAA")]);
  if (a === true || aaaa === true) return true;
  if (a === null || aaaa === null) return null;
  return false;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (maintenanceMode) return serveMaintenancePage(request, env, url);
    if (url.pathname === "/api/steam/games") return handleSteamGames(request, env, ctx);
    if (url.pathname === "/api/steam/game-image") return handleSteamGameImage(request, ctx);
    if (url.pathname === "/api/steam/achievements") return handleSteamAchievements(request, env, ctx);
    if (url.pathname === "/api/steam/badges") return handleSteamBadges(request, env, ctx);
    if (url.pathname !== "/api/contact") {
      return withSecurityHeaders(await env.ASSETS.fetch(request));
    }
    return handleContact(request, env);
  },
};

async function serveMaintenancePage(request, env, url) {
  const maintenanceUrl = new URL(url);
  maintenanceUrl.pathname = maintenancePath;
  maintenanceUrl.search = "";
  const maintenanceRequest = new Request(maintenanceUrl, {method:"GET", headers:{accept:"text/html"}});
  const response = await env.ASSETS.fetch(maintenanceRequest);
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "no-store, max-age=0");
  headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  headers.set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
  for (const [name,value] of Object.entries(securityHeaders)) headers.set(name, value);
  return new Response(request.method === "HEAD" ? null : response.body, {status:response.status, statusText:response.statusText, headers});
}

function cachedSteamJson(request, ctx, producer, ttl) {
  return (async () => {
    const cache = caches.default;
    const cacheKey = new Request(request.url, {method:"GET"});
    const cached = await cache.match(cacheKey);
    if (cached) return cached;
    const body = await producer();
    const response = new Response(JSON.stringify(body), {status:200, headers:{"Content-Type":"application/json; charset=utf-8", "Cache-Control":`public, max-age=${ttl}`, ...securityHeaders}});
    ctx.waitUntil(cache.put(cacheKey, response.clone()));
    return response;
  })().catch(error => {
    console.error("Steam API request failed", error);
    return json(error.status || 502, {error:error.message || "Steam-gegevens konden niet worden opgehaald."});
  });
}

async function steamApi(path, params, apiKey) {
  const url = new URL(`https://api.steampowered.com/${path}`);
  for (const [key,value] of Object.entries(params)) url.searchParams.set(key, String(value));
  url.searchParams.set("key", apiKey);
  const response = await fetch(url, {signal:AbortSignal.timeout(8000)});
  if (!response.ok) throw Object.assign(new Error("Steam kon de gegevens niet teruggeven. Controleer of de profiel- en gamedetails openbaar zijn."), {status:502});
  const data = await response.json();
  if (data?.playerstats?.success === false || data?.playerstats?.error) {
    throw Object.assign(new Error("Steam geeft geen prestatiegegevens voor deze game."), {status:404});
  }
  return data;
}

function handleSteamGameImage(request, ctx) {
  if (request.method !== "GET") return json(405, {error:"Deze methode is niet toegestaan"});
  const appid = new URL(request.url).searchParams.get("appid") || "";
  if (!/^\d{1,10}$/.test(appid)) return json(400, {error:"Ongeldig game-ID"});
  return cachedSteamJson(request, ctx, async () => {
    const url = new URL("https://store.steampowered.com/api/appdetails/");
    url.searchParams.set("appids", appid);
    url.searchParams.set("l", "english");
    const response = await fetch(url, {headers:{accept:"application/json"}, signal:AbortSignal.timeout(5000)});
    if (!response.ok) throw Object.assign(new Error("Steam-afbeelding niet beschikbaar."), {status:502});
    const result = await response.json();
    const imageUrl = result?.[appid]?.success ? result[appid].data?.header_image || result[appid].data?.capsule_image : null;
    if (!imageUrl) throw Object.assign(new Error("Steam-afbeelding niet beschikbaar."), {status:404});
    const image = new URL(imageUrl);
    if (image.protocol !== "https:" || !(image.hostname === "steamstatic.com" || image.hostname.endsWith(".steamstatic.com"))) {
      throw Object.assign(new Error("Steam-afbeelding niet beschikbaar."), {status:404});
    }
    return {appid, imageUrl:image.href};
  }, 86400);
}

function handleSteamGames(request, env, ctx) {
  if (request.method !== "GET") return json(405, {error:"Deze methode is niet toegestaan"});
  if (!env.STEAM_API_KEY) return json(503, {error:"Steam-gegevens zijn nog niet ingesteld."});
  return cachedSteamJson(request, ctx, async () => {
    const [summaryData, libraryData] = await Promise.all([
      steamApi("ISteamUser/GetPlayerSummaries/v2/", {steamids:steamId}, env.STEAM_API_KEY),
      steamApi("IPlayerService/GetOwnedGames/v1/", {steamid:steamId, include_appinfo:1, include_played_free_games:1}, env.STEAM_API_KEY),
    ]);
    const profile = summaryData?.response?.players?.[0] || null;
    const games = libraryData?.response?.games || [];
    return {profile, gameCount:libraryData?.response?.game_count ?? games.length, updatedAt:new Date().toISOString(), games};
  }, 900);
}

function handleSteamAchievements(request, env, ctx) {
  if (request.method !== "GET") return json(405, {error:"Deze methode is niet toegestaan"});
  if (!env.STEAM_API_KEY) return json(503, {error:"Steam-gegevens zijn nog niet ingesteld."});
  const appid = new URL(request.url).searchParams.get("appid") || "";
  if (!/^\d{1,10}$/.test(appid)) return json(400, {error:"Ongeldig game-ID"});
  return cachedSteamJson(request, ctx, async () => {
    try {
      const [playerData, schemaData] = await Promise.all([
        steamApi("ISteamUserStats/GetPlayerAchievements/v1/", {steamid:steamId, appid}, env.STEAM_API_KEY),
        steamApi("ISteamUserStats/GetSchemaForGame/v2/", {appid}, env.STEAM_API_KEY).catch(() => null),
      ]);
      const player = playerData?.playerstats || {};
      const achievements = player.achievements || [];
      const schema = schemaData?.game?.availableGameStats?.achievements || [];
      const schemaByName = new Map(schema.map(item => [item.name, item]));
      const result = {
        appid,
        gameName:player.gameName || schemaData?.game?.gameName || "",
        unlocked:achievements.filter(item => Number(item.achieved) === 1).length,
        total:schema.length || null,
        achievements:achievements.filter(item => Number(item.achieved) === 1).map(item => {
          const details = schemaByName.get(item.apiname || item.name) || {};
          return {name:details.displayName || item.name || item.apiname || "Behaald", description:details.description || item.description || "", unlocktime:item.unlocktime || 0};
        }).sort((a,b) => b.unlocktime - a.unlocktime).slice(0,12),
      };
      if (!achievements.length) return await fetchPublicAchievements(appid);
      return result;
    } catch (apiError) {
      console.warn("Steam achievements API unavailable; trying public profile page", appid, apiError.status || "error");
      return await fetchPublicAchievements(appid);
    }
  }, 3600);
}

async function fetchPublicAchievements(appid) {
  const page = await fetch(`https://steamcommunity.com/profiles/${steamId}/achievements/${appid}`, {headers:{
    "User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept":"text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language":"en-US,en;q=0.9",
  }});
  if (!page.ok) throw Object.assign(new Error("Steam kon de prestatiepagina niet openen. Controleer of je Steam-profiel en gamedetails openbaar zijn."), {status:502});
  const html = await page.text();
  const text = decodeHtml(html.replace(/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/\s+/g," "));
  const rawText = decodeHtml(html.replace(/<style\b[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/\s+/g," "));
  const counts = text.match(/(?:Achievements|Prestaties):\s*(\d+)\s*\/\s*(\d+)/i)
    || text.match(/(\d+)\s*\/\s*(\d+)\s*(?:achievements|prestaties)/i)
    || rawText.match(/(?:Achievements|Prestaties)[^\d]{0,80}(\d+)\s*\/\s*(\d+)/i)
    || rawText.match(/(\d+)\s*\/\s*(\d+)\s*(?:achievements|prestaties)(?:\s+unlocked)?/i);
  if (!counts) throw Object.assign(new Error("Steam heeft geen openbare prestatiegegevens voor deze game."), {status:404});
  const achievements = [];
  // Steam's current page renders unlocked achievements as cards with an app
  // achievement image, an h1 title, a subtitle span, and an "Unlocked" time.
  // Keep this before the legacy parser: the old achieveRow classes no longer
  // appear on the public profile page.
  const imagePattern = new RegExp(`<img\\b[^>]*src=["'][^"']*\\/community_assets\\/images\\/apps\\/${appid}\\/[^"']+["'][^>]*>`, "gi");
  const imageMatches = [...html.matchAll(imagePattern)];
  for (let index = 0; index < imageMatches.length; index++) {
    const image = imageMatches[index];
    const end = image.index + image[0].length;
    const next = imageMatches[index + 1]?.index ?? Math.min(html.length, end + 12000);
    const row = html.slice(image.index, next);
    if (!/\bUnlocked\b/i.test(row)) continue;
    const name = row.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1];
    if (!name) continue;
    const titleEnd = row.search(/<\/h1>/i);
    const afterTitle = titleEnd >= 0 ? row.slice(titleEnd + 5) : row;
    const description = afterTitle.match(/<span\b[^>]*>([\s\S]*?)<\/span>/i)?.[1] || "";
    achievements.push({
      name:decodeHtml(name.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim()),
      description:decodeHtml(description.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim()),
      unlocktime:0,
    });
    if (achievements.length >= 12) break;
  }
  const rows = html.matchAll(/<div\b[^>]*class=["'][^"']*\bachieveRow\b[^"']*["'][^>]*>([\s\S]*?)(?=<div\b[^>]*class=["'][^"']*\bachieveRow\b|$)/gi);
  if (!achievements.length) {
    for (const match of rows) {
      const row = match[1];
      if (!/achieveImgHolder[^>]*\bunlocked\b/i.test(row)) continue;
      const name = row.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i)?.[1];
      const description = row.match(/<h5\b[^>]*>([\s\S]*?)<\/h5>/i)?.[1];
      if (name) achievements.push({name:decodeHtml(name.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim()), description:decodeHtml((description || "").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim()), unlocktime:0});
      if (achievements.length >= 12) break;
    }
  }
  const gameName = html.match(new RegExp(`<h1\\b[^>]*>\\s*<a\\b[^>]*href=["'][^"']*store\\.steampowered\\.com\\/app\\/${appid}\\/[^"']*["'][^>]*>([\\s\\S]*?)<\\/a>\\s*<\\/h1>`, "i"))?.[1]
    || html.match(/<title>\s*([^<]+?)\s*(?:Achievements|Prestaties)\s*<\/title>/i)?.[1]
    || "";
  return {appid, gameName:decodeHtml(gameName), unlocked:Number(counts[1]), total:Number(counts[2]), achievements};
}

function handleSteamBadges(request, env, ctx) {
  if (request.method !== "GET") return json(405, {error:"Deze methode is niet toegestaan"});
  if (!env.STEAM_API_KEY) return json(503, {error:"Steam-gegevens zijn nog niet ingesteld."});
  return cachedSteamJson(request, ctx, async () => {
    const [badgesResult, levelResult, iconResult] = await Promise.allSettled([
      steamApi("IPlayerService/GetBadges/v1/", {steamid:steamId}, env.STEAM_API_KEY),
      steamApi("IPlayerService/GetSteamLevel/v1/", {steamid:steamId}, env.STEAM_API_KEY),
      fetchPublicBadgeIcons(),
    ]);
    const response = badgesResult.status === "fulfilled" ? badgesResult.value?.response || {} : {};
    const icons = iconResult.status === "fulfilled" ? iconResult.value : [];
    const levelFromPage = icons.profileText?.match(/Level\s+(\d+)\s+XP\s+([\d,]+)/i);
    const apiBadges = response.badges || [];
    return {
      level: levelResult.status === "fulfilled" ? levelResult.value?.response?.player_level ?? null : (levelFromPage ? Number(levelFromPage[1]) : null),
      xp: response.player_xp ?? null,
      xpToNextLevel: response.player_xp_needed_to_level_up ?? null,
      badgeCount: apiBadges.length || icons.length,
      badges: icons.slice(0, 5).map(badge => ({appid:badge.appid || 0, badgeid:badge.badgeid, level:badge.level || 1, name:badge.name, imageUrl:badge.imageUrl})),
    };
  }, 3600);
}

async function fetchPublicBadgeIcons() {
  const page = await fetch(`https://steamcommunity.com/profiles/${steamId}/badges/?l=english`, {headers:{
    "User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept":"text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language":"en-US,en;q=0.9",
  }});
  if (!page.ok) throw new Error("Steam-badges konden niet worden opgehaald.");
  const html = await page.text();
  const allRows = [...html.matchAll(/id=["']badge_(?:badge|gamebadge)_[^"']+["']/gi)];
  // Steam lazy-loads badge_icon images in the browser. A Worker fetch receives
  // transparent placeholders, so use the exact public image URLs observed on
  // this profile for its five completed badges when the HTML has no URL.
  const publicIconFallbacks = {
    badge_badge_2:{name:"Community Ambassador",imageUrl:"https://community.fastly.steamstatic.com/public/images/badges/01_community/community03_80.png"},
    badge_badge_13:{name:"Collection Agent",imageUrl:"https://community.fastly.steamstatic.com/public/images/badges/13_gamecollector/50_80.png?v=4"},
    badge_badge_1:{name:"Years of Service",imageUrl:"https://community.fastly.steamstatic.com/public/images/badges/02_years/steamyears3_80.png"},
    badge_gamebadge_4228010_1_0:{name:"Winter Collection - 2025",imageUrl:"https://shared.fastly.steamstatic.com/community_assets/images/items/4228010/f79cef3c61358ae7fbc72c486ede46d178021fc9.png"},
    badge_gamebadge_3812610_1_0:{name:"Summer Collection - 2025",imageUrl:"https://shared.fastly.steamstatic.com/community_assets/images/items/3812610/eeb65714f4f36a2e7a32cd163b590c71b148a854.png"},
  };
  const badges = [];
  for (const entry of allRows) {
    const start = entry.index;
    const nextRow = allRows.find(row => row.index > start);
    const chunk = html.slice(start, nextRow?.index ?? Math.min(html.length, start + 12000));
    const rowId = entry[0].match(/\bid=["']([^"']+)["']/i)?.[1] || "";
    const img = chunk.match(/<img\b(?=[^>]*\bclass=["'][^"']*\bbadge_icon\b)[^>]*>/i)?.[0] || "";
    const parsedImageUrl = img.match(/\bdata-src=["']([^"']+)["']/i)?.[1]
      || img.match(/\bsrc=["']([^"']+)["']/i)?.[1]
      || img.match(/\bsrcset=["']([^"']+)["']/i)?.[1]?.split(/\s+/)[0]
      || "";
    const imageUrl = !parsedImageUrl || /\/shared\/images\/trans\.gif(?:$|\?)/i.test(parsedImageUrl)
      ? publicIconFallbacks[rowId]?.imageUrl || ""
      : parsedImageUrl;
    if (!imageUrl) continue;
    const titleHtml = chunk.match(/class=["'][^"']*\bbadge_title\b[^"']*["'][^>]*>([\s\S]*?)<\//i)?.[1] || "";
    const parsedName = decodeHtml(titleHtml.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim()).replace(/\s*View details\s*$/i,"").trim();
    const name = parsedName || publicIconFallbacks[rowId]?.name || "Steam-badge";
    const gameBadge = rowId.match(/^badge_gamebadge_(\d+)_(\d+)_(\d+)$/i);
    const simpleBadge = rowId.match(/^badge_badge_(\d+)$/i);
    badges.push({appid:gameBadge ? Number(gameBadge[1]) : 0, badgeid:gameBadge ? Number(gameBadge[2]) : Number(simpleBadge?.[1] || 0), name, imageUrl:imageUrl.startsWith("//")?`https:${imageUrl}`:imageUrl, level:gameBadge ? Number(gameBadge[2]) : 1});
    if (badges.length >= 5) break;
  }
  const pageText = decodeHtml(html.replace(/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/\s+/g," "));
  badges.profileText = pageText;
  return badges;
}

async function handleContact(request, env) {
  if (request.method !== "POST") return json(405, {error:"Deze methode is niet toegestaan"});
  const apiKey = env.RESEND_API_KEY;
  if (!apiKey) return json(503, {error:"Het verzenden is nog niet ingesteld"});

  let data;
  try {
    const contentType = request.headers.get("Content-Type") || "";
    const declaredLength = request.headers.get("Content-Length");
    if (declaredLength && (!/^\d+$/.test(declaredLength) || Number(declaredLength) > maxContactBodyBytes)) {
      return json(413, {error:"Het formulier is te groot."});
    }
    const reader = request.body?.getReader();
    const chunks = [];
    let totalBytes = 0;
    if (reader) {
      while (true) {
        const {done,value} = await reader.read();
        if (done) break;
        totalBytes += value.byteLength;
        if (totalBytes > maxContactBodyBytes) {
          await reader.cancel();
          return json(413, {error:"Het formulier is te groot."});
        }
        chunks.push(value);
      }
    }
    const body = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.byteLength; }
    const normalizedType = contentType.toLowerCase();
    if (normalizedType.includes("application/json")) data = JSON.parse(new TextDecoder().decode(body));
    else if (normalizedType.includes("application/x-www-form-urlencoded")) data = Object.fromEntries(new URLSearchParams(new TextDecoder().decode(body)));
    else if (normalizedType.includes("multipart/form-data")) {
      const formRequest = new Request("https://contact-form.invalid", {method:"POST", headers:{"Content-Type":contentType}, body});
      data = Object.fromEntries(await formRequest.formData());
    }
    else return json(400, {error:"Ongeldig formulier"});
  } catch { return json(400, {error:"Ongeldig formulier"}); }
  if (!data || typeof data !== "object" || Array.isArray(data)) return json(400, {error:"Ongeldig formulier"});
  if (data.website) return json(200, {ok:true});

  const salutation = String(data.salutation ?? "").trim();
  const name = String(data.name ?? "").trim().slice(0,100);
  const contact = String(data.email ?? "").trim().slice(0,254);
  const reason = String(data.reason ?? "").trim();
  const message = String(data.message ?? "").trim().slice(0,1200);
  const allowedSalutations = ["De heer","Mevrouw","Anders / zeg ik liever niet"];
  const allowedReasons = ["Ik heb een vraag","Ik wil kennismaken","Ik wil iets bespreken over de website","Anders"];
  const contactIsEmail = isEmail(contact);
  const contactIsPhone = isPhone(contact);
  if (!allowedSalutations.includes(salutation) || !allowedReasons.includes(reason) || !message || (!contactIsEmail && !contactIsPhone)) {
    return json(400, {error:"Controleer de verplichte velden"});
  }
  if (contactIsEmail) {
    const domainCanReceiveMail = await checkEmailDomain(contact);
    if (domainCanReceiveMail === false) return json(400, {error:"Dit e-maildomein lijkt niet te bestaan of kan geen e-mail ontvangen. Controleer het adres."});
    if (domainCanReceiveMail === null) console.warn("Email domain lookup unavailable; continuing with syntactically valid address.");
  }

  const greeting = `${salutation} ${name || "NVT"}`;
  const safeGreeting = escapeHtml(greeting);
  const safeReason = escapeHtml(reason);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g,"<br>");
  const safeContact = escapeHtml(contact);
  const plainText = [greeting, `Contact: ${contact}`, "", `Reden van contact: ${reason}`, "", "Waarom schrijft u?", message].join("\n");
  const html = `<!doctype html>
<html bgcolor="#0b120d" style="background-color:#0b120d">
<head>
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<style>:root{color-scheme:light dark}</style>
</head>
<body bgcolor="#0b120d" style="margin:0;padding:0;background-color:#0b120d;background-image:url('https://clfl.nl/assets/email/email-background.png');font-family:Arial,Helvetica,sans-serif;color:#e5eee6">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#0b120d" background="https://clfl.nl/assets/email/email-background.png" style="background-color:#0b120d;background-image:url('https://clfl.nl/assets/email/email-background.png');background-repeat:repeat">
<tr><td align="center" bgcolor="#0b120d" background="https://clfl.nl/assets/email/email-background.png" style="padding:30px 10px;background-color:#0b120d;background-image:url('https://clfl.nl/assets/email/email-background.png');background-repeat:repeat">
<table role="presentation" width="600" cellspacing="0" cellpadding="0" bgcolor="#1b2c20" background="https://clfl.nl/assets/email/email-card.png" style="width:100%;max-width:600px;background-color:#1b2c20;background-image:url('https://clfl.nl/assets/email/email-card.png');background-repeat:repeat;border:1px solid #294231;border-radius:16px;overflow:hidden">
<tr><td bgcolor="#153021" background="https://clfl.nl/assets/email/email-bar.png" style="background-color:#153021;background-image:url('https://clfl.nl/assets/email/email-bar.png');background-repeat:repeat;padding:22px 28px;border-bottom:1px solid #36533d">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td style="color:#a9bc9f;font-size:25px;font-weight:800;letter-spacing:1.5px">CLFL</td><td align="right"><a href="https://clfl.nl/" style="display:inline-block;padding:9px 15px;border:1px solid #425143;border-radius:20px;color:#a9bc9f;text-decoration:none;font-size:13px;font-weight:700">Home</a></td></tr></table>
</td></tr>
<tr><td style="padding:30px 28px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#203b2a" background="https://clfl.nl/assets/email/email-panel.png" style="margin:0 0 22px;background-color:#203b2a;background-image:url('https://clfl.nl/assets/email/email-panel.png');background-repeat:repeat;border:1px solid #35583b;border-left:4px solid #829a75;border-radius:10px"><tr><td style="padding:20px">
<p style="margin:0 0 7px;color:#a9bc9f;font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase">Bericht van</p><p style="margin:0;font-family:Georgia,serif;font-size:27px;font-weight:500;line-height:1.2;color:#edf5ee">${safeGreeting}</p>
</td></tr></table>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#15251a" background="https://clfl.nl/assets/email/email-card.png" style="margin-bottom:23px;background-color:#15251a;background-image:url('https://clfl.nl/assets/email/email-card.png');background-repeat:repeat;border:1px solid #2d4332;border-radius:9px"><tr><td style="padding:15px 18px">
<p style="margin:0 0 6px;color:#9eaea2;font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase">Telefoonnummer of e-mailadres</p><p style="margin:0;color:#dce8dd;font-size:15px;line-height:1.45">${safeContact}</p>
</td></tr></table>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:22px"><tr><td style="padding:0 0 8px;color:#a9bc9f;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase">Reden van contact</td></tr>
<tr><td bgcolor="#17291d" background="https://clfl.nl/assets/email/email-panel.png" style="padding:13px 16px;background-color:#17291d;background-image:url('https://clfl.nl/assets/email/email-panel.png');background-repeat:repeat;border-left:2px solid #638d54;border-radius:6px;color:#e1eae3;font-size:16px">${safeReason}</td></tr></table>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#14251a" background="https://clfl.nl/assets/email/email-card.png" style="background-color:#14251a;background-image:url('https://clfl.nl/assets/email/email-card.png');background-repeat:repeat;border:1px solid #304634;border-radius:10px"><tr><td style="padding:18px 20px">
<p style="margin:0 0 9px;color:#a9bc9f;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase">Waarom schrijft u?</p><p style="margin:0;color:#e1eae3;font-size:16px;line-height:1.7;white-space:normal">${safeMessage}</p>
</td></tr></table>
</td></tr>
<tr><td bgcolor="#153021" background="https://clfl.nl/assets/email/email-bar.png" style="background-color:#153021;background-image:url('https://clfl.nl/assets/email/email-bar.png');background-repeat:repeat;padding:18px 28px;border-top:1px solid #36533d;color:#dce8dd;font-size:12px;line-height:1.6">Colin Lemmens · Contactformulier · clfl.nl<br><span style="color:#9eaea2">Deze e-mail is verzonden naar clflemmens@icloud.com.</span></td></tr>
</table></td></tr></table>
</body>
</html>`;

  // Bind a Workers KV namespace named CONTACT_RATE_LIMIT in Cloudflare.
  // The IP is stored only as an HMAC key and KV entries expire after one hour.
  const rateLimitStore = env.CONTACT_RATE_LIMIT;
  const clientIp = request.headers.get("CF-Connecting-IP");
  let rateLimitKey;
  if (rateLimitStore && clientIp) {
    try {
      const hmacKey = await crypto.subtle.importKey("raw", new TextEncoder().encode(apiKey), {name:"HMAC", hash:"SHA-256"}, false, ["sign"]);
      const digest = new Uint8Array(await crypto.subtle.sign("HMAC", hmacKey, new TextEncoder().encode(clientIp)));
      rateLimitKey = Array.from(digest, byte => byte.toString(16).padStart(2, "0")).join("");
      const lastSentAt = Number(await rateLimitStore.get(rateLimitKey) || 0);
      const remaining = rateLimitMs - (Date.now() - lastSentAt);
      if (remaining > 0) {
        const minutes = Math.ceil(remaining / 60000);
        const minuteLabel = minutes === 1 ? "minuut" : "minuten";
        return json(429, {error:`U kunt over ongeveer ${minutes} ${minuteLabel} weer een bericht versturen.`});
      }
    } catch (error) {
      console.error("Contact rate limit unavailable", error);
      rateLimitKey = undefined;
    }
  }
  try {
    const sent = await fetch("https://api.resend.com/emails", {method:"POST", headers:{"Authorization":`Bearer ${apiKey}`,"Content-Type":"application/json"}, body:JSON.stringify({from:sender,to:[recipient],reply_to:isEmail(contact)?contact:undefined,subject:`Bericht via de website — ${reason}`,html,text:plainText}), signal:AbortSignal.timeout(10000)});
    if (!sent.ok) {
      const detail = await sent.text();
      console.error("Resend send failed", sent.status, detail);
      return json(502, {error:"De e-mail kon niet worden verstuurd."});
    }
    if (rateLimitStore && rateLimitKey) {
      try { await rateLimitStore.put(rateLimitKey, String(Date.now()), {expirationTtl:3600}); }
      catch (error) { console.error("Contact rate limit save failed", error); }
    }
    return json(200, {ok:true});
  } catch (error) {
    console.error("Resend request failed", error);
    return json(502, {error:"De e-mail kon niet worden verstuurd."});
  }
}

