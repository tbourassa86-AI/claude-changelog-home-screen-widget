// Claude Changelog: the newest entries of claude.com/changelog, with a product filter.
// A daily scheduled task writes data.json; the iPhone puts it in storage "data" and runs load().
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const ground = { light: "#FFFFFF", dark: "#1B1512" }, ink = { light: "#2B1A12", dark: "#F6ECE6" }, gray = { light: "#2B1A12B3", dark: "#F6ECE6B3" };
const accent = { light: "#BE4F27", dark: "#E8825C" }, well = { light: "#F8E6DB", dark: "#36271F" };
const peach = { light: "#FFE1D0", dark: "#4A2A1D" }, onPeach = { light: "#9E3B17", dark: "#F4AE90" }, grayOnPeach = { light: "#2B1A12C7", dark: "#F6ECE6C7" };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
const LEFT = { textAlign: "leading", maxWidth: "infinity", frameAlign: "leading" };
const SAFE = /^https:\/\/claude\.com\/changelog\/[\w-]+$/, STALE = 49 * 3600000;
const clip = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
const short = p => (p === "Claude" ? p : p.replace(/^Claude /, ""));
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const sayDate = (iso, locale) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ""); return m ? formatOf(locale, { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))) : ""; };
// the lines that n characters need in w pt at size s (a semibold letter is about 0.56 of its size wide, a broken line loses a tenth), and the lines in h pt
const need = (n, w, s) => Math.ceil(n * s * 0.56 / (w * 0.86)), room = (h, s) => Math.floor((h + 3) / (s * 1.2 + 3));
const fit = (n, w, h, sizes) => sizes.find(s => need(n, w, s) <= room(h, s)) || 0;

const view = ctx => {
  const s = ctx.state, items = s.items || [], prods = s.products || [], seen = new Set(s.seen || []);
  const f = prods.includes(s.filter) ? s.filter : "All", list = f === "All" ? items : items.filter(i => i.products.includes(f));
  const at = Date.parse(s.at), old = !(at > 0) || at + STALE <= ctx.now, fresh = list.filter(i => !seen.has(i.url));
  return { items, prods, f, list, seen, at, old, fresh, cur: list.length ? list[(s.idx || 0) % list.length] : null, allNew: items.filter(i => !seen.has(i.url)).length };
};
const newText = v => (v.fresh.length ? v.fresh.length + " new" : "Caught up");
const age = (v, size = 13) => Text({ date: v.at, style: "relative" }, { font: size, color: grayOnPeach, lineLimit: 1 });
const label = (size, o = {}) => t("Claude Changelog", size, "semibold", { color: onPeach, ...o });
const nothing = v => (v.items.length ? "Nothing new for " + short(v.f) : "First entries arrive soon");

// the filter: chips (the chosen one is filled, has a border and a dot), a check button to mark all as read, a next button in the small families
const chip = (name, v) => { const on = name === v.f;
  return Button({ action: "setFilter", args: { name } }, ZStack({ align: "topTrailing", height: 32, background: on ? accent : well, cornerRadius: 10, border: on ? { color: ink, width: 2 } : undefined },
    t(short(name), 13, "semibold", { color: on ? ground : ink, padding: { horizontal: 9, vertical: 7 } }), Circle({ fill: ground, width: 6, height: 6, hidden: !on, label: "Selected", offset: { x: -4, y: 4 } }))); };
const markRead = v => Button({ action: "markRead", hidden: v.allNew === 0 }, Icon("checks", { label: "Mark all as read", font: 17, weight: "semibold", color: accent, width: 32, height: 32, background: well, cornerRadius: 10 }));
const nextBtn = v => Button({ action: "next" }, Icon("arrow-right", { label: "Next story", font: 17, weight: "semibold", color: ink, width: 32, height: 32, background: ground, cornerRadius: 10 }));
// medium: the mark-as-read button also carries the count (or the age of old data)
const countBtn = v => Button({ action: "markRead", hidden: v.allNew === 0 }, HStack({ spacing: 6, clip: "capsule", height: 32, padding: { horizontal: 8 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 } },
  Icon("checks", { label: "Mark all as read", font: 17, weight: "semibold", color: ink }), v.old && v.at > 0 ? age(v) : t(newText(v), 13, "semibold", { padding: { trailing: 2 } })));
const chipRow = (v, n, count) => { const names = v.prods.slice(0, n); if (v.f !== "All" && !names.includes(v.f)) names[names.length - 1] = v.f;
  return HStack({ spacing: 4, height: 32, maxWidth: "infinity" }, chip("All", v), names.map(p => chip(p, v)), Spacer({ minLength: 0 }), count ? countBtn(v) : markRead(v)); };

