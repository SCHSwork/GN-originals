import { r as e } from "./rolldown-runtime-B0aSnxlc.js";
//#region ../src/host/start-options.js
var t = /* @__PURE__ */ "container.canvas.size.args.env.cwd.exe.uid.mtimes.filesystem.network.wisp.pageHosts.strace.trapstack.debug.compositor.gl.translation.hostx.mem64.glLazy.restAhead.background.baseUrl.launch.build.onLog.onExit.onProgress.onStoreBusy.onCrash.onGlCapture.onNotice.ready.hostCalls.terminal".split(".");
function n(e, t) {
	let n = e.toLowerCase(), r = (e, t) => {
		if (Math.abs(e.length - t.length) > 1) return !1;
		let n = 0;
		for (; n < e.length && e[n] === t[n];) n++;
		let r = (r, i) => e.slice(n + r) === t.slice(n + i);
		return r(1, 1) || r(1, 0) || r(0, 1) || e[n] === t[n + 1] && e[n + 1] === t[n] && r(2, 2);
	};
	return t.find((e) => e.toLowerCase() === n) ?? t.find((e) => r(n, e.toLowerCase())) ?? null;
}
function r(e) {
	if (typeof e != "object" || !e) throw Error("start(options): options is an object");
	let r = (t, n) => {
		throw Error(`start({ ${t}: ${a(e[t])} }): ${n}`);
	};
	for (let r of Object.keys(e)) {
		if (t.includes(r)) continue;
		if (r === "persist") throw Error("start({ persist }): gone: a filesystem kept across loads keeps the whole root, filesystem: { kind: 'opfs', name }");
		let e = n(r, t);
		throw Error(`start({ ${r} }): no such option${e ? `; did you mean ${e}?` : ""} (the options: ${t.join(", ")})`);
	}
	let s = (t) => e[t] !== void 0 && e[t] !== null;
	if (s("size") && !o(e.size) && r("size", "'fit', {w, h} or 'WxH', in pixels"), s("args") && !(Array.isArray(e.args) && e.args.every((e) => typeof e == "string")) && r("args", "an array of strings"), s("env")) {
		let t = e.env;
		(Array.isArray(t) ? t.every((e) => typeof e == "string" && /^[^=]+=/.test(e)) : typeof t == "object") || r("env", "['NAME=value', ...] or {NAME: value}");
	}
	for (let t of [
		"cwd",
		"exe",
		"launch"
	]) s(t) && typeof e[t] != "string" && r(t, "a string");
	if (s("uid") && !(Number.isInteger(e.uid) && e.uid >= 0) && r("uid", "a user id (a whole number)"), s("strace") && typeof e.strace != "boolean" && !Number.isInteger(e.strace) && r("strace", "true (every process) or a pid"), s("wisp") && !/^wss?:\/\//.test(String(e.wisp)) && r("wisp", "a Wisp proxy's URL, ws://... or wss://..."), s("network") && typeof e.network?.connect != "function" && r("network", "an object with connect(host, port)"), s("background")) {
		let t = e.background, n = (e) => /^#[0-9a-fA-F]{6}$/.test(String(e));
		(typeof t == "string" ? n(t) : t && typeof t == "object" && (t.color === void 0 || n(t.color)) && (t.image === void 0 || typeof t.image == "string" || t.image instanceof Blob) && (t.anchor === void 0 || [
			"top",
			"center",
			"bottom"
		].includes(t.anchor))) || r("background", "a colour, '#rrggbb', or {color: '#rrggbb', image: URL or Blob, anchor: 'top'|'center'|'bottom'}");
	}
	s("restAhead") && typeof e.restAhead != "boolean" && r("restAhead", "true or false"), s("hostx") && ![
		!0,
		!1,
		"rootful"
	].includes(e.hostx) && r("hostx", "true, false or 'rootful'"), s("filesystem") && !i(e.filesystem) && r("filesystem", "'memory', { kind: 'memory', max }, or { kind: 'opfs', name, cache }");
	for (let t of [
		"onLog",
		"onExit",
		"onProgress",
		"onStoreBusy",
		"onCrash",
		"onGlCapture",
		"onNotice"
	]) s(t) && typeof e[t] != "function" && r(t, "a function");
	for (let t of ["debug", "pageHosts"]) s(t) && typeof e[t] != "object" && r(t, "an object, {name: value}");
	if (s("terminal") && (typeof e.terminal != "object" || typeof e.terminal.write != "function" || typeof e.terminal.onData != "function") && r("terminal", "a terminal: an xterm.js Terminal, or an object with write(data) and onData(fn)"), s("hostCalls")) {
		let t = e.hostCalls;
		typeof t == "object" && Object.entries(t).every(([e, t]) => e && !/[\0\s]/.test(e) && typeof t == "function") || r("hostCalls", "an object, {name: function}, each name without spaces");
	}
}
function i(e) {
	return e === "memory" ? { kind: "memory" } : typeof e != "object" || !e ? null : e.kind === "memory" ? e.max === void 0 || Number.isSafeInteger(e.max) && e.max > 0 ? e : null : e.kind === "opfs" && typeof e.name == "string" && /^[A-Za-z0-9._-]{1,64}$/.test(e.name) && (e.cache === void 0 || Number.isInteger(e.cache) && e.cache >= 16 && e.cache <= 4096) ? e : null;
}
function a(e) {
	if (typeof e == "function") return "a function";
	try {
		let t = JSON.stringify(e);
		if (t !== void 0) return t.length > 60 ? `${t.slice(0, 57)}...` : t;
	} catch {}
	return String(e);
}
function o(e) {
	if (e === "fit") return !0;
	let t;
	return typeof e == "string" ? t = /^\d+x\d+$/.test(e) ? e.split("x").map(Number) : null : typeof e == "object" && (t = [Number(e.w ?? e.width), Number(e.h ?? e.height)]), t && t.every((e) => Number.isInteger(e) && e > 0) ? t : null;
}
//#endregion
//#region ../src/internal.js
var s = Symbol.for("gex.runtime.internal");
function c(e, t) {
	let n = e?.[s];
	if (!n) throw TypeError(`${t} takes a System as its first argument`);
	return n;
}
var l = Object.freeze({
	SIGHUP: 1,
	SIGINT: 2,
	SIGQUIT: 3,
	SIGILL: 4,
	SIGTRAP: 5,
	SIGABRT: 6,
	SIGBUS: 7,
	SIGFPE: 8,
	SIGKILL: 9,
	SIGUSR1: 10,
	SIGSEGV: 11,
	SIGUSR2: 12,
	SIGPIPE: 13,
	SIGALRM: 14,
	SIGTERM: 15,
	SIGCHLD: 17,
	SIGCONT: 18,
	SIGSTOP: 19,
	SIGTSTP: 20,
	SIGTTIN: 21,
	SIGTTOU: 22,
	SIGWINCH: 28
});
function u(e) {
	if (typeof e == "number" && Number.isInteger(e) && e >= 0 && e < 65) return e;
	let t = l[String(e).toUpperCase().replace(/^(?!SIG)/, "SIG")];
	if (t === void 0) throw TypeError(`no signal ${e}`);
	return t;
}
function d(e) {
	return Object.keys(l).find((t) => l[t] === e) ?? `SIG${e}`;
}
function f(e) {
	return e ? Array.isArray(e) ? e.map(String) : Object.entries(e).map(([e, t]) => `${e}=${t}`) : [];
}
async function p(t, n = "source") {
	if (t instanceof Uint8Array) return t;
	if (t instanceof ArrayBuffer || typeof SharedArrayBuffer == "function" && t instanceof SharedArrayBuffer) return new Uint8Array(t);
	if (ArrayBuffer.isView(t)) return new Uint8Array(t.buffer, t.byteOffset, t.byteLength);
	if (typeof Blob == "function" && t instanceof Blob || typeof Response == "function" && t instanceof Response) return new Uint8Array(await t.arrayBuffer());
	if (typeof ReadableStream == "function" && t instanceof ReadableStream) return new Uint8Array(await new Response(t).arrayBuffer());
	if (t instanceof URL || typeof t == "string") {
		if (String(t).startsWith("file:") && globalThis.process?.versions?.node) {
			let { readFile: n } = await import("./__vite-browser-external-BApYF4Nn.js").then((t) => /* @__PURE__ */ e(t.default, 1));
			return new Uint8Array(await n(new URL(t)));
		}
		let r = await fetch(t);
		if (!r.ok) throw Error(`${n} ${t}: ${r.status} ${r.statusText}`);
		return new Uint8Array(await r.arrayBuffer());
	}
	throw TypeError(`${n}: not bytes, a Blob, a stream or a URL`);
}
//#endregion
export { d as a, i as c, c as i, a as l, p as n, u as o, f as r, r as s, s as t, o as u };
