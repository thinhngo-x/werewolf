"use strict";
// Werewolf without a game master. The server sends each phone only what its player may know (see app.py).

const ROLE_ORDER = ["werewolf", "seer", "doctor", "witch", "hunter", "cupid", "villager"];
const EMOJI = { werewolf: "🐺", seer: "🔮", doctor: "🩺", witch: "🧪", hunter: "🏹", cupid: "💘", villager: "🧑‍🌾" };

const T = {
  en: {
    title: "Werewolf", tagline: "No narrator needed: everyone plays on their own phone, the app runs the game.",
    yourName: "Your name", create: "Create a game", or: "or join one", code: "Room code", join: "Join",
    how: "How it works",
    howText: [
      "One person creates a game and shares the 4-letter code. Everyone joins from their own phone (4 to 20 players).",
      "The host picks the roles (a suggestion fits the number of players) and starts. Each phone shows its own role: keep it hidden.",
      "At night EVERY living player has something to tap (sleepers tap a glowing star), so nobody can tell from the tapping who is awake. The night ends when everyone has answered. Voting happens only in the day.",
      "In the morning the app tells who died. Talk, accuse, defend, then everyone votes. Most votes is eliminated; a tie, or more 'no one' votes, saves everybody.",
      "The village wins when every werewolf is gone; the werewolves win when they are as many as everyone else.",
    ],
    roles: {
      werewolf: ["Werewolf", "Werewolves", "Each night, agree with the other werewolves on a victim. You win when the werewolves are as many as everyone else."],
      seer: ["Seer", "Seer", "Each night, look at one player and learn whether they are a werewolf."],
      doctor: ["Doctor", "Doctor", "Each night, protect one player from the werewolves. Not the same player two nights in a row."],
      witch: ["Witch", "Witch", "At night you learn the werewolves' victim. Once per game you may save them, and once per game you may poison someone."],
      hunter: ["Hunter", "Hunter", "When you die, by night or by vote, you shoot one player who dies with you."],
      cupid: ["Cupid", "Cupid", "On the first night, make two players fall in love. If one dies, the other dies of grief. Lovers from opposite sides win together if they are the last two alive."],
      villager: ["Villager", "Villagers", "No power, only your wits: find the werewolves and vote them out."],
    },
    lobby: "Lobby", share: "Share link", copied: "Link copied", players: "Players", host: "host",
    kick: "Remove", makeHost: "Make host", addBot: "Add a bot", botHelp: "to try the game without enough people: bots play at random.", setup: "Roles", auto: "Suggested", custom: "Custom",
    villagersAuto: "the rest", settings: "Rules", reveal: "Show a dead player's role", deadSee: "Dead players see every role",
    doctorSelf: "Doctor may protect themself", discuss: "Discussion time", nightT: "Night time limit", voteT: "Vote time limit",
    noLimit: "no limit", start: "Start the game", leave: "Leave", needPlayers: n => `Need at least ${n} players.`,
    badRoles: "Need at least 1 werewolf, fewer werewolves than other players, and no more roles than players.",
    waitHost: "Waiting for the host to start…", narrator: "Narrator voice on this phone",
    night: n => `Night ${n}`, day: n => `Day ${n}`, vote: n => `Vote · day ${n}`, hunterPh: "The hunter takes aim", end: "Game over",
    tapRole: "Tap to see your role (keep it hidden)", yourRole: "Your role", hide: "tap to hide",
    pack: "Your pack", lover: p => `💘 You are in love with ${p}. If one of you dies, so does the other.`,
    cupidNote: (a, b) => `💘 You made ${a} and ${b} fall in love.`,
    seerNote: (d, p, w) => `🔮 Night ${d}: ${p} ${w ? "IS a werewolf 🐺" : "is not a werewolf"}`,
    task: {
      sleep: ["You are asleep", "Tap the glowing star, then confirm. This is not a vote: everyone taps something at night so nobody can tell who is awake. You vote in the day."],
      wolf: ["Werewolves, choose a victim", "Agree with your pack. If you disagree, the most-picked player is attacked (ties: random)."],
      seer: ["Seer, look at someone", "You will learn whether they are a werewolf. Your choice is final."],
      doctor: ["Doctor, protect someone", "That player survives a werewolf attack tonight."],
      cupid: ["Cupid, choose two lovers", "Pick two players (you may pick yourself). They will learn who their lover is."],
      hunter: ["Hunter, take your shot", "Choose who dies with you."],
      vote: ["Vote", "Who should be eliminated? Most votes is out. A tie saves everybody."],
    },
    witchTitle: "Witch", witchVictim: p => `The werewolves attacked ${p}.`, witchNoVictim: "The werewolves attacked nobody tonight.",
    heal: "Use the healing potion", poison: "Poison someone (optional)", noPoison: "No one", witchNone: "Your potions are used up. Tap OK.",
    ok: "OK", confirm: "Confirm", change: "Change", noOne: "No one", skipShot: "Don't shoot",
    submitted: "Done ✓", waiting: (a, b) => `${a} of ${b} done`, waitFor: "Waiting for the others…",
    discussion: "Discuss. Who are the werewolves? When you're ready, tap below; the vote starts when everyone is ready or time runs out.",
    ready: "I'm ready to vote", notReady: "Not ready yet", hunterWait: "The hunter is choosing a target…",
    dead: "You are dead. Stay quiet and enjoy the show.", deadSee: "You can see everyone's role.",
    hostTools: "Host", skip: "Don't wait any longer", skipHelp: "Moves on now; anyone who hasn't answered does nothing.", abort: "End the game",
    again: "Play again", log: "What happened", roleList: "Roles",
    win: { village: "🧑‍🌾 The village wins!", wolves: "🐺 The werewolves win!", lovers: "💘 The lovers win!", nobody: "Nobody survived.", aborted: "The game was ended by the host." },
    ev: {
      night: d => `🌙 Night ${d}`, dayH: d => `☀️ Day ${d}`, quiet: "Nobody died last night.",
      dNight: p => `${p} was found dead.`, dVote: p => `${p} was voted out.`, dHunter: p => `${p} was shot.`,
      dHeart: p => `${p} died of a broken heart.`, was: r => ` They were the ${r}.`,
      shot: (a, p) => `🏹 ${a}, the Hunter, fires at ${p}.`, noshot: a => `🏹 ${a} didn't shoot.`,
      votes: "Votes: ", noOut: "Nobody was voted out.", none: "no one",
    },
    say: { night: "Night falls. Everyone, look at your phone and do your task.", day: "Morning. Time to talk.", vote: "Time to vote.", hunter: "The hunter takes aim.", test: "The narrator is on." },
    noVoice: "This phone has no English voice: install one in the phone's text-to-speech settings.", noSpeech: "This browser cannot speak.",
    errs: { name: "Enter a name (1 to 20 characters).", no_room: "No game with that code.", in_game: "That game has already started.",
            full: "That game is full.", name_taken: "That name is taken in this game.", slow_down: "Too many tries, wait a bit.",
            busy: "Server busy, try again later.", gone: "You are no longer in that game.", lost: "Connection lost, reconnecting…" },
  },
  vi: {
    title: "Ma Sói", tagline: "Không cần quản trò: mỗi người chơi trên điện thoại của mình, ứng dụng điều khiển ván chơi.",
    yourName: "Tên của bạn", create: "Tạo ván mới", or: "hoặc tham gia", code: "Mã phòng", join: "Vào",
    how: "Cách chơi",
    howText: [
      "Một người tạo ván và chia sẻ mã 4 chữ. Mọi người vào bằng điện thoại riêng (4 đến 20 người).",
      "Chủ phòng chọn vai (có gợi ý theo số người) rồi bắt đầu. Mỗi điện thoại hiện vai của mình: giữ bí mật.",
      "Ban đêm MỌI người còn sống đều phải bấm (người ngủ chạm vào ngôi sao đang sáng), nên không ai đoán được ai đang thức. Đêm kết thúc khi mọi người đã trả lời. Chỉ bỏ phiếu vào ban ngày.",
      "Buổi sáng ứng dụng báo ai đã chết. Thảo luận, buộc tội, bào chữa, rồi mọi người bỏ phiếu. Ai nhiều phiếu nhất bị loại; hoà phiếu, hoặc phiếu 'không ai' nhiều hơn, thì không ai bị loại.",
      "Dân làng thắng khi hết ma sói; ma sói thắng khi số ma sói bằng số người còn lại.",
    ],
    roles: {
      werewolf: ["Ma sói", "Ma sói", "Mỗi đêm, cùng các ma sói khác chọn một nạn nhân. Bạn thắng khi số ma sói bằng số người còn lại."],
      seer: ["Tiên tri", "Tiên tri", "Mỗi đêm, soi một người để biết họ có phải ma sói không."],
      doctor: ["Bảo vệ", "Bảo vệ", "Mỗi đêm, bảo vệ một người khỏi ma sói. Không được bảo vệ cùng một người hai đêm liền."],
      witch: ["Phù thủy", "Phù thủy", "Ban đêm bạn biết nạn nhân của ma sói. Mỗi ván bạn được cứu một lần và đầu độc một lần."],
      hunter: ["Thợ săn", "Thợ săn", "Khi chết, dù ban đêm hay bị bỏ phiếu, bạn được bắn một người chết theo."],
      cupid: ["Thần tình yêu", "Thần tình yêu", "Đêm đầu tiên, ghép đôi hai người. Nếu một người chết, người kia chết theo. Nếu đôi tình nhân thuộc hai phe và là hai người cuối cùng còn sống, họ cùng thắng."],
      villager: ["Dân làng", "Dân làng", "Không có năng lực, chỉ có trí óc: tìm ra ma sói và bỏ phiếu loại họ."],
    },
    lobby: "Phòng chờ", share: "Chia sẻ link", copied: "Đã chép link", players: "Người chơi", host: "chủ phòng",
    kick: "Mời ra", makeHost: "Giao chủ phòng", addBot: "Thêm bot", botHelp: "để thử khi chưa đủ người: bot chơi ngẫu nhiên.", setup: "Vai", auto: "Gợi ý", custom: "Tự chọn",
    villagersAuto: "số còn lại", settings: "Luật", reveal: "Lộ vai người chết", deadSee: "Người chết thấy vai của mọi người",
    doctorSelf: "Bảo vệ được tự bảo vệ mình", discuss: "Thời gian thảo luận", nightT: "Giới hạn thời gian ban đêm", voteT: "Giới hạn thời gian bỏ phiếu",
    noLimit: "không giới hạn", start: "Bắt đầu", leave: "Rời phòng", needPlayers: n => `Cần ít nhất ${n} người.`,
    badRoles: "Cần ít nhất 1 ma sói, ít ma sói hơn số người còn lại, và không nhiều vai hơn số người.",
    waitHost: "Đang chờ chủ phòng bắt đầu…", narrator: "Giọng dẫn truyện trên điện thoại này",
    night: n => `Đêm ${n}`, day: n => `Ngày ${n}`, vote: n => `Bỏ phiếu · ngày ${n}`, hunterPh: "Thợ săn đang ngắm bắn", end: "Hết ván",
    tapRole: "Chạm để xem vai (giữ bí mật)", yourRole: "Vai của bạn", hide: "chạm để ẩn",
    pack: "Bầy sói", lover: p => `💘 Bạn đang yêu ${p}. Nếu một người chết, người kia cũng chết.`,
    cupidNote: (a, b) => `💘 Bạn đã ghép đôi ${a} và ${b}.`,
    seerNote: (d, p, w) => `🔮 Đêm ${d}: ${p} ${w ? "LÀ ma sói 🐺" : "không phải ma sói"}`,
    task: {
      sleep: ["Bạn đang ngủ", "Chạm vào ngôi sao đang sáng rồi xác nhận. Đây không phải bỏ phiếu: ban đêm ai cũng phải bấm để không ai biết ai đang thức. Bỏ phiếu là vào ban ngày."],
      wolf: ["Ma sói, chọn nạn nhân", "Thống nhất với bầy. Nếu không thống nhất, người bị chọn nhiều nhất sẽ bị tấn công (hoà: ngẫu nhiên)."],
      seer: ["Tiên tri, soi một người", "Bạn sẽ biết người đó có phải ma sói không. Lựa chọn không đổi được."],
      doctor: ["Bảo vệ, chọn người để bảo vệ", "Người đó sống sót nếu bị ma sói tấn công đêm nay."],
      cupid: ["Thần tình yêu, chọn hai người", "Chọn hai người (có thể chọn chính mình). Họ sẽ biết người yêu của mình là ai."],
      hunter: ["Thợ săn, hãy bắn", "Chọn người chết cùng bạn."],
      vote: ["Bỏ phiếu", "Ai nên bị loại? Nhiều phiếu nhất bị loại. Hoà phiếu thì không ai bị loại."],
    },
    witchTitle: "Phù thủy", witchVictim: p => `Ma sói đã tấn công ${p}.`, witchNoVictim: "Đêm nay ma sói không tấn công ai.",
    heal: "Dùng thuốc cứu", poison: "Đầu độc một người (không bắt buộc)", noPoison: "Không ai", witchNone: "Bạn đã dùng hết thuốc. Bấm OK.",
    ok: "OK", confirm: "Xác nhận", change: "Đổi", noOne: "Không ai", skipShot: "Không bắn",
    submitted: "Xong ✓", waiting: (a, b) => `${a}/${b} người xong`, waitFor: "Đang chờ những người khác…",
    discussion: "Thảo luận. Ai là ma sói? Khi sẵn sàng thì bấm bên dưới; bỏ phiếu bắt đầu khi mọi người sẵn sàng hoặc hết giờ.",
    ready: "Tôi sẵn sàng bỏ phiếu", notReady: "Chưa sẵn sàng", hunterWait: "Thợ săn đang chọn mục tiêu…",
    dead: "Bạn đã chết. Giữ im lặng và xem tiếp nhé.", deadSee: "Bạn thấy được vai của mọi người.",
    hostTools: "Chủ phòng", skip: "Không chờ nữa", skipHelp: "Chuyển tiếp ngay; ai chưa trả lời coi như không làm gì.", abort: "Kết thúc ván",
    again: "Chơi lại", log: "Diễn biến", roleList: "Vai",
    win: { village: "🧑‍🌾 Dân làng thắng!", wolves: "🐺 Ma sói thắng!", lovers: "💘 Đôi tình nhân thắng!", nobody: "Không ai sống sót.", aborted: "Chủ phòng đã kết thúc ván." },
    ev: {
      night: d => `🌙 Đêm ${d}`, dayH: d => `☀️ Ngày ${d}`, quiet: "Đêm qua không ai chết.",
      dNight: p => `${p} được phát hiện đã chết.`, dVote: p => `${p} bị bỏ phiếu loại.`, dHunter: p => `${p} bị bắn chết.`,
      dHeart: p => `${p} chết vì đau lòng.`, was: r => ` Vai: ${r}.`,
      shot: (a, p) => `🏹 Thợ săn ${a} bắn ${p}.`, noshot: a => `🏹 ${a} không bắn.`,
      votes: "Phiếu: ", noOut: "Không ai bị loại.", none: "không ai",
    },
    say: { night: "Màn đêm buông xuống. Mọi người hãy nhìn điện thoại và làm nhiệm vụ.", day: "Trời sáng. Mọi người thảo luận.", vote: "Đến giờ bỏ phiếu.", hunter: "Thợ săn đang ngắm bắn.", test: "Giọng dẫn truyện đã bật." },
    noVoice: "Điện thoại này chưa có giọng tiếng Việt: cài thêm trong phần cài đặt chuyển văn bản thành giọng nói (Android: Google Text-to-Speech → Tiếng Việt; iPhone: Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Việt).", noSpeech: "Trình duyệt này không đọc được.",
    errs: { name: "Nhập tên (1 đến 20 ký tự).", no_room: "Không có ván nào với mã này.", in_game: "Ván này đã bắt đầu.",
            full: "Ván đã đủ người.", name_taken: "Tên này đã có người dùng.", slow_down: "Thử quá nhiều, chờ một chút.",
            busy: "Máy chủ bận, thử lại sau.", gone: "Bạn không còn trong ván đó.", lost: "Mất kết nối, đang kết nối lại…" },
  },
};

