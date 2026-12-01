"use strict";

const el = id => document.getElementById(id);
const status = el("status");
const config = window.ELETV_CONFIG;
let fragment = location.hash.slice(1);
// Android builds before 0.7.42 URL-encode the entire fragment at once.
if (fragment.startsWith("pair%3D") || fragment.startsWith("pair%3d")) {
  try {
    fragment = decodeURIComponent(fragment);
  } catch {
    fragment = "";
  }
}
const link = new URLSearchParams(fragment);
const avatarTicket = link.get("avatar") || "";
const pair = link.get("pair") || "";
const approval = link.get("approval") || "";
let createAccount = link.get("mode") === "create";
let sessionToken = "";
let verificationEmail = "";

function show(form) {
  for (const id of ["credentials", "verify", "approve", "avatar"]) el(id).hidden = id !== form;
}

function showCredentials() {
  el("title").textContent = createAccount ? "Luo EleTV-tili" : "Kirjaudu EleTV:hen";
  el("submit").textContent = createAccount ? "Luo tili" : "Kirjaudu sisään";
  el("switch").textContent = createAccount ? "Kirjaudu sisään" : "Luo tili";
  el("password").autocomplete = createAccount ? "new-password" : "current-password";
  el("password").minLength = createAccount ? 8 : 1;
  show("credentials");
}

async function post(path, payload, headers) {
  const response = await fetch(config.projectUrl + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error("Request failed");
    error.http = response.status;
    throw error;
  }
  return data;
}

function auth(path, payload) {
  return post("/auth/v1/" + path, payload, { apikey: config.publishableKey });
}

function confirmed(token) {
  if (!token) throw new Error("Missing session");
  sessionToken = token;
  el("title").textContent = "Yhdistä televisio";
  el("password").value = "";
  el("otp").value = "";
  status.textContent = "";
  show("approve");
  el("approve").querySelector("button").focus();
}

function submit(id, action, errorMessage) {
  el(id).addEventListener("submit", async event => {
    event.preventDefault();
    const controls = Array.from(event.currentTarget.elements);
    controls.forEach(control => control.disabled = true);
    status.textContent = "";
    try {
      await action();
    } catch (error) {
      status.textContent = error.http === 429
        ? "Liian monta yritystä. Kokeile hetken päästä."
        : error.http >= 500 || !error.http
          ? "Yhteys ei onnistunut. Kokeile uudelleen."
          : errorMessage(error);
    } finally {
      controls.forEach(control => control.disabled = false);
    }
  });
}

if (/^[0-9a-f]{64}$/.test(avatarTicket) &&
    /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(config?.projectUrl || "") && config?.publishableKey) {
  el("title").textContent = "Vaihda profiilikuva";
  show("avatar");
  submit("avatar", async () => {
    const jpeg = await avatarJpeg(el("avatar-file").files[0]);
    const response = await fetch(config.projectUrl + "/functions/v1/eletv-avatar", {
      method: "POST",
      headers: {
        apikey: config.publishableKey,
        ...(config.avatarGatewayKey ? { Authorization: "Bearer " + config.avatarGatewayKey } : {}),
        "Content-Type": "image/jpeg",
        "X-Avatar-Ticket": avatarTicket,
      },
      body: jpeg,
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) {
      const error = new Error("Avatar upload failed");
      error.http = response.status;
      throw error;
    }
    history.replaceState(null, "", location.pathname);
    show("");
    status.textContent = "Profiilikuva tallennettu. Voit palata televisioon.";
  }, error => error.http === 410 ? "QR-koodi vanheni. Avaa televisiossa uusi koodi."
    : "Kuvaa ei voitu tallentaa. Kokeile toista kuvaa.");
} else if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(pair)
    || !/^[0-9a-f]{64}$/.test(approval)) {
  status.textContent = "Avaa EleTV televisiossa ja skannaa siellä näkyvä QR-koodi.";
} else if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(config?.projectUrl || "")
    || !config?.publishableKey) {
  status.textContent = "EleTV:n tilipalvelua ei ole vielä määritetty.";
} else {
  el("pair-code").textContent = pair.slice(0, 6).toUpperCase();
  el("pair-label").hidden = false;
  showCredentials();

  el("switch").addEventListener("click", () => {
    createAccount = !createAccount;
    status.textContent = "";
    showCredentials();
  });
  el("back").addEventListener("click", () => {
    createAccount = false;
    status.textContent = "";
    showCredentials();
  });

  submit("credentials", async () => {
    const email = el("email").value.trim();
    const password = el("password").value;
    if (!createAccount) {
      const data = await auth("token?grant_type=password", { email, password });
      confirmed(data.access_token);
      return;
    }
    const data = await auth("signup", { email, password });
    el("password").value = "";
    if (data.access_token) {
      confirmed(data.access_token);
      return;
    }
    verificationEmail = email;
    el("title").textContent = "Vahvista sähköposti";
    status.textContent = "Jos saat sähköpostiin vahvistuslinkin, avaa se, palaa tähän välilehteen ja paina Takaisin kirjautumiseen. Jos saat koodin, syötä se tähän.";
    show("verify");
    el("otp").focus();
  }, () => createAccount ? "Tilin luonti epäonnistui. Tarkista tiedot tai kokeile kirjautua."
    : "Kirjautuminen epäonnistui. Tarkista sähköposti, salasana ja sähköpostin vahvistus.");

  submit("verify", async () => {
    const data = await auth("verify", { email: verificationEmail, token: el("otp").value, type: "email" });
    confirmed(data.access_token);
  }, () => "Vahvistuskoodi on virheellinen tai vanhentunut.");

  submit("approve", async () => {
    const result = await post("/rest/v1/rpc/eletv_client_account", { action: "approve", pair, approval },
      { apikey: config.publishableKey, Authorization: "Bearer " + sessionToken });
    if (result.state !== "approved") {
      const error = new Error("Approval denied");
      error.http = result.state === "expired" ? 410 : 403;
      throw error;
    }
    sessionToken = "";
    history.replaceState(null, "", location.pathname);
    show("");
    el("title").textContent = "Kirjautuminen hyväksytty";
    status.textContent = "Voit palata televisioon. EleTV viimeistelee kirjautumisen automaattisesti.";
  }, error => error.http === 410
    ? "Tämä QR-koodi on jo käytetty tai vanhentunut. Avaa televisiossa uusi QR-koodi."
    : "Hyväksyntä epäonnistui. Tarkista, että sähköpostiosoite on vahvistettu.");
}

async function avatarJpeg(file) {
  if (!file || file.size > 30 * 1024 * 1024) {
    throw Object.assign(new Error("Unsupported image"), { http: 415 });
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode().catch(() => {
      throw Object.assign(new Error("Unsupported image"), { http: 415 });
    });
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const context = canvas.getContext("2d", { alpha: false });
    context.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2,
      side, side, 0, 0, 256, 256);
    return await new Promise((resolve, reject) => canvas.toBlob(
      blob => blob ? resolve(blob) : reject(new Error("JPEG conversion failed")), "image/jpeg", 0.85));
  } finally {
    URL.revokeObjectURL(url);
  }
}
