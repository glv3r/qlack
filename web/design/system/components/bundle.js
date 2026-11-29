/* @ds-bundle: {"format":4,"namespace":"Qlack","components":[{"name":"Button"},{"name":"Input"},{"name":"Pill"},{"name":"Tag"},{"name":"Sticker"},{"name":"Wordmark"},{"name":"Card"},{"name":"Avatar"},{"name":"AvatarTile"},{"name":"ModeCard"},{"name":"RacerRow"},{"name":"RoomCode"},{"name":"WordCounter"},{"name":"Standings"},{"name":"Passage"},{"name":"ProgressRail"},{"name":"StatusPanel"},{"name":"CountdownNumeral"},{"name":"CountdownSteps"},{"name":"ResultRow"},{"name":"WinnerCard"}]} */
(() => {
  var __create = Object.create;
  var __getProtoOf = Object.getPrototypeOf;
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  function __accessProp(key) {
    return this[key];
  }
  var __toESMCache_node;
  var __toESMCache_esm;
  var __toESM = (mod, isNodeMode, target) => {
    var canCache = mod != null && typeof mod === "object";
    if (canCache) {
      var cache = isNodeMode ? __toESMCache_node ??= new WeakMap : __toESMCache_esm ??= new WeakMap;
      var cached = cache.get(mod);
      if (cached)
        return cached;
    }
    target = mod != null ? __create(__getProtoOf(mod)) : {};
    const to = isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", { value: mod, enumerable: true }) : target;
    if (mod && typeof mod === "object" || typeof mod === "function") {
      for (let key of __getOwnPropNames(mod))
        if (!__hasOwnProp.call(to, key))
          __defProp(to, key, {
            get: __accessProp.bind(mod, key),
            enumerable: true
          });
    }
    if (canCache)
      cache.set(mod, to);
    return to;
  };
  var __commonJS = (cb, mod) => () => (mod || cb((mod = { exports: {} }).exports, mod), mod.exports);
  var __returnValue = (v) => v;
  function __exportSetter(name, newValue) {
    this[name] = __returnValue.bind(null, newValue);
  }
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, {
        get: all[name],
        enumerable: true,
        configurable: true,
        set: __exportSetter.bind(all, name)
      });
  };

  // wr:react
  var require_react = __commonJS(function(exports, module) {
    module.exports = window.React;
  });

  // src/index.js
  var exports_src = {};
  __export(exports_src, {
    AVATAR_KINDS: () => AVATAR_KINDS,
    Avatar: () => Avatar,
    AvatarTile: () => AvatarTile,
    Button: () => Button,
    Card: () => Card,
    CountdownNumeral: () => CountdownNumeral,
    CountdownSteps: () => CountdownSteps,
    Input: () => Input,
    ModeCard: () => ModeCard,
    Passage: () => Passage,
    Pill: () => Pill,
    ProgressRail: () => ProgressRail,
    RacerRow: () => RacerRow,
    ResultRow: () => ResultRow,
    RoomCode: () => RoomCode,
    Standings: () => Standings,
    StatusPanel: () => StatusPanel,
    Sticker: () => Sticker,
    Tag: () => Tag,
    WinnerCard: () => WinnerCard,
    WordCounter: () => WordCounter,
    Wordmark: () => Wordmark
  });

  // src/core/Button.jsx
  var import_react = __toESM(require_react());

  // wr:react/jsx-dev-runtime
  var R = window.React;
  var Fragment = R.Fragment;
  function jsx(t, p, k) {
    return R.createElement(t, k === undefined ? p : Object.assign({}, p, { key: k }));
  }
  var jsxDEV = jsx;

  // src/core/Button.jsx
  var SIZES = {
    sm: { h: 58, px: 20, fs: 19, r: 10, sh: 4 },
    md: { h: 68, px: 34, fs: 24, r: 10, sh: 5 },
    lg: { h: 80, px: 44, fs: 28, r: 12, sh: 6 },
    xl: { h: 92, px: 44, fs: 34, r: 14, sh: 7 }
  };
  var FILLS = { primary: "var(--q-ink)", secondary: "var(--q-card)", accent: "var(--q-sky)" };
  function Button({ variant = "primary", size = "lg", trailing, block = false, disabled = false, onClick, children, style }) {
    const [hover, setHover] = import_react.default.useState(false);
    const [down, setDown] = import_react.default.useState(false);
    const ev = { onMouseEnter: () => setHover(true), onMouseLeave: () => {
      setHover(false);
      setDown(false);
    }, onMouseDown: () => setDown(true), onMouseUp: () => setDown(false) };
    if (variant === "link") {
      return /* @__PURE__ */ jsxDEV("button", {
        type: "button",
        onClick,
        disabled,
        ...ev,
        style: Object.assign({ background: "none", border: 0, padding: 0, cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: 19, fontWeight: 600, color: hover ? "var(--q-ink-3)" : "var(--q-ink)", textDecoration: "underline", textUnderlineOffset: 4 }, style),
        children
      }, undefined, false, undefined, this);
    }
    const s = SIZES[size] || SIZES.lg;
    const live = !disabled;
    const o = !live ? 0 : down ? 0 : hover ? s.sh + 2 : s.sh;
    const lift = !live ? 0 : down ? s.sh : hover ? -2 : 0;
    const shadow = o === 0 ? "none" : variant === "primary" ? o + "px " + o + "px 0 var(--q-lime), " + o + "px " + o + "px 0 3px var(--q-ink)" : o + "px " + o + "px 0 var(--q-ink)";
    return /* @__PURE__ */ jsxDEV("button", {
      type: "button",
      onClick: live ? onClick : undefined,
      disabled,
      ...ev,
      style: Object.assign({
        height: s.h,
        padding: "0 " + s.px + "px",
        width: block ? "100%" : undefined,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
        boxSizing: "border-box",
        fontFamily: "var(--font-sans)",
        fontSize: s.fs,
        fontWeight: 700,
        letterSpacing: size === "xl" ? "-0.02em" : 0,
        background: FILLS[variant] || FILLS.primary,
        color: variant === "primary" ? "var(--q-paper)" : "var(--q-ink)",
        border: "3px solid var(--q-ink)",
        borderRadius: s.r,
        boxShadow: shadow,
        transform: "translate(" + lift + "px," + lift + "px)",
        transition: "transform var(--motion-press), box-shadow var(--motion-press)",
        cursor: live ? "pointer" : "not-allowed",
        opacity: live ? 1 : 0.45
      }, style),
      children: [
        children,
        trailing ? /* @__PURE__ */ jsxDEV("span", {
          children: trailing
        }, undefined, false, undefined, this) : null
      ]
    }, undefined, true, undefined, this);
  }
  // src/core/Input.jsx
  var import_react2 = __toESM(require_react());
  function Input({ label, value, defaultValue, placeholder, variant = "text", onChange, autoFocus, maxLength, style }) {
    const [focus, setFocus] = import_react2.default.useState(false);
    const code = variant === "code";
    return /* @__PURE__ */ jsxDEV("label", {
      style: Object.assign({ display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }, style),
      children: [
        label ? /* @__PURE__ */ jsxDEV("span", {
          style: { fontFamily: "var(--font-mono)", fontSize: 13, letterSpacing: "0.1em", textTransform: "uppercase" },
          children: label
        }, undefined, false, undefined, this) : null,
        /* @__PURE__ */ jsxDEV("span", {
          style: { height: 68, border: "3px solid var(--q-ink)", borderRadius: 10, padding: "0 20px", display: "flex", alignItems: "center", boxSizing: "border-box", background: "var(--q-card)", boxShadow: focus ? "var(--shadow-xs)" : "none", transition: "box-shadow var(--motion-press)" },
          children: /* @__PURE__ */ jsxDEV("input", {
            value,
            defaultValue,
            placeholder,
            autoFocus,
            maxLength,
            onChange: onChange ? (e) => onChange(code ? e.target.value.toUpperCase() : e.target.value) : undefined,
            onFocus: () => setFocus(true),
            onBlur: () => setFocus(false),
            style: {
              width: "100%",
              minWidth: 0,
              border: 0,
              outline: "none",
              background: "transparent",
              padding: 0,
              color: "var(--q-ink)",
              caretColor: "var(--q-ink)",
              fontFamily: code ? "var(--font-mono)" : "var(--font-sans)",
              fontSize: code ? 22 : 28,
              fontWeight: code ? 400 : 600,
              letterSpacing: code ? "0.22em" : 0,
              textTransform: code ? "uppercase" : "none"
            }
          }, undefined, false, undefined, this)
        }, undefined, false, undefined, this)
      ]
    }, undefined, true, undefined, this);
  }
  // src/core/Pill.jsx
  var import_react3 = __toESM(require_react());
  var TONES = { card: "var(--q-card)", paper: "var(--q-paper)", sunk: "var(--q-sunk)", ink: "var(--q-ink)", lime: "var(--q-lime)", pink: "var(--q-pink)", sky: "var(--q-sky)", lilac: "var(--q-lilac)", orange: "var(--q-orange)" };
  var tone = (t) => TONES[t] || t;
  function Pill({ size = "md", state = "default", tone: t = "card", onClick, children, style }) {
    const lg = size === "lg";
    const off = state === "disabled";
    const sel = state === "selected";
    return /* @__PURE__ */ jsxDEV("span", {
      onClick: off ? undefined : onClick,
      style: Object.assign({
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        whiteSpace: "nowrap",
        fontFamily: "var(--font-mono)",
        fontSize: lg ? 18 : 16,
        fontWeight: 500,
        padding: lg ? "10px 18px" : "8px 16px",
        borderRadius: 999,
        border: "2.5px solid " + (off ? "var(--q-line-off)" : "var(--q-ink)"),
        background: sel ? "var(--q-ink)" : off ? "transparent" : tone(t),
        color: sel ? "var(--q-paper)" : off ? "var(--q-ink-6)" : "var(--q-ink)",
        cursor: onClick && !off ? "pointer" : "default"
      }, style),
      children
    }, undefined, false, undefined, this);
  }
  // src/core/Tag.jsx
  var import_react4 = __toESM(require_react());
  var V = {
    outline: { fontSize: 14, border: "2px solid var(--q-ink)", borderRadius: 6, padding: "3px 8px" },
    solid: { fontSize: 13, fontWeight: 500, letterSpacing: "0.1em", textTransform: "uppercase", background: "var(--q-ink)", color: "var(--q-paper)", borderRadius: 6, padding: "6px 10px" },
    accent: { fontSize: 14, background: "var(--q-lime)", border: "2px solid var(--q-ink)", borderRadius: 6, padding: "3px 8px" },
    night: { fontSize: 11, fontWeight: 500, background: "var(--q-lime)", color: "var(--q-ink)", borderRadius: 5, padding: "2px 7px" },
    "night-outline": { fontSize: 13, color: "var(--q-lime)", border: "1.5px solid var(--q-lime)", borderRadius: 5, padding: "2px 7px" }
  };
  function Tag({ variant = "outline", children, style }) {
    return /* @__PURE__ */ jsxDEV("span", {
      style: Object.assign({ display: "inline-flex", alignItems: "center", fontFamily: "var(--font-mono)", lineHeight: 1.3, whiteSpace: "nowrap", color: "var(--q-ink)" }, V[variant] || V.outline, style),
      children
    }, undefined, false, undefined, this);
  }
  // src/core/Sticker.jsx
  var import_react5 = __toESM(require_react());
  var TONES2 = { card: "var(--q-card)", paper: "var(--q-paper)", sunk: "var(--q-sunk)", ink: "var(--q-ink)", lime: "var(--q-lime)", pink: "var(--q-pink)", sky: "var(--q-sky)", lilac: "var(--q-lilac)", orange: "var(--q-orange)" };
  var tone2 = (t) => TONES2[t] || t;
  function Sticker({ variant = "pill", color = "lime", rotate, children, style }) {
    const stamp = variant === "stamp";
    const r = rotate != null ? rotate : stamp ? -12 : 5;
    return /* @__PURE__ */ jsxDEV("span", {
      style: Object.assign(stamp ? {
        border: "5px solid var(--q-ink)",
        borderRadius: 12,
        padding: "6px 18px",
        background: tone2(color === "lime" ? "card" : color),
        fontSize: 46,
        fontWeight: 700,
        letterSpacing: "-0.02em",
        lineHeight: 1.1,
        textTransform: "uppercase",
        boxShadow: "6px 6px 0 var(--q-ink)"
      } : {
        border: "3px solid var(--q-ink)",
        borderRadius: 999,
        padding: "10px 22px",
        background: tone2(color),
        fontSize: 21,
        fontWeight: 700,
        boxShadow: "4px 4px 0 var(--q-ink)"
      }, { display: "inline-block", whiteSpace: "nowrap", fontFamily: "var(--font-sans)", color: "var(--q-ink)", transform: "rotate(" + r + "deg)" }, style),
      children
    }, undefined, false, undefined, this);
  }
  // src/core/Wordmark.jsx
  var import_react6 = __toESM(require_react());
  function Wordmark({ size = 30, tone = "light", style }) {
    const night = tone === "night";
    const s = night ? 22 : size;
    return /* @__PURE__ */ jsxDEV("span", {
      style: Object.assign({ display: "inline-flex", alignItems: "center", gap: night ? 8 : 10 }, style),
      children: [
        /* @__PURE__ */ jsxDEV("span", {
          style: { fontFamily: "var(--font-sans)", fontSize: s, fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1, color: night ? "var(--q-night-fg-5)" : "var(--q-ink)" },
          children: "Qlack"
        }, undefined, false, undefined, this),
        /* @__PURE__ */ jsxDEV("span", {
          style: night ? { width: 5, height: s, background: "var(--q-lime)", opacity: 0.5 } : { width: Math.round(s * 8 / 30), height: s, background: "var(--q-lime)", border: "2px solid var(--q-ink)", boxSizing: "border-box" }
        }, undefined, false, undefined, this)
      ]
    }, undefined, true, undefined, this);
  }
  // src/core/Card.jsx
  var import_react7 = __toESM(require_react());
  var TONES3 = { card: "var(--q-card)", paper: "var(--q-paper)", sunk: "var(--q-sunk)", ink: "var(--q-ink)", lime: "var(--q-lime)", pink: "var(--q-pink)", sky: "var(--q-sky)", lilac: "var(--q-lilac)", orange: "var(--q-orange)" };
  var tone3 = (t) => TONES3[t] || t;
  var ELEV = {
    flat: { border: "3px solid var(--q-ink)", borderRadius: 16, boxShadow: "none" },
    raised: { border: "3px solid var(--q-ink)", borderRadius: 16, boxShadow: "var(--shadow-card)" },
    selected: { border: "3px solid var(--q-ink)", borderRadius: 16, boxShadow: "var(--shadow-selected)", transform: "translate(-4px,-4px)" },
    hero: { border: "4px solid var(--q-ink)", borderRadius: 20, boxShadow: "var(--shadow-hero)" }
  };
  function Card({ tone: t = "card", elevation = "raised", padding = 40, tilt = 0, children, style }) {
    const e = ELEV[elevation] || ELEV.raised;
    const tf = [e.transform, tilt ? "rotate(" + tilt + "deg)" : null].filter(Boolean).join(" ");
    return /* @__PURE__ */ jsxDEV("div", {
      style: Object.assign({ position: "relative", background: tone3(t), padding, boxSizing: "border-box", color: "var(--q-ink)" }, e, { transform: tf || undefined }, style),
      children
    }, undefined, false, undefined, this);
  }
  // src/game/Avatar.jsx
  var import_react8 = __toESM(require_react());
  var INK = "#141310";
  var KEYS = {
    esc: { label: "esc", eyes: ["wide", "wide"], mouth: "flat", brows: "flat", chunky: true },
    enter: { label: "enter", eyes: ["smug", "smug"], mouth: "smirk" },
    bksp: { label: "bksp", eyes: ["line", "line"], mouth: "frown", bags: true },
    tab: { label: "tab", eyes: ["happy", "happy"], mouth: "smile" },
    shift: { label: "shift", eyes: ["side", "side"], mouth: "flat" },
    caps: { label: "CAPS", eyes: ["wide", "wide"], mouth: "open", brows: "up" },
    space: { label: "space", eyes: ["line", "line"], mouth: "o" },
    ctrl: { label: "ctrl", eyes: ["dot", "dot"], mouth: "grin", brows: "angry" },
    alt: { label: "alt", eyes: ["happy", "dot"], mouth: "smirk" },
    del: { label: "del", eyes: ["dot", "dot"], mouth: "frown", brows: "angry" },
    fn: { label: "fn", eyes: ["dot", "dot"], mouth: "grin" },
    q: { label: "?", eyes: ["dot", "wide"], mouth: "o" }
  };
  var FILL = { lime: "#C6F432", pink: "#FF8FB8", sky: "#6CC6FF", lilac: "#B9A2FF", orange: "#FFB25B", card: "#FFFDF8", off: "#CFCAC0", night: "#8C877C" };
  function build(k, fill, size) {
    const bw = "max(1.5px, 0.06em)";
    const parts = [];
    const add = (l, t, w, h, x) => parts.push(Object.assign({ position: "absolute", left: l + "em", top: t + "em", width: w + "em", height: h + "em", boxSizing: "border-box" }, x || {}));
    const eye = (type, cx, cy) => {
      if (type === "dot")
        add(cx - 0.05, cy - 0.05, 0.1, 0.1, { background: INK, borderRadius: "50%" });
      else if (type === "wide" || type === "side") {
        add(cx - 0.08, cy - 0.08, 0.16, 0.16, { background: "#FFFDF8", border: bw + " solid " + INK, borderRadius: "50%" });
        const o = type === "side" ? 0.035 : 0;
        add(cx - 0.032 + o, cy - 0.032, 0.064, 0.064, { background: INK, borderRadius: "50%" });
      } else if (type === "line")
        add(cx - 0.06, cy - 0.018, 0.12, 0.036, { background: INK, borderRadius: ".02em" });
      else if (type === "happy")
        add(cx - 0.065, cy - 0.035, 0.13, 0.09, { borderTop: ".038em solid " + INK, borderRadius: "50% 50% 0 0 / 100% 100% 0 0" });
      else if (type === "smug") {
        add(cx - 0.06, cy - 0.012, 0.12, 0.062, { background: INK, borderRadius: "0 0 .06em .06em" });
        add(cx - 0.075, cy - 0.03, 0.15, 0.034, { background: INK, borderRadius: ".02em" });
      }
    };
    const brow = (type, cx, cy, s) => {
      if (!type)
        return;
      const rot = type === "angry" ? 20 * -s : type === "up" ? 14 * s : 0;
      add(cx - 0.07, cy - (type === "up" ? 0.16 : 0.13), 0.14, 0.034, { background: INK, borderRadius: ".02em", transform: "rotate(" + rot + "deg)" });
    };
    const mouth = (type, my) => {
      const cx = 0.5;
      if (type === "smile")
        add(cx - 0.1, my - 0.07, 0.2, 0.1, { borderBottom: ".038em solid " + INK, borderRadius: "0 0 50% 50% / 0 0 100% 100%" });
      else if (type === "grin")
        add(cx - 0.12, my - 0.04, 0.24, 0.12, { background: INK, borderRadius: ".02em .02em .12em .12em" });
      else if (type === "frown")
        add(cx - 0.09, my - 0.01, 0.18, 0.08, { borderTop: ".038em solid " + INK, borderRadius: "50% 50% 0 0 / 100% 100% 0 0" });
      else if (type === "flat")
        add(cx - 0.08, my - 0.018, 0.16, 0.036, { background: INK, borderRadius: ".02em" });
      else if (type === "o")
        add(cx - 0.05, my - 0.05, 0.1, 0.1, { border: ".036em solid " + INK, borderRadius: "50%" });
      else if (type === "open")
        add(cx - 0.065, my - 0.06, 0.13, 0.14, { background: INK, borderRadius: "50%" });
      else if (type === "smirk")
        add(cx - 0.04, my - 0.07, 0.16, 0.09, { borderBottom: ".038em solid " + INK, borderRadius: "0 0 50% 50% / 0 0 100% 100%", transform: "rotate(-16deg)" });
    };
    add(0.04, 0.03, 0.92, 0.86, { background: fill, border: (k.chunky ? "max(2px, .095em)" : bw) + " solid " + INK, borderRadius: ".16em", boxShadow: "0 .07em 0 " + INK });
    add(0.15, 0.1, 0.7, 0.62, { background: "rgba(255,255,255,.3)", borderRadius: ".1em" });
    const dx = 0.14, cy = 0.47;
    brow(k.brows, 0.5 - dx, cy, -1);
    brow(k.brows, 0.5 + dx, cy, 1);
    eye(k.eyes[0], 0.5 - dx, cy);
    eye(k.eyes[1], 0.5 + dx, cy);
    if (k.bags)
      [0.5 - dx, 0.5 + dx].forEach((x) => add(x - 0.05, cy + 0.05, 0.1, 0.05, { borderBottom: ".026em solid " + INK, borderRadius: "0 0 50% 50% / 0 0 100% 100%", opacity: 0.55 }));
    mouth(k.mouth, 0.67);
    return parts;
  }
  var AVATAR_KINDS = Object.keys(KEYS);
  function Avatar({ kind = "enter", fill = "card", size = 54, style }) {
    const k = KEYS[kind] || KEYS.enter;
    const f = FILL[fill] || fill;
    const parts = build(k, f, size);
    return /* @__PURE__ */ jsxDEV("div", {
      "aria-label": k.label + " avatar",
      style: Object.assign({ position: "relative", width: size, height: size, fontSize: size, flex: "none" }, style),
      children: [
        parts.map((p, i) => /* @__PURE__ */ jsxDEV("div", {
          style: p
        }, i, false, undefined, this)),
        size >= 44 ? /* @__PURE__ */ jsxDEV("div", {
          style: { position: "absolute", left: "17%", top: "12%", fontFamily: "'DM Mono', monospace", fontSize: ".13em", fontWeight: 500, lineHeight: 1, color: INK, whiteSpace: "nowrap" },
          children: k.label
        }, undefined, false, undefined, this) : null
      ]
    }, undefined, true, undefined, this);
  }
  // src/game/AvatarTile.jsx
  var import_react9 = __toESM(require_react());
  var TONES4 = { card: "var(--q-card)", paper: "var(--q-paper)", sunk: "var(--q-sunk)", ink: "var(--q-ink)", lime: "var(--q-lime)", pink: "var(--q-pink)", sky: "var(--q-sky)", lilac: "var(--q-lilac)", orange: "var(--q-orange)" };
  var tone4 = (t) => TONES4[t] || t;
  function AvatarTile({ kind, label, state = "free", fill = "orange", owner, ownerColor = "lime", onClick, style }) {
    const base = { position: "relative", height: 184, borderRadius: 14, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, boxSizing: "border-box", cursor: state === "taken" ? "not-allowed" : "pointer" };
    if (state === "taken") {
      return /* @__PURE__ */ jsxDEV("div", {
        style: Object.assign({}, base, { background: "var(--q-taken)", border: "3px dashed var(--q-line-dashed)" }, style),
        children: [
          /* @__PURE__ */ jsxDEV("div", {
            style: { opacity: 0.4 },
            children: /* @__PURE__ */ jsxDEV(Avatar, {
              kind,
              fill: "off",
              size: 100
            }, undefined, false, undefined, this)
          }, undefined, false, undefined, this),
          /* @__PURE__ */ jsxDEV("span", {
            style: { fontFamily: "var(--font-mono)", fontSize: 14, color: "var(--q-ink-6)", textDecoration: "line-through" },
            children: label
          }, undefined, false, undefined, this),
          /* @__PURE__ */ jsxDEV("span", {
            style: { position: "absolute", left: 22, right: 22, top: 72, height: 4, background: "var(--q-ink)", borderRadius: 2, transform: "rotate(-28deg)" }
          }, undefined, false, undefined, this),
          owner ? /* @__PURE__ */ jsxDEV("span", {
            style: { position: "absolute", top: -14, left: -12, background: tone4(ownerColor), border: "3px solid var(--q-ink)", borderRadius: 999, padding: "3px 11px", fontSize: 15, fontWeight: 700, transform: "rotate(-6deg)" },
            children: owner
          }, undefined, false, undefined, this) : null
        ]
      }, undefined, true, undefined, this);
    }
    const sel = state === "selected";
    return /* @__PURE__ */ jsxDEV("div", {
      onClick,
      style: Object.assign({}, base, { background: "var(--q-card)", border: "3px solid var(--q-ink)", boxShadow: sel ? "7px 7px 0 var(--q-ink)" : "none", transform: sel ? "translate(-4px,-4px)" : "none", transition: "transform var(--motion-press), box-shadow var(--motion-press)" }, style),
      children: [
        /* @__PURE__ */ jsxDEV(Avatar, {
          kind,
          fill: sel ? fill : "card",
          size: 100
        }, undefined, false, undefined, this),
        /* @__PURE__ */ jsxDEV("span", {
          style: { fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: sel ? 500 : 400 },
          children: label
        }, undefined, false, undefined, this),
        sel ? /* @__PURE__ */ jsxDEV("span", {
          style: { position: "absolute", top: -16, right: -14, background: tone4(fill), border: "3px solid var(--q-ink)", borderRadius: 999, padding: "4px 12px", fontSize: 16, fontWeight: 700, transform: "rotate(6deg)" },
          children: "you"
        }, undefined, false, undefined, this) : null
      ]
    }, undefined, true, undefined, this);
  }
  // src/game/ModeCard.jsx
  var import_react10 = __toESM(require_react());
  function ModeCard({ title, description, selected = false, onSelect, children, style }) {
    return /* @__PURE__ */ jsxDEV("div", {
      onClick: onSelect,
      style: Object.assign({
        background: selected ? "var(--q-lime)" : "var(--q-card)",
        border: "3px solid var(--q-ink)",
        borderRadius: 16,
        boxShadow: selected ? "var(--shadow-selected)" : "none",
        transform: selected ? "translate(-4px,-4px)" : "none",
        padding: 28,
        display: "flex",
        flexDirection: "column",
        gap: 16,
        minHeight: 340,
        boxSizing: "border-box",
        cursor: "pointer",
        transition: "transform var(--motion-press), box-shadow var(--motion-press)"
      }, style),
      children: [
        /* @__PURE__ */ jsxDEV("div", {
          style: { display: "flex", alignItems: "center", gap: 12 },
          children: [
            /* @__PURE__ */ jsxDEV("span", {
              style: { width: 26, height: 26, border: "3px solid var(--q-ink)", borderRadius: 999, background: selected ? "var(--q-card)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", flex: "none" },
              children: selected ? /* @__PURE__ */ jsxDEV("span", {
                style: { width: 10, height: 10, borderRadius: 999, background: "var(--q-ink)" }
              }, undefined, false, undefined, this) : null
            }, undefined, false, undefined, this),
            /* @__PURE__ */ jsxDEV("span", {
              style: { fontSize: 40, fontWeight: 700, letterSpacing: "-0.03em" },
              children: title
            }, undefined, false, undefined, this)
          ]
        }, undefined, true, undefined, this),
        /* @__PURE__ */ jsxDEV("p", {
          style: { margin: 0, fontSize: 19, lineHeight: 1.35, color: selected ? "var(--q-ink)" : "var(--q-ink-2)", textWrap: "pretty" },
          children: description
        }, undefined, false, undefined, this),
        /* @__PURE__ */ jsxDEV("div", {
          style: { marginTop: "auto" },
          children
        }, undefined, false, undefined, this)
      ]
    }, undefined, true, undefined, this);
  }
  // src/game/RacerRow.jsx
  var import_react11 = __toESM(require_react());
  var TONES5 = { card: "var(--q-card)", paper: "var(--q-paper)", sunk: "var(--q-sunk)", ink: "var(--q-ink)", lime: "var(--q-lime)", pink: "var(--q-pink)", sky: "var(--q-sky)", lilac: "var(--q-lilac)", orange: "var(--q-orange)" };
  var tone5 = (t) => TONES5[t] || t;
  function RacerRow({ name, kind, color = "lime", you = false, host = false, empty = false, emptyLabel, style }) {
    if (empty) {
      return /* @__PURE__ */ jsxDEV("div", {
        style: Object.assign({ height: 64, border: "3px dashed var(--q-line-dashed)", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-mono)", fontSize: 16, color: "var(--q-ink-5)", boxSizing: "border-box" }, style),
        children: emptyLabel
      }, undefined, false, undefined, this);
    }
    return /* @__PURE__ */ jsxDEV("div", {
      style: Object.assign({ height: 80, background: tone5(color), border: "3px solid var(--q-ink)", borderRadius: 14, boxShadow: "var(--shadow-md)", padding: "0 18px 0 14px", display: "flex", alignItems: "center", gap: 16, boxSizing: "border-box" }, style),
      children: [
        /* @__PURE__ */ jsxDEV(Avatar, {
          kind,
          fill: "card",
          size: 54
        }, undefined, false, undefined, this),
        /* @__PURE__ */ jsxDEV("span", {
          style: { fontSize: 30, fontWeight: 700, letterSpacing: "-0.02em", flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
          children: name
        }, undefined, false, undefined, this),
        you ? /* @__PURE__ */ jsxDEV(Tag, {
          children: "you"
        }, undefined, false, undefined, this) : null,
        host ? /* @__PURE__ */ jsxDEV(Tag, {
          variant: "solid",
          children: "host"
        }, undefined, false, undefined, this) : null
      ]
    }, undefined, true, undefined, this);
  }
  // src/game/RoomCode.jsx
  var import_react12 = __toESM(require_react());
  function RoomCode({ code = "Q7KX", url, variant = "hero", onCopy, sticker, style }) {
    const [copied, setCopied] = import_react12.default.useState(false);
    const link = url || "playqlack.com/r/" + code;
    const copy = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
      if (onCopy)
        onCopy(link);
    };
    const hero = variant === "hero";
    const row = /* @__PURE__ */ jsxDEV("div", {
      style: { display: "flex", gap: hero ? 14 : 12 },
      children: [
        /* @__PURE__ */ jsxDEV("div", {
          style: { flex: 1, minWidth: 0, height: hero ? 68 : 58, border: (hero ? 3 : 2.5) + "px solid var(--q-ink)", borderRadius: hero ? 12 : 10, background: hero ? "var(--q-card)" : "var(--q-paper)", padding: hero ? "0 20px" : "0 16px", display: "flex", alignItems: "center", fontFamily: "var(--font-mono)", fontSize: hero ? 20 : 17, boxSizing: "border-box", overflow: "hidden", whiteSpace: "nowrap" },
          children: link
        }, undefined, false, undefined, this),
        /* @__PURE__ */ jsxDEV(Button, {
          variant: "secondary",
          size: hero ? "md" : "sm",
          onClick: copy,
          style: hero ? { padding: "0 28px", fontSize: 22, borderRadius: 12 } : undefined,
          children: copied ? "Copied" : "Copy link"
        }, undefined, false, undefined, this)
      ]
    }, undefined, true, undefined, this);
    if (!hero) {
      return /* @__PURE__ */ jsxDEV("div", {
        style: Object.assign({ display: "flex", flexDirection: "column", gap: 24 }, style),
        children: [
          /* @__PURE__ */ jsxDEV("div", {
            style: { display: "flex", justifyContent: "space-between", alignItems: "center" },
            children: [
              /* @__PURE__ */ jsxDEV("span", {
                style: { fontFamily: "var(--font-mono)", fontSize: 13, letterSpacing: "0.1em", textTransform: "uppercase" },
                children: "Your room"
              }, undefined, false, undefined, this),
              /* @__PURE__ */ jsxDEV(Tag, {
                variant: "accent",
                style: { fontSize: 13 },
                children: "just made"
              }, undefined, false, undefined, this)
            ]
          }, undefined, true, undefined, this),
          /* @__PURE__ */ jsxDEV("div", {
            style: { fontFamily: "var(--font-mono)", fontWeight: 500, fontSize: 132, lineHeight: 0.9, letterSpacing: "0.04em" },
            children: code
          }, undefined, false, undefined, this),
          row
        ]
      }, undefined, true, undefined, this);
    }
    return /* @__PURE__ */ jsxDEV("div", {
      style: Object.assign({ position: "relative", height: 620, background: "var(--q-lime)", border: "4px solid var(--q-ink)", borderRadius: 20, boxShadow: "var(--shadow-hero)", padding: 44, display: "flex", flexDirection: "column", justifyContent: "space-between", boxSizing: "border-box" }, style),
      children: [
        /* @__PURE__ */ jsxDEV("span", {
          style: { fontFamily: "var(--font-mono)", fontSize: 16, letterSpacing: "0.12em", textTransform: "uppercase" },
          children: "Room code"
        }, undefined, false, undefined, this),
        /* @__PURE__ */ jsxDEV("div", {
          style: { fontFamily: "var(--font-mono)", fontWeight: 500, fontSize: 260, lineHeight: 0.85, letterSpacing: "0.02em", marginLeft: -10 },
          children: code
        }, undefined, false, undefined, this),
        row,
        sticker
      ]
    }, undefined, true, undefined, this);
  }
  // src/race/WordCounter.jsx
  var import_react13 = __toESM(require_react());
  function WordCounter({ value = 0, total, meta, style }) {
    const digits = String(value).split("");
    return /* @__PURE__ */ jsxDEV("div", {
      style: Object.assign({ display: "flex", flexDirection: "column", gap: 16, fontFamily: "var(--font-mono)" }, style),
      children: [
        /* @__PURE__ */ jsxDEV("div", {
          style: { display: "flex", alignItems: "center", gap: 10 },
          children: [
            digits.map((d, i) => /* @__PURE__ */ jsxDEV("span", {
              style: { width: 60, height: 60, background: "var(--q-card)", color: "var(--q-ink)", borderRadius: 10, boxShadow: "var(--shadow-counter)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 500 },
              children: d
            }, i, false, undefined, this)),
            total != null ? /* @__PURE__ */ jsxDEV("span", {
              style: { fontSize: 24, color: "var(--q-night-fg-3)", marginLeft: 8 },
              children: [
                "/",
                total
              ]
            }, undefined, true, undefined, this) : null
          ]
        }, undefined, true, undefined, this),
        meta ? /* @__PURE__ */ jsxDEV("span", {
          style: { fontSize: 12, color: "var(--q-night-fg-3)", letterSpacing: "0.04em" },
          children: meta
        }, undefined, false, undefined, this) : null
      ]
    }, undefined, true, undefined, this);
  }
  // src/race/Standings.jsx
  var import_react14 = __toESM(require_react());
  function Standings({ rows = [], style }) {
    return /* @__PURE__ */ jsxDEV("div", {
      style: Object.assign({ width: 196, background: "var(--q-night-card)", border: "3px solid var(--q-night-fg)", borderRadius: 12, boxShadow: "var(--shadow-night)", padding: "14px 16px 6px", boxSizing: "border-box", fontFamily: "var(--font-mono)" }, style),
      children: [
        /* @__PURE__ */ jsxDEV("div", {
          style: { display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingBottom: 8, borderBottom: "2px solid var(--q-night-line)" },
          children: [
            /* @__PURE__ */ jsxDEV("span", {
              style: { fontFamily: "var(--font-sans)", fontSize: 18, fontWeight: 700, color: "var(--q-night-fg)" },
              children: "Standings"
            }, undefined, false, undefined, this),
            /* @__PURE__ */ jsxDEV("span", {
              style: { fontSize: 10, color: "var(--q-night-fg-3)", letterSpacing: "0.12em", textTransform: "uppercase" },
              children: "net wpm"
            }, undefined, false, undefined, this)
          ]
        }, undefined, true, undefined, this),
        rows.map((r, i) => /* @__PURE__ */ jsxDEV("div", {
          style: { display: "flex", alignItems: "center", gap: 10, height: 38, fontSize: 20, borderBottom: i < rows.length - 1 ? "1.5px solid var(--q-night-hair)" : "none" },
          children: [
            /* @__PURE__ */ jsxDEV("span", {
              style: { color: "var(--q-night-fg-3)", width: 14 },
              children: i + 1
            }, undefined, false, undefined, this),
            r.you && rows.length > 2 ? /* @__PURE__ */ jsxDEV(Tag, {
              variant: "night",
              children: "you"
            }, undefined, false, undefined, this) : null,
            /* @__PURE__ */ jsxDEV("span", {
              style: { flex: 1 }
            }, undefined, false, undefined, this),
            /* @__PURE__ */ jsxDEV("span", {
              style: { color: r.you && rows.length > 2 ? "var(--q-lime)" : "var(--q-night-fg)", fontWeight: 500 },
              children: r.wpm
            }, undefined, false, undefined, this)
          ]
        }, i, true, undefined, this))
      ]
    }, undefined, true, undefined, this);
  }
  // src/race/Passage.jsx
  var import_react15 = __toESM(require_react());
  var C = { lime: "var(--q-lime)", pink: "var(--q-pink)", sky: "var(--q-sky)", lilac: "var(--q-lilac)", orange: "var(--q-orange)" };
  function Marker({ children }) {
    return /* @__PURE__ */ jsxDEV("span", {
      style: { position: "relative", display: "inline-block", width: 0, height: 38, verticalAlign: "top" },
      children
    }, undefined, false, undefined, this);
  }
  function Passage({ words = [], position = 0, errors = [], opponents = [], caret = "bar", showTags = true, blurred = false, lines = 3, width = 1152, style }) {
    const list = typeof words === "string" ? words.split(/\s+/).filter(Boolean) : words;
    const err = new Set(errors);
    const byIdx = {};
    opponents.forEach((o) => {
      (byIdx[o.at] = byIdx[o.at] || []).push(o);
    });
    const markersAt = (i, out) => {
      (byIdx[i] || []).forEach((o, j) => out.push(/* @__PURE__ */ jsxDEV(Marker, {
        children: [
          /* @__PURE__ */ jsxDEV("span", {
            style: { position: "absolute", left: -1, top: 5, width: 2, height: 32, background: blurred ? "var(--q-night-fg-3)" : C[o.color] || o.color, opacity: blurred ? 1 : 0.7, borderRadius: 1 }
          }, undefined, false, undefined, this),
          showTags && !blurred ? /* @__PURE__ */ jsxDEV("span", {
            style: { position: "absolute", left: -8, top: -13, display: "flex", opacity: 0.8 },
            children: /* @__PURE__ */ jsxDEV(Avatar, {
              kind: o.kind,
              fill: o.color,
              size: 16
            }, undefined, false, undefined, this)
          }, undefined, false, undefined, this) : null
        ]
      }, "o" + i + "-" + j, true, undefined, this)));
      if (i === position)
        out.push(/* @__PURE__ */ jsxDEV(Marker, {
          children: [
            caret === "bar" ? /* @__PURE__ */ jsxDEV("span", {
              style: { position: "absolute", left: -1.5, top: 3, width: 3, height: 36, background: blurred ? "var(--q-night-fg-3)" : "var(--q-lime)", borderRadius: 2 }
            }, undefined, false, undefined, this) : null,
            caret === "block" ? /* @__PURE__ */ jsxDEV("span", {
              style: { position: "absolute", left: 0, top: 5, width: 19, height: 32, background: "var(--q-lime)", opacity: 0.85, borderRadius: 3 }
            }, undefined, false, undefined, this) : null,
            caret === "underline" ? /* @__PURE__ */ jsxDEV("span", {
              style: { position: "absolute", left: 0, top: 35, width: 19, height: 4, background: "var(--q-lime)", borderRadius: 2 }
            }, undefined, false, undefined, this) : null
          ]
        }, "me" + i, true, undefined, this));
    };
    let s = 0;
    const out = list.map((w, wi) => {
      const start = s;
      s += w.length + 1;
      const kids = [];
      let wrong = false;
      for (let k = 0;k < w.length; k++) {
        const i = start + k;
        markersAt(i, kids);
        const typed = i < position;
        if (typed && err.has(i))
          wrong = true;
        kids.push(/* @__PURE__ */ jsxDEV("span", {
          style: { color: typed ? err.has(i) ? "var(--q-error)" : "var(--q-night-fg)" : "var(--q-night-fg-4)" },
          children: w[k]
        }, "c" + i, false, undefined, this));
      }
      markersAt(start + w.length, kids);
      return /* @__PURE__ */ jsxDEV("span", {
        style: { margin: "6px 0.3em", height: 40, lineHeight: "38px", boxSizing: "border-box", borderBottom: "2px solid " + (wrong ? "var(--q-error)" : "transparent"), whiteSpace: "pre" },
        children: kids
      }, "w" + wi, false, undefined, this);
    });
    return /* @__PURE__ */ jsxDEV("div", {
      style: Object.assign({
        width,
        maxWidth: "100%",
        height: lines * 52,
        paddingTop: 14,
        overflow: "hidden",
        display: "flex",
        flexWrap: "wrap",
        alignContent: "flex-start",
        fontFamily: "var(--font-race)",
        fontSize: 32,
        fontWeight: 400,
        letterSpacing: 0,
        opacity: blurred ? 0.22 : 1,
        filter: blurred ? "blur(1.5px)" : "none"
      }, style),
      children: out
    }, undefined, false, undefined, this);
  }
  // src/race/ProgressRail.jsx
  var import_react16 = __toESM(require_react());
  var C2 = { lime: "var(--q-lime)", pink: "var(--q-pink)", sky: "var(--q-sky)", lilac: "var(--q-lilac)", orange: "var(--q-orange)" };
  function ProgressRail({ racers = [], disconnected = false, style }) {
    const order = racers.slice().sort((a, b) => (a.you ? 1 : 0) - (b.you ? 1 : 0));
    return /* @__PURE__ */ jsxDEV("div", {
      style: Object.assign({ position: "relative", height: 110, fontFamily: "var(--font-mono)" }, style),
      children: [
        /* @__PURE__ */ jsxDEV("div", {
          style: { position: "absolute", left: 0, right: 0, top: 34, height: 30, background: "var(--q-night-card)", border: "3px solid var(--q-night-fg)", borderRadius: 8, boxShadow: "5px 5px 0 var(--q-night-shadow)", overflow: "hidden", boxSizing: "border-box", opacity: disconnected ? 0.5 : 1 },
          children: [
            /* @__PURE__ */ jsxDEV("div", {
              style: { position: "absolute", inset: 0, background: "repeating-linear-gradient(90deg,transparent 0,transparent calc(10% - 2px),var(--q-night-line) calc(10% - 2px),var(--q-night-line) 10%)" }
            }, undefined, false, undefined, this),
            /* @__PURE__ */ jsxDEV("div", {
              style: { position: "absolute", right: 0, top: 0, bottom: 0, width: 40, borderLeft: "3px solid var(--q-night-fg)", background: "repeating-conic-gradient(var(--q-night-fg) 0 25%,var(--q-night-card) 0 50%) 0 0/12px 12px" }
            }, undefined, false, undefined, this)
          ]
        }, undefined, true, undefined, this),
        /* @__PURE__ */ jsxDEV("span", {
          style: { position: "absolute", left: 0, top: 76, fontSize: 11, color: "var(--q-night-fg-3)", letterSpacing: "0.12em", textTransform: "uppercase" },
          children: "start"
        }, undefined, false, undefined, this),
        /* @__PURE__ */ jsxDEV("span", {
          style: { position: "absolute", right: 0, top: 76, fontSize: 11, color: "var(--q-night-fg-3)", letterSpacing: "0.12em", textTransform: "uppercase" },
          children: "finish"
        }, undefined, false, undefined, this),
        order.map((r) => {
          const s = r.you ? 62 : 52;
          const col = disconnected ? "var(--q-night-fg-3)" : C2[r.color] || r.color;
          const pct = Math.max(0, Math.min(1, r.progress || 0)) * 100;
          return /* @__PURE__ */ jsxDEV("div", {
            style: { position: "absolute", left: "calc(" + pct + "% - " + s / 2 + "px)", top: r.you ? 18 : 23, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: disconnected ? r.you ? 0.6 : 0.4 : 1, transition: "left 300ms linear" },
            children: [
              /* @__PURE__ */ jsxDEV(Avatar, {
                kind: r.kind,
                fill: disconnected ? "night" : r.color,
                size: s
              }, undefined, false, undefined, this),
              /* @__PURE__ */ jsxDEV("span", {
                style: { fontSize: 11, fontWeight: 500, color: col },
                children: r.you ? "you" : r.name
              }, undefined, false, undefined, this)
            ]
          }, r.name, true, undefined, this);
        })
      ]
    }, undefined, true, undefined, this);
  }
  // src/race/StatusPanel.jsx
  var import_react17 = __toESM(require_react());
  function Dots({ color, size }) {
    return /* @__PURE__ */ jsxDEV("span", {
      style: { display: "flex", gap: size === 10 ? 6 : 5 },
      children: [1, 0.45, 0.2].map((o, i) => /* @__PURE__ */ jsxDEV("span", {
        style: { width: size, height: size, background: color, borderRadius: 2, opacity: o }
      }, i, false, undefined, this))
    }, undefined, false, undefined, this);
  }
  function StatusPanel({ title, body, meta, tone = "night", children, style }) {
    if (tone === "light") {
      return /* @__PURE__ */ jsxDEV("div", {
        style: Object.assign({ background: "var(--q-sunk)", border: "3px solid var(--q-ink)", borderRadius: 14, boxSizing: "border-box", overflow: "hidden" }, style),
        children: [
          /* @__PURE__ */ jsxDEV("div", {
            style: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", gap: 14 },
            children: [
              /* @__PURE__ */ jsxDEV("div", {
                style: { display: "flex", alignItems: "center", gap: 14 },
                children: [
                  /* @__PURE__ */ jsxDEV(Dots, {
                    color: "var(--q-ink)",
                    size: 10
                  }, undefined, false, undefined, this),
                  /* @__PURE__ */ jsxDEV("span", {
                    style: { fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em" },
                    children: title
                  }, undefined, false, undefined, this)
                ]
              }, undefined, true, undefined, this),
              meta ? /* @__PURE__ */ jsxDEV("span", {
                style: { fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--q-ink-3)" },
                children: meta
              }, undefined, false, undefined, this) : null
            ]
          }, undefined, true, undefined, this),
          children
        ]
      }, undefined, true, undefined, this);
    }
    return /* @__PURE__ */ jsxDEV("div", {
      style: Object.assign({ width: 480, background: "var(--q-night-card)", border: "3px solid var(--q-night-fg)", borderRadius: 12, boxShadow: "7px 7px 0 var(--q-night-shadow)", padding: "28px 32px", display: "flex", flexDirection: "column", gap: 14, boxSizing: "border-box", fontFamily: "var(--font-mono)" }, style),
      children: [
        /* @__PURE__ */ jsxDEV("div", {
          style: { display: "flex", alignItems: "center", gap: 16 },
          children: [
            /* @__PURE__ */ jsxDEV(Dots, {
              color: "var(--q-lime)",
              size: 9
            }, undefined, false, undefined, this),
            /* @__PURE__ */ jsxDEV("span", {
              style: { fontFamily: "var(--font-sans)", fontSize: 36, fontWeight: 700, letterSpacing: "-0.03em", color: "var(--q-paper)" },
              children: title
            }, undefined, false, undefined, this)
          ]
        }, undefined, true, undefined, this),
        body ? /* @__PURE__ */ jsxDEV("span", {
          style: { fontSize: 15, lineHeight: 1.6, color: "var(--q-night-fg-2)" },
          children: body
        }, undefined, false, undefined, this) : null,
        meta ? /* @__PURE__ */ jsxDEV("span", {
          style: { fontSize: 13, color: "var(--q-night-fg-3)" },
          children: meta
        }, undefined, false, undefined, this) : null
      ]
    }, undefined, true, undefined, this);
  }
  // src/race/CountdownNumeral.jsx
  var import_react18 = __toESM(require_react());
  function CountdownNumeral({ n = 3, size = 560, style }) {
    return /* @__PURE__ */ jsxDEV("span", {
      style: Object.assign({ display: "inline-block", fontFamily: "var(--font-sans)", fontSize: size, fontWeight: 700, lineHeight: 0.8, letterSpacing: "-0.05em", color: "var(--q-card)", WebkitTextStroke: Math.round(size / 56) + "px var(--q-ink)", textShadow: Math.round(size * 24 / 560) + "px " + Math.round(size * 24 / 560) + "px 0 var(--q-ink)", transform: "rotate(-4deg)" }, style),
      children: n
    }, undefined, false, undefined, this);
  }
  // src/race/CountdownSteps.jsx
  var import_react19 = __toESM(require_react());
  function CountdownSteps({ current = 3, from = 3, style }) {
    const steps = [];
    for (let i = from;i >= 1; i--)
      steps.push(i);
    return /* @__PURE__ */ jsxDEV("div", {
      style: Object.assign({ display: "flex", gap: 12 }, style),
      children: steps.map((n) => {
        const done = n > current, now = n === current;
        return /* @__PURE__ */ jsxDEV("span", {
          style: {
            width: 52,
            height: 52,
            border: "3px solid var(--q-ink)",
            borderRadius: 10,
            boxSizing: "border-box",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "var(--font-mono)",
            fontSize: 22,
            fontWeight: 500,
            background: done ? "var(--q-ink)" : now ? "var(--q-card)" : "transparent",
            color: done ? "var(--bg-beat, var(--q-pink))" : "var(--q-ink)",
            boxShadow: now ? "var(--shadow-xs)" : "none"
          },
          children: n
        }, n, false, undefined, this);
      })
    }, undefined, false, undefined, this);
  }
  // src/results/ResultRow.jsx
  var import_react20 = __toESM(require_react());
  var TONES6 = { card: "var(--q-card)", paper: "var(--q-paper)", sunk: "var(--q-sunk)", ink: "var(--q-ink)", lime: "var(--q-lime)", pink: "var(--q-pink)", sky: "var(--q-sky)", lilac: "var(--q-lilac)", orange: "var(--q-orange)" };
  var tone6 = (t) => TONES6[t] || t;
  var ORD = (n) => n + (n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th");
  function ResultRow({ place = 1, name, kind, color = "lime", acc, wpm, you = false, hidden = false, size = "md", style }) {
    const lg = size === "lg" || hidden;
    const grid = lg ? "100px 56px minmax(0,1fr) 140px 170px" : "72px 50px minmax(0,1fr) 100px 120px";
    const base = { height: lg ? 100 : 92, borderRadius: 14, display: "grid", gridTemplateColumns: grid, alignItems: "center", gap: lg ? 20 : 16, padding: lg ? "0 32px" : "0 22px", boxSizing: "border-box" };
    if (hidden) {
      return /* @__PURE__ */ jsxDEV("div", {
        style: Object.assign({}, base, { background: "var(--q-night-card)", border: "3px solid var(--q-night-edge)", boxShadow: "var(--shadow-night-row)" }, style),
        children: [
          /* @__PURE__ */ jsxDEV("span", {
            style: { fontSize: 44, fontWeight: 700, letterSpacing: "-0.03em", color: "var(--q-night-fg-4)" },
            children: ORD(place)
          }, undefined, false, undefined, this),
          /* @__PURE__ */ jsxDEV("span", {
            style: { width: 56, height: 56, border: "2px dashed var(--q-night-fg-5)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-mono)", fontSize: 22, color: "var(--q-night-fg-4)", boxSizing: "border-box" },
            children: "?"
          }, undefined, false, undefined, this),
          /* @__PURE__ */ jsxDEV("span", {
            style: { display: "flex", alignItems: "center", gap: 14 },
            children: [
              /* @__PURE__ */ jsxDEV("span", {
                style: { width: 220, maxWidth: "100%", height: 26, background: "var(--q-night-hair)", borderRadius: 4 }
              }, undefined, false, undefined, this),
              you ? /* @__PURE__ */ jsxDEV(Tag, {
                variant: "night-outline",
                children: "you"
              }, undefined, false, undefined, this) : null
            ]
          }, undefined, true, undefined, this),
          /* @__PURE__ */ jsxDEV("span", {
            style: { fontFamily: "var(--font-mono)", fontSize: 18, color: "var(--q-night-fg-5)" },
            children: "— acc"
          }, undefined, false, undefined, this),
          /* @__PURE__ */ jsxDEV("span", {
            style: { fontFamily: "var(--font-mono)", textAlign: "right", color: you ? "var(--q-lime)" : "var(--q-night-fg)" },
            children: [
              /* @__PURE__ */ jsxDEV("span", {
                style: { fontSize: 48, fontWeight: 500 },
                children: wpm
              }, undefined, false, undefined, this),
              /* @__PURE__ */ jsxDEV("span", {
                style: { fontSize: 15, color: "var(--q-night-fg-4)" },
                children: " wpm"
              }, undefined, false, undefined, this)
            ]
          }, undefined, true, undefined, this)
        ]
      }, undefined, true, undefined, this);
    }
    return /* @__PURE__ */ jsxDEV("div", {
      style: Object.assign({}, base, { background: tone6(color), border: "3px solid var(--q-ink)", boxShadow: lg ? "var(--shadow-revealed)" : "var(--shadow-md)" }, style),
      children: [
        /* @__PURE__ */ jsxDEV("span", {
          style: { fontSize: lg ? 44 : 36, fontWeight: 700, letterSpacing: "-0.03em" },
          children: ORD(place)
        }, undefined, false, undefined, this),
        /* @__PURE__ */ jsxDEV(Avatar, {
          kind,
          fill: "card",
          size: lg ? 60 : 54
        }, undefined, false, undefined, this),
        /* @__PURE__ */ jsxDEV("span", {
          style: { display: "flex", alignItems: "center", gap: 10, minWidth: 0 },
          children: [
            /* @__PURE__ */ jsxDEV("span", {
              style: { fontSize: lg ? 40 : 32, fontWeight: 700, letterSpacing: "-0.03em" },
              children: name
            }, undefined, false, undefined, this),
            you ? /* @__PURE__ */ jsxDEV(Tag, {
              style: { fontSize: 13, padding: "2px 7px" },
              children: "you"
            }, undefined, false, undefined, this) : null
          ]
        }, undefined, true, undefined, this),
        /* @__PURE__ */ jsxDEV("span", {
          style: { fontFamily: "var(--font-mono)", fontSize: lg ? 18 : 17 },
          children: [
            acc,
            "% acc"
          ]
        }, undefined, true, undefined, this),
        /* @__PURE__ */ jsxDEV("span", {
          style: { fontFamily: "var(--font-mono)", textAlign: "right" },
          children: [
            /* @__PURE__ */ jsxDEV("span", {
              style: { fontSize: lg ? 48 : 40, fontWeight: 500 },
              children: wpm
            }, undefined, false, undefined, this),
            /* @__PURE__ */ jsxDEV("span", {
              style: { fontSize: lg ? 15 : 14 },
              children: " wpm"
            }, undefined, false, undefined, this)
          ]
        }, undefined, true, undefined, this)
      ]
    }, undefined, true, undefined, this);
  }
  // src/results/WinnerCard.jsx
  var import_react21 = __toESM(require_react());
  var TONES7 = { card: "var(--q-card)", paper: "var(--q-paper)", sunk: "var(--q-sunk)", ink: "var(--q-ink)", lime: "var(--q-lime)", pink: "var(--q-pink)", sky: "var(--q-sky)", lilac: "var(--q-lilac)", orange: "var(--q-orange)" };
  var tone7 = (t) => TONES7[t] || t;
  function WinnerCard({ name, kind, color = "pink", wpm, acc, you = false, sticker = "fastest fingers", stamp = false, style }) {
    return /* @__PURE__ */ jsxDEV("div", {
      style: Object.assign({ position: "relative", height: 500, background: tone7(color), border: "4px solid var(--q-ink)", borderRadius: 20, boxShadow: "var(--shadow-hero)", padding: "36px 40px", display: "flex", flexDirection: "column", justifyContent: "space-between", transform: "rotate(-1.5deg)", boxSizing: "border-box", color: "var(--q-ink)" }, style),
      children: [
        /* @__PURE__ */ jsxDEV("div", {
          style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start" },
          children: [
            /* @__PURE__ */ jsxDEV("span", {
              style: { fontSize: 120, fontWeight: 700, letterSpacing: "-0.05em", lineHeight: 0.85 },
              children: "1st"
            }, undefined, false, undefined, this),
            /* @__PURE__ */ jsxDEV(Avatar, {
              kind,
              fill: "card",
              size: 96
            }, undefined, false, undefined, this)
          ]
        }, undefined, true, undefined, this),
        /* @__PURE__ */ jsxDEV("span", {
          style: { display: "flex", alignItems: "center", gap: 16 },
          children: [
            /* @__PURE__ */ jsxDEV("span", {
              style: { fontSize: 76, fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1 },
              children: name
            }, undefined, false, undefined, this),
            you ? /* @__PURE__ */ jsxDEV(Tag, {
              style: { fontSize: 16, border: "2.5px solid var(--q-ink)", padding: "3px 9px" },
              children: "you"
            }, undefined, false, undefined, this) : null
          ]
        }, undefined, true, undefined, this),
        /* @__PURE__ */ jsxDEV("div", {
          style: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontFamily: "var(--font-mono)" },
          children: [
            /* @__PURE__ */ jsxDEV("span", {
              style: { display: "flex", alignItems: "baseline", gap: 10 },
              children: [
                /* @__PURE__ */ jsxDEV("span", {
                  style: { fontSize: 136, fontWeight: 500, lineHeight: 0.8, letterSpacing: "-0.02em" },
                  children: wpm
                }, undefined, false, undefined, this),
                /* @__PURE__ */ jsxDEV("span", {
                  style: { fontSize: 18 },
                  children: "net wpm"
                }, undefined, false, undefined, this)
              ]
            }, undefined, true, undefined, this),
            /* @__PURE__ */ jsxDEV("span", {
              style: { fontSize: 22 },
              children: [
                acc,
                "% acc"
              ]
            }, undefined, true, undefined, this)
          ]
        }, undefined, true, undefined, this),
        stamp ? /* @__PURE__ */ jsxDEV(Sticker, {
          variant: "stamp",
          style: { position: "absolute", right: 26, top: 128 },
          children: "You won"
        }, undefined, false, undefined, this) : null,
        sticker ? /* @__PURE__ */ jsxDEV(Sticker, {
          color: "lime",
          rotate: 9,
          style: { position: "absolute", top: -22, right: -26, fontSize: 22 },
          children: sticker
        }, undefined, false, undefined, this) : null
      ]
    }, undefined, true, undefined, this);
  }
  // src/entry.js
  window.Qlack = Object.assign(window.Qlack || {}, exports_src);
})();