const S = {
  lang: localStorage.getItem("ww.lang") || ((navigator.language || "").startsWith("vi") ? "vi" : "en"),
  sess: JSON.parse(localStorage.getItem("ww.sess") || "null"),
  v: null, es: null, err: "", sel: {}, selKey: "", roleShown: false, roleKey: "", skew: 0, lost: false,
  narrate: localStorage.getItem("ww.narrate") === "1", spoken: null, logSeen: 0,
};
const L = () => T[S.lang];
const app = document.getElementById("app");

function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "class") e.className = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k instanceof Node ? k : String(k));
  return e;
}

function errText(code) { return L().errs[code] || code; }

async function post(path, body) {
  S.err = "";
  try {
    const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json();
    if (!r.ok) { S.err = errText(j.error); render(); return null; }
    return j;
  } catch (e) { S.err = errText("lost"); render(); return null; }
}

function act(action, extra) {
  const s = S.sess;
  return post("/api/act", Object.assign({ code: s.code, pid: s.pid, secret: s.secret, action }, extra || {}));
}

function saveSess(s) {
  S.sess = s;
  if (s) localStorage.setItem("ww.sess", JSON.stringify(s)); else localStorage.removeItem("ww.sess");
}

function connect() {
  if (S.es) S.es.close();
  const s = S.sess;
  const es = new EventSource(`/api/stream?c=${encodeURIComponent(s.code)}&p=${encodeURIComponent(s.pid)}&s=${encodeURIComponent(s.secret)}`);
  S.es = es;
  es.onmessage = ev => {
    S.v = JSON.parse(ev.data);
    S.skew = S.v.now - Date.now();
    S.lost = false;
    narrate();
    render();
  };
  es.addEventListener("gone", () => leaveLocal("gone"));
  es.onerror = () => {
    if (es.readyState === 2) leaveLocal("gone");   // refused (403): the room or the player no longer exists
    else { S.lost = true; render(); }                // network trouble: EventSource retries by itself
  };
}