// small: the peach card holds 1 story; the arrow moves to the next one (and counts the one you pass as read)
const small = (ctx, v) => { const i = v.cur, text = i ? i.brief || i.title : nothing(v), size = i ? fit(text.length, 122, 53, [15, 13]) || 13 : 15;
  return VStack({ align: "leading", spacing: 4, padding: { horizontal: 4, vertical: 4 }, background: peach, cornerRadius: 16, ...FULL }, label(13, { padding: { bottom: 2 }, ...LEFT }),
    i ? Link(i.url, t(text, size, "semibold", { lineLimit: need(text.length, 122, size), lineGap: 0, minHeight: 32, ...LEFT })) : t(text, 15, "bold", { lineLimit: 3, ...LEFT }), Spacer({ minLength: 0 }),
    HStack({ spacing: 8, height: 36 }, VStack({ align: "leading", spacing: 4, maxWidth: "infinity", frameAlign: "leading" }, v.old && v.at > 0 ? age(v) : t(newText(v), 13, "bold", { color: onPeach, ...LEFT }),
      i ? t(short(i.products[i.products.length - 1] || "Claude"), 13, "regular", { color: grayOnPeach, ...LEFT }) : null), nextBtn(v))); };
// medium: the peach card is a List of stories, 2 on a page; its Header holds the title. New ones are bold, with the date in ink.
const pageRow = (ctx, v, i) => { const isNew = !v.seen.has(i.url), text = i.brief || i.title;
  return Link(i.url, HStack({ spacing: 6, height: 32, maxWidth: "infinity" }, t(text, 13, isNew ? "bold" : "regular", { lineLimit: need(text.length, 232, 13), ...LEFT }),
    t(sayDate(i.date, ctx.locale), 13, isNew ? "bold" : "regular", { color: isNew ? onPeach : grayOnPeach, width: 48, textAlign: "trailing" }))); };

// the tall families: the peach card with the top story, the chips, then a List of the others
const card = (ctx, v, o) => { const i = v.list[0], sizes = o.sizes, w = o.w - 24;
  let text = i ? i.title : nothing(v), size = fit(text.length, w, o.titleH, sizes);
  if (!size) { text = i.brief || i.title; size = fit(text.length, w, o.titleH, sizes) || sizes[sizes.length - 1]; }   // a title that no size holds goes in its short form
  return VStack({ align: "leading", spacing: o.gap, padding: { horizontal: 12, vertical: o.pad }, height: o.h, maxWidth: "infinity", background: peach, cornerRadius: 16 },
    HStack({ spacing: 8 }, label(15), Spacer({ minLength: 0 }), i && !v.old ? t(sayDate(i.date, ctx.locale), 15, "regular", { color: grayOnPeach }) : v.at > 0 ? age(v, 15) : null),
    i ? Link(i.url, t(text, size, "bold", { lineLimit: need(text.length, w, size), minHeight: 32, ...LEFT })) : t(text, size, "bold", { lineLimit: 2, ...LEFT }),
    o.note && i && need(i.note.length, w, 15) <= o.note ? t(i.note, 15, "regular", { color: grayOnPeach, lineLimit: need(i.note.length, w, 15), ...LEFT }) : null, Spacer({ minLength: 0 }),
    o.meta && i ? t((v.seen.has(i.url) ? "" : "New · ") + (v.f !== "All" ? v.f : i.products[0] || "Claude") + " · " + sayDate(i.date, ctx.locale), 15, "regular", { color: grayOnPeach, ...LEFT }) : null); };
const row = (ctx, v, i, h, sub) => { const isNew = !v.seen.has(i.url);
  return Link(i.url, HStack({ spacing: 8, height: h, maxWidth: "infinity" },
    VStack({ align: "leading", spacing: 6, maxWidth: "infinity" }, t(i.brief || i.title, 13, isNew ? "semibold" : "regular", { lineLimit: need((i.brief || i.title).length, 238, 13), ...LEFT }), sub ? t(i.products[0] || "Claude", 13, "regular", { color: gray, ...LEFT }) : null),
    t(sayDate(i.date, ctx.locale), 13, isNew ? "semibold" : "regular", { color: isNew ? ink : gray, width: 44, textAlign: "trailing", frameAlign: "topTrailing" }))); };
const rows = (ctx, v, h, min, sub) => { const rest = v.list.slice(1), n = Math.max(1, Math.floor((h - 32) / min)), pitch = (h - 32) / n;
  return List({ id: "entries", spacing: 0 }, Header({ height: 32 }, t(v.f === "All" ? newText(v) : short(v.f) + " · " + newText(v), 17, "semibold", { minScale: 0.8, ...LEFT })), rest.map(i => row(ctx, v, i, pitch, sub))); };

