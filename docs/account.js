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
const locales = ['fi','en','ru','sv','de'];
const messages = [
  ["Luo EleTV-tili", "Create an EleTV account", "Создать аккаунт EleTV", "Skapa ett EleTV-konto", "EleTV-Konto erstellen"],
  ["Kirjaudu EleTV:hen", "Sign in to EleTV", "Вход в EleTV", "Logga in på EleTV", "Bei EleTV anmelden"],
  ["Luo tili", "Create account", "Создать аккаунт", "Skapa konto", "Konto erstellen"],
  ["Kirjaudu sisään", "Sign in", "Войти", "Logga in", "Anmelden"],
  ["Yhdistä televisio", "Connect your TV", "Подключить телевизор", "Anslut din tv", "Fernseher verbinden"],
  ["Liian monta yritystä. Kokeile hetken päästä.", "Too many attempts. Try again shortly.", "Слишком много попыток. Повторите позже.", "För många försök. Försök igen om en stund.", "Zu viele Versuche. Bitte warte kurz."],
  ["Yhteys ei onnistunut. Kokeile uudelleen.", "Connection failed. Try again.", "Нет соединения. Повторите попытку.", "Anslutningen misslyckades. Försök igen.", "Verbindung fehlgeschlagen. Versuche es erneut."],
  ["Vaihda profiilikuva", "Change profile picture", "Изменить фото профиля", "Byt profilbild", "Profilbild ändern"],
  ["Profiilikuva tallennettu. Voit palata televisioon.", "Picture saved. Return to your TV.", "Фото сохранено. Вернитесь к телевизору.", "Bilden är sparad. Återgå till tv:n.", "Bild gespeichert. Zurück zum Fernseher."],
  ["QR-koodi vanheni. Avaa televisiossa uusi koodi.", "QR code expired. Open a new code on your TV.", "Срок действия QR-кода истёк. Откройте новый код на телевизоре.", "QR-koden har gått ut. Öppna en ny på tv:n.", "QR-Code abgelaufen. Öffne einen neuen Code am Fernseher."],
  ["Kuvaa ei voitu tallentaa. Kokeile toista kuvaa.", "Could not save this image. Try another.", "Не удалось сохранить фото. Попробуйте другое.", "Bilden kunde inte sparas. Prova en annan.", "Bild konnte nicht gespeichert werden. Wähle ein anderes."],
  ["Avaa EleTV televisiossa ja skannaa siellä näkyvä QR-koodi.", "Open EleTV on your TV and scan the QR code shown there.", "Откройте EleTV на телевизоре и отсканируйте QR-код на экране.", "Öppna EleTV på tv:n och skanna QR-koden på skärmen.", "Öffne EleTV am Fernseher und scanne den angezeigten QR-Code."],
  ["EleTV:n tilipalvelua ei ole vielä määritetty.", "The EleTV account service is not configured.", "Сервис аккаунтов EleTV не настроен.", "EleTV:s kontotjänst är inte konfigurerad.", "Der EleTV-Kontodienst ist nicht eingerichtet."],
  ["Vahvista sähköposti", "Verify email", "Подтвердить почту", "Bekräfta e-postadress", "E-Mail bestätigen"],
  ["Jos saat sähköpostiin vahvistuslinkin, avaa se, palaa tähän välilehteen ja paina Takaisin kirjautumiseen. Jos saat koodin, syötä se tähän.", "Enter the code from your email. If you received a link, open it, return here and choose Back to sign in.", "Введите код из письма. Если пришла ссылка, откройте её, вернитесь сюда и нажмите «Вернуться ко входу».", "Ange koden i mejlet. Om du fick en länk, öppna den, återvänd hit och välj Tillbaka till inloggningen.", "Gib den Code aus der E-Mail ein. Bei einem Link öffne ihn, kehre hierher zurück und wähle Zurück zur Anmeldung."],
  ["Tilin luonti epäonnistui. Tarkista tiedot tai kokeile kirjautua.", "Could not create account. Check your details or try signing in.", "Не удалось создать аккаунт. Проверьте данные или попробуйте войти.", "Kontot kunde inte skapas. Kontrollera uppgifterna eller logga in.", "Konto konnte nicht erstellt werden. Prüfe deine Angaben oder melde dich an."],
  ["Kirjautuminen epäonnistui. Tarkista sähköposti, salasana ja sähköpostin vahvistus.", "Sign-in failed. Check your email and password and confirm your email address.", "Войти не удалось. Проверьте почту и пароль и подтвердите адрес почты.", "Inloggningen misslyckades. Kontrollera e-post och lösenord och bekräfta adressen.", "Anmeldung fehlgeschlagen. Prüfe E-Mail und Passwort und bestätige deine E-Mail-Adresse."],
  ["Vahvistuskoodi on virheellinen tai vanhentunut.", "Invalid or expired code.", "Неверный или просроченный код.", "Ogiltig eller utgången kod.", "Code ungültig oder abgelaufen."],
  ["Kirjautuminen hyväksytty", "Sign-in approved", "Вход разрешён", "Inloggning godkänd", "Anmeldung bestätigt"],
  ["Voit palata televisioon. EleTV viimeistelee kirjautumisen automaattisesti.", "Return to your TV. EleTV will finish signing you in.", "Вернитесь к телевизору. EleTV завершит вход автоматически.", "Återgå till tv:n. EleTV slutför inloggningen automatiskt.", "Kehre zum Fernseher zurück. EleTV schließt die Anmeldung ab."],
  ["Tämä QR-koodi on jo käytetty tai vanhentunut. Avaa televisiossa uusi QR-koodi.", "QR code used or expired. Open a new code on your TV.", "QR-код использован или устарел. Откройте новый код на телевизоре.", "QR-koden är använd eller utgången. Öppna en ny på tv:n.", "QR-Code verwendet oder abgelaufen. Öffne einen neuen Code am Fernseher."],
  ["Hyväksyntä epäonnistui. Tarkista, että sähköpostiosoite on vahvistettu.", "Approval failed. Check that you verified your email address.", "Не удалось разрешить вход. Убедитесь, что адрес почты подтверждён.", "Godkännandet misslyckades. Kontrollera att e-postadressen är bekräftad.", "Bestätigung fehlgeschlagen. Prüfe, ob deine E-Mail-Adresse bestätigt ist."],
  ["TV:n tunniste", "TV code", "Код телевизора", "Tv-kod", "TV-Code"],
  ["Sähköposti", "Email", "Электронная почта", "E-post", "E-Mail"],
  ["Salasana", "Password", "Пароль", "Lösenord", "Passwort"],
  ["Sähköpostin vahvistuskoodi", "Email verification code", "Код из письма", "Kod från mejlet", "Code aus der E-Mail"],
  ["Takaisin kirjautumiseen", "Back to sign in", "Вернуться ко входу", "Tillbaka till inloggningen", "Zurück zur Anmeldung"],
  ["Varmista, että tunniste vastaa televisiossa näkyvää tunnistetta.", "Check that this code matches the one on your TV.", "Сверьте этот код с кодом на телевизоре.", "Kontrollera att koden stämmer med den på tv:n.", "Vergleiche den Code mit dem auf deinem Fernseher."],
  ["Valitse kuva puhelimestasi. Kuva rajataan neliöksi.", "Select a photo. It will be cropped to a square.", "Выберите фото. Оно будет обрезано до квадрата.", "Välj en bild. Den beskärs till en kvadrat.", "Wähle ein Foto. Es wird quadratisch zugeschnitten."],
  ["Profiilikuva", "Profile picture", "Фото профиля", "Profilbild", "Profilbild"],
  ["Tallenna profiilikuva", "Save profile picture", "Сохранить фото", "Spara profilbild", "Profilbild speichern"],
  ["Kieli", "Language", "Язык", "Språk", "Sprache"]
];
const selector = el('lang');
const preferred = [link.get('lang'), ...(navigator.languages || []), navigator.language]
  .map(value => (value || '').toLowerCase().split('-')[0]).find(code => locales.includes(code));