function leaveLocal(err) {
  if (S.es) S.es.close();
  S.es = null; S.v = null; saveSess(null);
  S.err = err ? errText(err) : "";
  history.replaceState(null, "", "/");
  render();
}

const name = id => (S.v.players.find(p => p.id === id) || { name: "?" }).name;
const roleName = r => L().roles[r][0];

// ------------------------------------------------------------------ home

function renderHome() {
  document.body.className = "night";
  const hashCode = (location.hash.slice(1) || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
  const nm = h("input", { type: "text", maxlength: 20, placeholder: L().yourName, autocomplete: "nickname" });
  nm.value = localStorage.getItem("ww.name") || "";
  const cd = h("input", { type: "text", class: "code", maxlength: 4, placeholder: "ABCD", autocapitalize: "characters" });
  cd.value = hashCode;
  const go = async (path, body) => {
    localStorage.setItem("ww.name", nm.value.trim());
    const j = await post(path, body);
    if (j) { saveSess(j); history.replaceState(null, "", "/#" + j.code); connect(); }
  };
  const create = h("button", { class: "primary wide", onclick: () => go("/api/create", { name: nm.value }) }, L().create);
  const join = h("button", { class: hashCode ? "primary" : "", onclick: () => go("/api/join", { code: cd.value, name: nm.value }) }, L().join);
  app.replaceChildren(
    langButton(),
    h("h1", {}, "🌕 ", L().title),
    h("p", { class: "muted" }, L().tagline),
    h("div", { class: "card" },
      h("label", { class: "small muted" }, L().yourName), nm,
      h("div", { class: "err" }, S.err),
      hashCode ? null : create,
      h("p", { class: "center muted small" }, hashCode ? L().code : L().or),
      h("div", { class: "row" }, h("div", { class: "grow" }, cd), join),
      hashCode ? h("p", { class: "center" }, h("button", { class: "link", onclick: () => { location.hash = ""; render(); } }, L().create)) : null),
    h("details", { class: "card" }, h("summary", {}, L().how), ...L().howText.map(t => h("p", {}, t)),
      ...ROLE_ORDER.map(r => h("p", {}, EMOJI[r], " ", h("b", {}, roleName(r)), ": ", L().roles[r][2]))));
  if (!nm.value) nm.focus();
}

function langButton() {
  return h("button", { class: "mini lang", onclick: () => { S.lang = S.lang === "en" ? "vi" : "en"; localStorage.setItem("ww.lang", S.lang); render(); } },
    S.lang === "en" ? "Tiếng Việt" : "English");
}

// ------------------------------------------------------------------ game

function phaseLabel(v) {
  const l = L();
  return { lobby: l.lobby, night: l.night(v.day), day: l.day(v.day), vote: l.vote(v.day), hunter: l.hunterPh, end: l.end }[v.phase];
}

function render() {
  if (!S.sess) return renderHome();
  const v = S.v;
  if (!v) { app.replaceChildren(h("p", { class: "center muted" }, "…")); return; }
  const theme = v.phase === "night" ? "night" : (v.phase === "lobby" ? "night" : (v.phase === "hunter" ? document.body.className : "day"));
  document.body.className = theme;
  const key = [v.game, v.day, v.phase, v.stage, v.hunter || ""].join("|");
  if (key !== S.selKey) { S.selKey = key; S.sel = {}; }
  if (S.roleKey !== String(v.game)) { S.roleKey = String(v.game); S.roleShown = false; }

  const kids = [langButton(),
    h("div", { class: "top" }, h("span", { class: "phase" }, phaseLabel(v)), h("span", { class: "timer", id: "timer" }, ""),
      h("span", { class: "small muted" }, v.code)),
    S.lost ? h("p", { class: "err" }, L().errs.lost) : null,
    S.err ? h("p", { class: "err" }, S.err) : null];

  if (v.phase === "lobby") kids.push(...lobby(v));
  else if (v.phase === "end") kids.push(...ended(v));
  else kids.push(...playing(v));
  app.replaceChildren(...kids.flat().filter(Boolean));   // null would be printed as the text "null"
  tickTimer();
}

function me(v) { return v.players.find(p => p.id === v.me); }

function lobby(v) {
  const l = L(), n = v.players.length, s = v.settings;
  const shareUrl = location.origin + "/#" + v.code;
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: l.title, url: shareUrl }); return; } catch (e) { /* fall through */ } }
    try { await navigator.clipboard.writeText(shareUrl); S.err = ""; alert(l.copied); } catch (e) { prompt(l.share, shareUrl); }
  };
  const list = h("ul", { class: "players" }, v.players.map(p => h("li", {},
    h("span", { class: "dot" + (p.online ? " on" : "") }), h("span", { class: "nm grow" }, p.name),
    p.host ? h("span", { class: "badge" }, l.host) : null,
    p.bot ? h("span", { class: "badge" }, "🤖 bot") : null,
    v.host && p.id !== v.me && !p.bot ? h("button", { class: "mini", onclick: () => act("makehost", { target: p.id }) }, l.makeHost) : null,
    v.host && p.id !== v.me ? h("button", { class: "mini danger", onclick: () => act("kick", { target: p.id }) }, l.kick) : null)));

  const roles = s.roles, special = Object.values(roles).reduce((a, b) => a + b, 0), vill = n - special;
  const w = roles.werewolf || 0, valid = n >= v.min_players && w >= 1 && special <= n && w < n - w;
  const setRole = (r, d) => {
    const nr = Object.assign({}, roles);
    nr[r] = Math.max(0, Math.min(r === "werewolf" ? 10 : 1, (nr[r] || 0) + d));
    act("settings", { settings: { roles: nr } });
  };
  const counter = r => h("div", { class: "counter" }, h("span", {}, EMOJI[r]), h("span", { class: "grow" }, roleName(r)),
    r === "villager" ? h("span", { class: "muted small" }, l.villagersAuto) : null,
    v.host && r !== "villager" ? h("button", { class: "mini", onclick: () => setRole(r, -1), disabled: !(roles[r] > 0) }, "−") : null,
    h("span", { class: "n" }, r === "villager" ? Math.max(0, vill) : (roles[r] || 0)),
    v.host && r !== "villager" ? h("button", { class: "mini", onclick: () => setRole(r, +1) }, "+") : null);

  const tog = (k, label) => h("div", { class: "toggle" }, h("span", {}, label),
    v.host ? h("button", { class: "mini switch" + (s[k] ? " on" : ""), onclick: () => act("settings", { settings: { [k]: !s[k] } }) }, s[k] ? "✓" : "✗")
      : h("span", { class: "badge" }, s[k] ? "✓" : "✗"));
  const secs = x => x ? (x % 60 ? `${Math.floor(x / 60)}:${String(x % 60).padStart(2, "0")}` : `${x / 60} min`) : l.noLimit;
  const timer = (k, label, step) => h("div", { class: "toggle" }, h("span", {}, label),
    h("span", { class: "row" },
      v.host ? h("button", { class: "mini", onclick: () => act("settings", { settings: { [k]: Math.max(0, s[k] - step) } }), disabled: !s[k] }, "−") : null,
      h("span", { class: "small" }, secs(s[k])),
      v.host ? h("button", { class: "mini", onclick: () => act("settings", { settings: { [k]: s[k] + step } }) }, "+") : null));

  return [
    h("div", { class: "card center" }, h("div", { class: "muted small" }, l.code), h("div", { class: "big-code" }, v.code),
      h("button", { class: "primary", onclick: share }, "🔗 ", l.share)),
    h("div", { class: "card" }, h("h2", {}, `${l.players} (${n})`), list,
      v.host && n < v.max_players ? h("p", {}, h("button", { class: "mini", onclick: () => act("addbot") }, "🤖 ", l.addBot),
        h("span", { class: "small muted" }, " ", l.botHelp)) : null),
    h("div", { class: "card" },
      h("div", { class: "row between" }, h("h2", {}, l.setup),
        v.host ? h("button", { class: "mini switch" + (s.auto ? " on" : ""), onclick: () => act("settings", { settings: { auto: true } }) }, l.auto)
          : h("span", { class: "badge" }, s.auto ? l.auto : l.custom)),
      ROLE_ORDER.map(counter),
      valid || n < v.min_players ? null : h("p", { class: "err small" }, l.badRoles)),
    h("details", { class: "card" }, h("summary", {}, l.settings),
      tog("reveal", l.reveal), tog("dead_see", l.deadSee), tog("doctor_self", l.doctorSelf),
      timer("discuss", l.discuss, 60), timer("night", l.nightT, 30), timer("vote", l.voteT, 30)),
    v.host ? narratorToggle() : null,
    v.host ? h("button", { class: "primary wide", disabled: !valid, onclick: () => act("start") }, n < v.min_players ? l.needPlayers(v.min_players) : l.start)
      : h("p", { class: "center muted" }, l.waitHost),
    h("p", { class: "center" }, h("button", { class: "link", onclick: async () => { if (await act("leave")) leaveLocal(); } }, l.leave)),
  ];
}

