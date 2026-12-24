const API_BASE = "https://discord.com/api/v10";
const STORAGE_KEY = "lloyd_discord_bot_token";

const $ = (id) => document.getElementById(id);

let currentToken = "";

function showBanner(msg, type = "ok") {
  const el = $("statusBanner");
  el.textContent = msg;
  el.className = `status-banner ${type}`;
  el.classList.remove("hidden");
  clearTimeout(showBanner._t);
  showBanner._t = setTimeout(() => el.classList.add("hidden"), 4500);
}

function setLoading(btnId, loading) {
  const btn = $(btnId);
  btn.disabled = loading;
  btn.querySelector(".spinner").classList.toggle("hidden", !loading);
}

function normalizeToken(raw) {
  return raw.trim().replace(/^Bot\s+/i, "");
}

async function discordFetch(path, token, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Authorization": `Bot ${token}`,
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  if (!res.ok) {
    let detail = "";
    try {
      const data = await res.json();
      detail = data.message || JSON.stringify(data);
    } catch (_) {}
    const err = new Error(detail || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

function getAvatarUrl(user) {
  if (user.avatar) {
    const ext = user.avatar.startsWith("a_") ? "gif" : "png";
    return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=128`;
  }
  return "icons/icon-96.png";
}

function getGuildIconUrl(guild) {
  if (guild.icon) {
    return `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=64`;
  }
  return null;
}

function renderGuilds(guilds) {
  const list = $("guildList");
  list.innerHTML = "";
  $("guildCount").textContent = String(guilds.length);

  if (!guilds.length) {
    const empty = document.createElement("div");
    empty.className = "muted";
    empty.textContent = "บอทยังไม่ได้ถูกเชิญเข้าเซิร์ฟเวอร์ใดๆ";
    list.appendChild(empty);
    return;
  }

  for (const g of guilds) {
    const item = document.createElement("div");
    item.className = "guild-item";

    const iconUrl = getGuildIconUrl(g);
    if (iconUrl) {
      const img = document.createElement("img");
      img.className = "guild-icon";
      img.src = iconUrl;
      img.alt = g.name;
      item.appendChild(img);
    } else {
      const fallback = document.createElement("div");
      fallback.className = "guild-icon";
      fallback.textContent = (g.name || "?").slice(0, 2).toUpperCase();
      item.appendChild(fallback);
    }

    const meta = document.createElement("div");
    const name = document.createElement("div");
    name.className = "guild-name";
    name.textContent = g.name;
    const id = document.createElement("div");
    id.className = "guild-id";
    id.textContent = g.id;
    meta.appendChild(name);
    meta.appendChild(id);
    item.appendChild(meta);
    list.appendChild(item);
  }
}

async function loginWithToken(rawToken, save = true) {
  const token = normalizeToken(rawToken);
  if (!token) {
    showBanner("กรุณาวาง Bot Token ก่อนครับ", "err");
    return;
  }

  setLoading("connectBtn", true);
  try {
    const t0 = performance.now();
    const me = await discordFetch("/users/@me", token);
    const latency = Math.round(performance.now() - t0);

    if (!me.bot) {
      throw new Error("โทเค็นนี้ไม่ใช่ Bot Token (รองรับเฉพาะบัญชีบอทเท่านั้น)");
    }

    const guilds = await discordFetch("/users/@me/guilds", token);

    currentToken = token;
    if (save && typeof browser !== "undefined" && browser.storage) {
      await browser.storage.local.set({ [STORAGE_KEY]: token });
    }

    $("botAvatar").src = getAvatarUrl(me);
    $("botName").textContent = me.global_name || me.username;
    $("botHandle").textContent =
      me.discriminator && me.discriminator !== "0"
        ? `@${me.username}#${me.discriminator}`
        : `@${me.username}`;
    $("botId").textContent = me.id;
    $("apiLatency").textContent = `${latency} ms`;
    $("tokenStatus").textContent = "เชื่อมต่อแล้ว";

    renderGuilds(guilds);

    $("loginView").classList.add("hidden");
    $("dashView").classList.remove("hidden");
    $("logoutBtn").classList.remove("hidden");
    showBanner(`เข้าสู่ระบบบอท ${me.username} สำเร็จ!`, "ok");
  } catch (err) {
    let msg = err.message || "เชื่อมต่อไม่สำเร็จ";
    if (err.status === 401) {
      msg = "Bot Token ไม่ถูกต้องหรือถูก Reset แล้ว (401 Unauthorized)";
    } else if (err.status === 429) {
      msg = "เรียก API ถี่เกินไป กรุณารอสักครู่ (429 Rate Limit)";
    }
    showBanner(msg, "err");
  } finally {
    setLoading("connectBtn", false);
  }
}

$("toggleTokenBtn").addEventListener("click", () => {
  const input = $("tokenInput");
  const isPwd = input.type === "password";
  input.type = isPwd ? "text" : "password";
  $("toggleTokenBtn").textContent = isPwd ? "ซ่อน" : "แสดง";
});

$("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  loginWithToken($("tokenInput").value, $("rememberToken").checked);
});

$("logoutBtn").addEventListener("click", async () => {
  currentToken = "";
  if (typeof browser !== "undefined" && browser.storage) {
    await browser.storage.local.remove(STORAGE_KEY);
  }
  $("tokenInput").value = "";
  $("dashView").classList.add("hidden");
  $("loginView").classList.remove("hidden");
  $("logoutBtn").classList.add("hidden");
  showBanner("ออกจากระบบและล้างโทเค็นในเครื่องแล้ว", "ok");
});

$("copyIdBtn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("botId").textContent);
    showBanner("คัดลอก Bot ID แล้ว", "ok");
  } catch (_) {
    showBanner("ไม่สามารถคัดลอกได้", "err");
  }
});

$("refreshBtn").addEventListener("click", async () => {
  if (!currentToken) return;
  try {
    const guilds = await discordFetch("/users/@me/guilds", currentToken);
    renderGuilds(guilds);
    showBanner("อัปเดตรายชื่อเซิร์ฟเวอร์แล้ว", "ok");
  } catch (err) {
    showBanner("รีเฟรชไม่สำเร็จ: " + err.message, "err");
  }
});

$("sendMsgForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const channelId = $("channelIdInput").value.trim();
  const content = $("messageInput").value.trim();
  if (!channelId || !content) return;

  setLoading("sendMsgBtn", true);
  try {
    await discordFetch(`/channels/${encodeURIComponent(channelId)}/messages`, currentToken, {
      method: "POST",
      body: JSON.stringify({ content })
    });
    $("messageInput").value = "";
    showBanner("ส่งข้อความทดสอบเข้า Discord สำเร็จ!", "ok");
  } catch (err) {
    showBanner("ส่งไม่สำเร็จ: " + (err.message || err.status), "err");
  } finally {
    setLoading("sendMsgBtn", false);
  }
});

$("openTabBtn").addEventListener("click", () => {
  if (typeof browser !== "undefined" && browser.tabs) {
    browser.tabs.create({ url: browser.runtime.getURL("popup.html") });
  } else {
    window.open("popup.html", "_blank");
  }
});

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.add("hidden"));
    tab.classList.add("active");
    $(`tab-${tab.dataset.tab}`).classList.remove("hidden");
  });
});

// Auto-restore saved token on open
(async () => {
  if (typeof browser !== "undefined" && browser.storage) {
    const saved = await browser.storage.local.get(STORAGE_KEY);
    if (saved && saved[STORAGE_KEY]) {
      $("tokenInput").value = saved[STORAGE_KEY];
      loginWithToken(saved[STORAGE_KEY], true);
    }
  }
})();