widget = {
  layout: 2,
  initialState: { items: [], products: [], at: "", filter: "All", seen: null, idx: 0 },
  refreshMinutes: 60,
  async load(ctx) {
    const d = storage.get("data", null);
    if (!d || !Array.isArray(d.items)) return;
    const names = a => (Array.isArray(a) ? a.filter(p => typeof p === "string" && p).slice(0, 6).map(p => clip(p, 30)) : []);
    ctx.state.items = d.items.filter(i => i && typeof i.title === "string" && SAFE.test(i.url || "")).slice(0, 12)
      .map(i => ({ title: clip(i.title, 120), brief: clip(i.brief, 40), note: clip(i.note, 200), date: clip(i.date, 10), url: i.url, products: names(i.products) }));
    ctx.state.products = names(d.products);
    if (ctx.state.at !== clip(d.at, 24)) ctx.state.idx = 0;
    ctx.state.at = clip(d.at, 24);
  },
  timeline(ctx) { const at = Date.parse(ctx.state.at) + STALE; return at > ctx.now ? [{ at, state: {} }] : []; },
  leftOut: { small: ["setFilter", "markRead"], medium: ["next"], large: ["next"], extraLarge: ["next"] },
  actions: {
    setFilter(ctx, a) { ctx.state.filter = clip(a?.name, 30) || "All"; ctx.state.idx = 0; },
    next(ctx) { const v = view(ctx), seen = ctx.state.seen || [];   // the story that you move past counts as read
      if (v.cur && !seen.includes(v.cur.url)) ctx.state.seen = [v.cur.url, ...seen].slice(0, 40);
      const at = (ctx.state.idx || 0) + 1;   // after the last story it goes on to the next product
      if (at < v.list.length) { ctx.state.idx = at; return; }
      const names = ["All", ...ctx.state.products]; ctx.state.filter = names[(Math.max(0, names.indexOf(v.f)) + 1) % names.length]; ctx.state.idx = 0; },
    markRead(ctx) { const urls = ctx.state.items.map(i => i.url); ctx.state.seen = [...urls, ...(ctx.state.seen || []).filter(u => !urls.includes(u))].slice(0, 40); },
  },
  render(ctx) {
    const v = view(ctx), f = ctx.family, W = ctx.width - 32, H = ctx.height - 32;
    const base = { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 0, ...FULL, spacing: 0, align: "leading" };
    if (f === "small") return VStack(base, small(ctx, v));
    if (f === "medium") return VStack({ ...base, spacing: 6 }, VStack({ align: "leading", padding: { horizontal: 12 }, height: 92, background: peach, cornerRadius: 16, maxWidth: "infinity" },
      v.list.length ? List({ id: "entries", spacing: 0 }, Header({ height: 28 }, label(13, LEFT)), v.list.map(i => pageRow(ctx, v, i))) : t(nothing(v), 15, "bold", { lineLimit: 3, ...LEFT })), chipRow(v, 2, true));
    const wide = f === "extraWide", xl = f === "extraLarge", cw = wide ? (W - 16) / 2 : W;
    const cardH = wide ? H - 40 : xl ? 170 : 80, listH = wide ? H : H - cardH - 32 - 16;
    const top = card(ctx, v, { h: cardH, w: cw, titleH: wide ? 150 : xl ? 80 : 39, sizes: wide ? [28, 20, 17, 15] : xl ? [20, 17, 15] : [15], note: wide ? 3 : xl ? 2 : 0, pad: wide || xl ? 12 : 8, gap: wide || xl ? 6 : 3, meta: wide || xl });
    const list = ZStack({ padding: { horizontal: 4 }, maxWidth: "infinity", height: listH, frameAlign: "top" }, rows(ctx, v, listH, wide ? 56 : xl ? 48 : 40, wide || xl));
    if (wide) return HStack({ ...base, spacing: 16, align: "top" }, VStack({ spacing: 8, width: cw }, top, chipRow(v, 3)), list);
    return VStack({ ...base, spacing: 8 }, top, chipRow(v, 3), list);
  },
  lockScreen: {
    circular: ctx => { const v = view(ctx); return VStack({ spacing: 0 }, Icon("sparkle", { font: 15, style: "fill" }), t(Math.min(v.allNew, 99), 20, "bold")); },
    rectangular: ctx => { const v = view(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, t("Claude Changelog", 15, "semibold"),
      t(v.allNew ? v.allNew + " new" : "Caught up", 15, "regular"), t(v.items[0] ? "Latest " + sayDate(v.items[0].date, ctx.locale) : "Waiting for updates", 15, "regular", { color: "secondary" })); },
    inline: ctx => { const v = view(ctx); return Text(v.allNew ? "Claude · " + v.allNew + " new" : "Claude · caught up", { lineLimit: 1 }); },
  },
  extraWide: ctx => widget.render(ctx),
};