function narratorToggle() {
  const l = L();
  return h("div", { class: "card" }, h("div", { class: "toggle" }, h("span", {}, "🔊 ", l.narrator),
    h("button", { class: "mini switch" + (S.narrate ? " on" : ""), onclick: () => {
      S.narrate = !S.narrate; localStorage.setItem("ww.narrate", S.narrate ? "1" : "0");
      if (S.narrate) speak(L().say.test);
      render();
    } }, S.narrate ? "✓" : "✗")),
    S.narrate && !voiceFor(S.lang) ? h("p", { class: "small err" }, "speechSynthesis" in window ? l.noVoice : l.noSpeech) : null);
}

function roleCard(v) {
  const m = me(v), l = L();
  if (!S.roleShown) return h("div", { class: "card role-card", onclick: () => { S.roleShown = true; render(); } },
    h("div", { class: "emoji" }, "🂠"), h("div", { class: "muted" }, l.tapRole));
  const pack = m.role === "werewolf" ? v.players.filter(p => p.role === "werewolf" && p.id !== v.me).map(p => p.name) : [];
  return h("div", { class: "card role-card", onclick: () => { S.roleShown = false; render(); } },
    h("div", { class: "muted small" }, l.yourRole),
    h("div", { class: "emoji" }, EMOJI[m.role]), h("div", { class: "rname" }, roleName(m.role)),
    h("p", { class: "small" }, l.roles[m.role][2]),
    pack.length ? h("p", { class: "small" }, "🐺 ", l.pack, ": ", pack.join(", ")) : null,
    h("div", { class: "muted small" }, l.hide));
}

