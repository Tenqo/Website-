
const recipient = "clflemmens@icloud.com";
const sender = "Colin Lemmens <contact@clfl.nl>";
const rateLimitMs = 60 * 60 * 1000;
const securityHeaders = {
  "X-Content-Type-Options":"nosniff",
  "X-Frame-Options":"DENY",
  "Referrer-Policy":"strict-origin-when-cross-origin",
  "Permissions-Policy":"camera=(), geolocation=(), microphone=()",
  "Strict-Transport-Security":"max-age=31536000",
};
const json = (status, body) => new Response(JSON.stringify(body), {status, headers:{"Content-Type":"application/json; charset=utf-8", "Cache-Control":"no-store", ...securityHeaders}});
const maxContactBodyBytes = 16 * 1024;
async function readLimitedBody(request) {
  const declaredLength = request.headers.get("Content-Length");
  if (declaredLength && (!/^\d+$/.test(declaredLength) || Number(declaredLength) > maxContactBodyBytes)) return null;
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
        return null;
      }
      chunks.push(value);
    }
  }
  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.byteLength; }
  return body;
}
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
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
  async fetch(request, env) {
  if (request.method !== "POST") return json(405, {error:"Deze methode is niet toegestaan"});
  const apiKey = env.RESEND_API_KEY;
  if (!apiKey) return json(503, {error:"Het verzenden is nog niet ingesteld"});

  let data;
  try {
    const body = await readLimitedBody(request);
    if (!body) return json(413, {error:"Het formulier is te groot."});
    data = JSON.parse(new TextDecoder().decode(body));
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
};