let locale = locales.indexOf(preferred || 'en');
const t = index => messages[index][locale];
function translate(code) {
  const previous = locale;
  locale = locales.indexOf(code);
  if (locale < 0) locale = 1;
  selector.value = document.documentElement.lang = locales[locale];
  selector.setAttribute('aria-label', t(messages.length - 1));
  document.querySelectorAll('[data-i]').forEach(node => node.textContent = t(node.dataset.i));
  for (const id of ['title','submit','switch','status']) {
    const node = el(id);
    const index = messages.findIndex(row => row[previous] === node.textContent);
    if (index >= 0) node.textContent = t(index);
  }
  document.title = 'EleTV · ' + t(4);
}
translate(locales[locale]);
selector.addEventListener('change', () => translate(selector.value));
el('title').textContent = t(4);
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
  el("title").textContent = createAccount ? t(0) : t(1);
  el("submit").textContent = createAccount ? t(2) : t(3);
  el("switch").textContent = createAccount ? t(3) : t(2);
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
  el("title").textContent = t(4);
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
        ? t(5)
        : error.http >= 500 || !error.http
          ? t(6)
          : errorMessage(error);
    } finally {
      controls.forEach(control => control.disabled = false);
    }
  });
}

if (/^[0-9a-f]{64}$/.test(avatarTicket) &&
    /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(config?.projectUrl || "") && config?.publishableKey) {
  el("title").textContent = t(7);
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
    status.textContent = t(8);
  }, error => error.http === 410 ? t(9)
    : t(10));
} else if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(pair)
    || !/^[0-9a-f]{64}$/.test(approval)) {
  status.textContent = t(11);
} else if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(config?.projectUrl || "")
    || !config?.publishableKey) {
  status.textContent = t(12);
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
    el("title").textContent = t(13);
    status.textContent = t(14);
    show("verify");
    el("otp").focus();
  }, () => createAccount ? t(15)
    : t(16));

  submit("verify", async () => {
    const data = await auth("verify", { email: verificationEmail, token: el("otp").value, type: "email" });
    confirmed(data.access_token);
  }, () => t(17));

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
    el("title").textContent = t(18);
    status.textContent = t(19);
  }, error => error.http === 410
    ? t(20)
    : t(21));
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