function notes(v) {
  const l = L();
  if (!v.notes.length) return null;
  return h("div", { class: "card notice" }, v.notes.map(n => h("p", {},
    n.t === "seer" ? l.seerNote(n.day, name(n.p), n.wolf) : n.t === "lover" ? l.lover(name(n.p)) : l.cupidNote(name(n.p), name(n.q)))));
}

function options(v, opts, multi, max) {
  return h("div", { class: "grid" }, opts.map(id => {
    const sel = multi ? (S.sel.list || []).includes(id) : S.sel.target === id;
    const tags = v.pack ? Object.entries(v.pack).filter(([, t]) => t === id).map(([w]) => "🐺" + name(w)) : [];
    return h("button", { class: "pick" + (sel ? " sel" : ""), onclick: () => {
      if (multi) {
        let ls = (S.sel.list || []).filter(x => x !== id);
        if (!sel) { ls.push(id); if (ls.length > max) ls = ls.slice(-max); }
        S.sel.list = ls;
      } else S.sel.target = sel ? undefined : id;
      render();
    } }, name(id), tags.length ? h("span", { class: "tag" }, tags.join(" ")) : null);
  }));
}

function progress(v) {
  if (!v.progress) return null;
  const [a, b] = v.progress;
  const fill = h("div", {});
  fill.style.width = `${b ? 100 * a / b : 0}%`;          // CSSOM, not a style attribute: the CSP forbids inline styles
  return h("div", {}, h("div", { class: "small muted" }, L().waiting(a, b)), h("div", { class: "bar" }, fill));
}

function taskCard(v) {
  const t = v.task, l = L();
  if (!t) return null;
  const done = !!v.mine;
  if (t.type === "dead") {
    return h("div", { class: "card" }, h("p", {}, "💀 ", l.dead), v.settings.dead_see ? h("p", { class: "small muted" }, l.deadSee) : null, progress(v));
  }
  if (t.type === "sleep") {
    const [title, help] = l.task.sleep;
    if (done) return h("div", { class: "card" }, h("h2", {}, "😴 ", title), h("p", {}, l.submitted, " ", l.waitFor), progress(v));
    const stars = h("div", { class: "stars" }, Array.from({ length: t.n }, (_, i) => h("button", {
      class: "star" + (i === t.glow ? " glow" : "") + (S.sel.star === i ? " sel" : ""),
      onclick: () => { S.sel.star = S.sel.star === i ? undefined : i; render(); } }, i === t.glow ? "★" : "☆")));
    return h("div", { class: "card" }, h("h2", {}, "😴 ", title), h("p", { class: "small muted" }, help), stars,
      h("p", {}, h("button", { class: "primary wide", disabled: S.sel.star === undefined, onclick: () => act("submit") }, l.confirm)),
      progress(v));
  }
  if (t.type === "wait") return h("div", { class: "card" }, h("p", {}, l.hunterWait));
  if (t.type === "ready") {
    return h("div", { class: "card" }, h("p", {}, l.discussion),
      h("button", { class: "wide" + (done ? "" : " primary"), onclick: () => act("submit", { ready: !done }) }, done ? l.notReady : l.ready),
      progress(v));
  }
  if (t.type === "ack") {
    return h("div", { class: "card" }, h("h2", {}, "🧪 ", l.witchTitle),
      h("p", {}, t.victim ? l.witchVictim(name(t.victim)) : l.witchNoVictim), h("p", {}, l.witchNone),
      done ? h("p", {}, l.submitted, " ", l.waitFor) : h("button", { class: "primary wide", onclick: () => act("submit") }, l.ok), progress(v));
  }
  if (t.type === "witch") {
    if (done && !S.sel.edit) {
      return h("div", { class: "card" }, h("h2", {}, "🧪 ", l.witchTitle), h("p", {}, l.submitted, " ", l.waitFor),
        h("button", { class: "mini", onclick: () => { S.sel.edit = true; S.sel.heal = v.mine.heal; S.sel.target = v.mine.poison || undefined; render(); } }, l.change), progress(v));
    }
    return h("div", { class: "card" }, h("h2", {}, "🧪 ", l.witchTitle),
      h("p", {}, t.victim ? l.witchVictim(name(t.victim)) : l.witchNoVictim),
      t.can_heal ? h("div", { class: "toggle" }, h("span", {}, l.heal),
        h("button", { class: "mini switch" + (S.sel.heal ? " on" : ""), onclick: () => { S.sel.heal = !S.sel.heal; render(); } }, S.sel.heal ? "✓" : "✗")) : null,
      t.can_poison ? [h("p", {}, l.poison), options(v, t.options)] : null,
      h("p", {}, h("button", { class: "primary wide", onclick: async () => {
        if (await act("submit", { heal: !!S.sel.heal, poison: S.sel.target || null })) { S.sel.edit = false; }
      } }, l.confirm)), progress(v));
  }
  const [title, help] = l.task[t.kind] || ["", ""];
  const icon = { wolf: "🐺", seer: "🔮", doctor: "🩺", cupid: "💘", hunter: "🏹", vote: "🗳️" }[t.kind];
  if (done && !S.sel.edit) {
    const mineTxt = v.mine.targets ? v.mine.targets.map(name).join(" + ") : (v.mine.target ? name(v.mine.target) : (t.kind === "hunter" ? l.skipShot : l.noOne));
    const res = t.kind === "seer" ? v.notes.filter(n => n.t === "seer" && n.day === v.day).slice(-1)[0] : null;
    return h("div", { class: "card" }, h("h2", {}, icon, " ", title), h("p", {}, l.submitted, " → ", h("b", {}, mineTxt)),
      res ? h("p", { class: "result" }, l.seerNote(res.day, name(res.p), res.wolf)) : null,
      v.pack ? h("p", { class: "small" }, Object.entries(v.pack).map(([w, x]) => `🐺 ${name(w)} → ${x ? name(x) : "…"}`).join(" · ")) : null,
      t.final ? null : h("button", { class: "mini", onclick: () => { S.sel.edit = true; render(); } }, l.change),
      h("p", { class: "small muted" }, l.waitFor), progress(v));
  }
  const multi = t.type === "pick2";
  const ready = multi ? (S.sel.list || []).length === 2 : S.sel.target !== undefined;
  const send = async extra => { if (await act("submit", extra)) { S.sel.edit = false; } };
  return h("div", { class: "card" }, h("h2", {}, icon, " ", title), h("p", { class: "small muted" }, help),
    options(v, t.options, multi, 2),
    h("p", { class: "row" },
      h("button", { class: "primary grow", disabled: !ready, onclick: () => send(multi ? { targets: S.sel.list } : { target: S.sel.target }) }, l.confirm),
      t.none ? h("button", { onclick: () => send({ target: null }) }, l.noOne) : null,
      t.skip ? h("button", { onclick: () => send({ target: null }) }, l.skipShot) : null),
    progress(v));
}

function playerList(v) {
  const l = L();
  return h("div", { class: "card" }, h("h2", {}, l.players),
    h("ul", { class: "players" }, v.players.map(p => h("li", { class: p.alive ? "" : "dead" },
      h("span", { class: "dot" + (p.online ? " on" : "") }),
      h("span", { class: "nm grow" }, p.alive ? "" : "💀 ", p.bot ? "🤖 " : "", p.name, p.id === v.me ? " ★" : ""),
      p.lover && (S.roleShown || !p.alive) ? h("span", {}, "💘") : null,
      // living players' roles (your own, your pack's) only while your role card is turned over: phones get glanced at
      p.role && (S.roleShown || !p.alive) ? h("span", { class: "badge" }, EMOJI[p.role], " ", roleName(p.role)) : null))));
}

function evLines(v, log) {
  const l = L(), e = l.ev, out = [];
  for (const x of log || v.log) {
    if (x.t === "night") out.push({ hd: true, s: e.night(x.day) });
    else if (x.t === "day") out.push({ hd: true, s: e.dayH(x.day) });
    else if (x.t === "dawn") { if (!x.n) out.push({ s: e.quiet }); }
    else if (x.t === "death") {
      const f = { night: e.dNight, vote: e.dVote, hunter: e.dHunter, heartbreak: e.dHeart }[x.cause];
      out.push({ s: f(name(x.p)) + (x.role ? e.was(roleName(x.role)) : "") });
    }
    else if (x.t === "shot") out.push({ s: e.shot(name(x.by), name(x.p)) });
    else if (x.t === "noshot") out.push({ s: e.noshot(name(x.by)) });
    else if (x.t === "vote") {
      out.push({ s: e.votes + Object.entries(x.votes).map(([a, b]) => `${name(a)} → ${b ? name(b) : e.none}`).join(", ") });
      if (!x.out) out.push({ s: e.noOut });
    }
    else if (x.t === "end") out.push({ hd: true, s: l.win[x.w] });
  }
  return out;
}

function logCard(v, open) {
  const lines = evLines(v);
  if (!lines.length) return null;
  return h("details", { class: "card", open: open },
    h("summary", {}, L().log),
    h("ul", { class: "log" }, lines.map(x => h("li", { class: x.hd ? "hd" : "" }, x.s))));
}

function latestNews(v) {
  // what happened since the last phase header: shown on top during the day / vote / hunter phases
  if (!["day", "vote", "hunter"].includes(v.phase)) return null;
  // everything since the last night fell: the night's deaths, then the vote and any hunter shot
  let i = v.log.length - 1;
  while (i >= 0 && v.log[i].t !== "night") i--;
  const news = evLines(v, v.log.slice(i + 1)).filter(x => !x.hd);
  if (!news.length) return null;
  return h("div", { class: "card notice" }, news.map(x => h("p", {}, x.s)));
}

function hostTools(v) {
  const l = L();
  if (!v.host) return null;
  return h("details", { class: "card" }, h("summary", {}, "⚙️ ", l.hostTools),
    h("p", { class: "small muted" }, l.skipHelp),
    h("p", { class: "row" },
      h("button", { onclick: () => act("skip") }, l.skip),
      h("button", { class: "danger", onclick: () => { if (confirm(l.abort + "?")) act("abort"); } }, l.abort)),
    narratorToggle());
}

function playing(v) {
  return [latestNews(v), roleCard(v), notes(v), taskCard(v), playerList(v), logCard(v, false), hostTools(v)];
}

function ended(v) {
  const l = L();
  return [
    h("div", { class: "card win" }, l.win[v.winner] || ""),
    h("div", { class: "card" }, h("h2", {}, l.roleList),
      h("ul", { class: "players" }, v.players.map(p => h("li", { class: p.alive ? "" : "dead" },
        h("span", { class: "nm grow" }, p.alive ? "" : "💀 ", p.name),
        p.lover ? h("span", {}, "💘") : null,
        p.role ? h("span", { class: "badge" }, EMOJI[p.role], " ", roleName(p.role)) : null)))),
    logCard(v, true),
    v.host ? h("button", { class: "primary wide", onclick: () => act("again") }, l.again) : h("p", { class: "center muted" }, l.waitHost),
  ];
}

// ------------------------------------------------------------------ timer + narrator

function tickTimer() {
  const el = document.getElementById("timer");
  if (!el || !S.v) return;
  if (!S.v.deadline) { el.textContent = ""; return; }
  const left = Math.max(0, Math.round((S.v.deadline - (Date.now() + S.skew)) / 1000));
  el.textContent = `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  el.className = "timer" + (left <= 10 ? " low" : "");
}
setInterval(tickTimer, 500);

// The voice comes from the phone itself (no audio from the server). Pick one that really speaks the language:
// with only lang set, some browsers read Vietnamese with an English voice.
function voiceFor(lang) {
  if (!("speechSynthesis" in window)) return null;
  const vs = speechSynthesis.getVoices().filter(x => x.lang.toLowerCase().replace("_", "-").startsWith(lang));
  return vs.find(x => x.localService) || vs[0] || null;
}
if ("speechSynthesis" in window) speechSynthesis.addEventListener("voiceschanged", () => { if (S.v && S.v.host) render(); });

function speak(text) {
  if (!("speechSynthesis" in window) || !text) return;
  const u = new SpeechSynthesisUtterance(text);
  const lang = S.lang === "vi" ? "vi" : "en";
  u.lang = lang === "vi" ? "vi-VN" : "en-US";
  const voice = voiceFor(lang);
  if (voice) u.voice = voice;
  u.rate = 0.95;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

function narrate() {
  const v = S.v;
  const key = [v.game, v.phase, v.day].join("|");
  if (S.spoken === null) { S.spoken = key; S.logSeen = v.log.length; return; }   // don't replay on (re)connect
  if (v.log.length < S.logSeen) S.logSeen = 0;
  if (!S.narrate || !v.host) { S.spoken = key; S.logSeen = v.log.length; return; }
  const l = L(), parts = [];
  if (key !== S.spoken || v.log.length !== S.logSeen) {
    const all = evLines(v), old = evLines(v, v.log.slice(0, S.logSeen));
    for (const x of all.slice(old.length)) if (!x.hd && !x.s.startsWith(l.ev.votes)) parts.push(x.s);
    if (key !== S.spoken) parts.push({ night: l.say.night, day: l.say.day, vote: l.say.vote, hunter: l.say.hunter, end: "" }[v.phase] || "");
  }
  S.spoken = key; S.logSeen = v.log.length;
  if (parts.length) speak(parts.filter(Boolean).join(" "));
}

if (S.sess) connect();
render();
