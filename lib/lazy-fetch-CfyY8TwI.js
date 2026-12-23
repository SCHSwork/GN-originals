import { a as e, i as t, l as n, n as r, r as i, t as a } from "./lazy-cache-JMuWdPZC.js";
import { t as o } from "./log-Cw3wrOtA.js";
//#region ../../hosts/browser/js/fetch-note.mjs
var s, c = 0;
function l(e) {
	s === void 0 && (s = typeof BroadcastChannel == "function" ? new BroadcastChannel("gex-fetch") : null, s?.unref?.()), s?.postMessage(e);
}
function u(e, t = 0, n = "") {
	return d ? m(h(e, t, n), e, t) : h(e, t, n);
}
var d = !1, f = 0, p = null;
function m(e, t, n) {
	let r = performance.now(), i = !1;
	return (a) => {
		if (!i) {
			i = !0;
			let e = performance.now() - r;
			f += e, p?.(t, a || n, e);
		}
		e(a);
	};
}
function h(e, t, n) {
	if (typeof BroadcastChannel != "function") return () => {};
	let r = `${globalThis.name ?? ""}:${c++}:${Math.random().toString(36).slice(2, 8)}`;
	try {
		l({
			id: r,
			what: e,
			bytes: t,
			owner: n,
			phase: "start"
		});
	} catch {}
	let i = !1;
	return (t = 0) => {
		if (!i) {
			i = !0;
			try {
				l({
					id: r,
					what: e,
					bytes: t,
					phase: "end"
				});
			} catch {}
		}
	};
}
//#endregion
//#region ../../hosts/browser/js/lazy-fetch.mjs
var g = null;
function _(e, t, n, r, i) {
	let a = globalThis.process?.env?.GEX_NODE_LAZY && globalThis.process.getBuiltinModule?.("node:fs");
	if (!a) return -1;
	let o = Number(globalThis.process.env.GEX_LAZY_DELAY_MS || 0), s = globalThis.process.env.GEX_DIR_LAZY_ROOTS;
	o > 0 && !(s && s.split("\n").some((t) => e.startsWith(`${t}/`))) && Atomics.wait(g ??= new Int32Array(new SharedArrayBuffer(4)), 0, 0, o);
	try {
		let o = a.openSync(e, "r");
		try {
			let e = new Uint8Array(i);
			return a.readSync(o, e, 0, i, t) === i ? (new Uint8Array(n.buffer, r, i).set(e), i) : -1;
		} finally {
			a.closeSync(o);
		}
	} catch {
		return -1;
	}
}
var v = new r(), y = new r();
function b(e, t) {
	y.held(e) || (y.failed(e), console.error(t));
}
var x = /* @__PURE__ */ new Map();
function S(e, t, n) {
	t.status !== 200 || x.has(e) || (x.set(e, n), b(`whole:${e}`, `[lazy] ${e}: the host ignores Range; its whole answer is kept and read from`));
}
function C(e, n, r, i, a) {
	let o = w(e), s = o.lastIndexOf("#");
	if (s < 0 || typeof XMLHttpRequest != "function") return -1;
	let c = o.slice(0, s);
	return Number(o.slice(s + 1)) + n, t() || b(c, `[lazy] ${c}: the zstd decoder is not loaded (lazyReady)`), -1;
}
var w = (e) => {
	try {
		return new URL(e, globalThis.GEX_BASE ?? globalThis.location?.href).href;
	} catch {
		return e;
	}
}, T = /* @__PURE__ */ new Map();
function E(e = !0) {
	let t = new Int32Array(typeof SharedArrayBuffer == "function" ? new SharedArrayBuffer(12) : /* @__PURE__ */ new ArrayBuffer(12));
	globalThis[D] ??= t;
	let n = { count: t };
	return n.m32 = A({
		initial: 0,
		maximum: 0,
		shared: e
	}, "the spare 32-bit memory", n), n.m64 = A({
		address: "i64",
		initial: 0n,
		maximum: 0n,
		shared: e
	}, "the spare memory64", n), n;
}
var D = Symbol.for("gex.tabMemories"), O = () => globalThis[D] ?? null;
function k(e = null, { reset: t = !1 } = {}) {
	let n = e?.count ?? O();
	return n ? (t && Atomics.store(n, 1, Atomics.load(n, 0)), {
		live: Atomics.load(n, 0),
		peak: Atomics.load(n, 1)
	}) : null;
}
function A(e, t, n = null) {
	let r;
	try {
		let t = n?.count ?? O();
		if (t && Atomics.load(t, 2) > 0 && Atomics.load(t, 0) >= Atomics.load(t, 2)) throw RangeError("WebAssembly.Memory(): could not allocate memory");
		r = new WebAssembly.Memory(e);
	} catch (e) {
		if (!(e instanceof RangeError)) throw e;
		let r = k(n);
		throw Error(`the tab can hold no more process memories (${t}${r ? `; it holds ${r.live}` : ""}: a browser reserves about 8 GiB of address space for each, and a tab has about 1 TiB)`, { cause: e });
	}
	let i = n?.count ?? O();
	if (i) {
		let e = Atomics.add(i, 0, 1) + 1;
		for (let t = Atomics.load(i, 1); t < e && Atomics.compareExchange(i, 1, t, e) !== t; t = Atomics.load(i, 1));
		o("mem") && console.warn(`[mem] tab memories: ${e} live: +1 ${t}`);
	}
	return r;
}
function j(e, t = !1, n = null) {
	let r = typeof SharedArrayBuffer < "u" && e.buffer instanceof SharedArrayBuffer, i = t ? n?.m32 : n?.m64;
	i && (typeof SharedArrayBuffer < "u" && i.buffer instanceof SharedArrayBuffer) !== r && (i = null);
	let a = `${t ? 32 : 64}:${r}`;
	return i ??= T.get(a), i || (i = t ? A({
		initial: 0,
		maximum: 0,
		shared: r
	}, "an empty 32-bit memory", n) : A({
		address: "i64",
		initial: 0n,
		maximum: 0n,
		shared: r
	}, "an empty memory64", n), T.set(a, i)), t ? {
		process: i,
		process64: e
	} : {
		process: e,
		process64: i
	};
}
var M = Object.freeze({
	tty: 0,
	hostx: 1,
	fsOpened: 2
});
function N(e, t) {
	let n = e.k_stack_area() >>> 0, r = e.k_stack_size() >>> 0;
	return n + ((e.k_stack_count() >>> 0) - M[t]) * r;
}
function P(e, t) {
	let n = t >>> 0, r = e.__tls_size ? e.__tls_size.value >>> 0 : 0;
	if (r && typeof e.__wasm_init_tls == "function") {
		let t = Math.max(16, e.__tls_align ? e.__tls_align.value >>> 0 : 16), i = n - r & -t;
		e.__wasm_init_tls(i), n = i;
	}
	return e.__stack_pointer.value = n | 0, n;
}
function F(e) {
	let t = R(e);
	return (e, n, r, i, a) => {
		if (!globalThis.GEX_SYS_TIME) return t(e, n, r, i, a);
		let o = performance.now();
		L = "xhr";
		let s = t(e, n, r, i, a), c = I[L] ??= [
			0,
			0,
			0
		];
		return c[0]++, c[1] += performance.now() - o, c[2] += Math.max(0, s), s;
	};
}
var I = {}, L = "xhr";
function R(t) {
	return (r, o, s, c, l) => {
		r >>>= 0, o >>>= 0, c >>>= 0, l >>>= 0;
		let d = Number(s), f = new TextDecoder().decode(new Uint8Array(t.buffer, r, o).slice()), p = u(f, l);
		if (e()) {
			let e = i(f, d, c, l);
			return p(e === l ? l : 0), e !== l && b(f, `[lazy] ${f.replace(/^\/=/, "")} @${d}+${l}: the page's lazy source failed`), e === l ? l : -1;
		}
		if (f.includes("#")) {
			if (L = "bundle", i(w(f), d, c, l) === l) return p(l), l;
			let e = C(f, d, t, c, l);
			return p(e > 0 ? e : 0), e < 0 && b(f, `[lazy] ${f}: a read failed (rest bundle)`), e;
		}
		let m = i(w(f), d, c, l);
		if (m === l && (L = "cache"), m === l || m === -2) return p(m === l ? l : 0), m === l ? l : -1;
		if (typeof XMLHttpRequest != "function") {
			let e = _(f, d, t, c, l);
			return p(e > 0 ? e : 0), e;
		}
		let h = w(f), g = `${h}#c${Math.floor(d / a)}`;
		if (v.held(g)) return p(0), -1;
		let y = "no response", T = x.get(h), E = T ? T.length >= d + l ? T.subarray(d, d + l) : null : n(() => {
			let e = new XMLHttpRequest();
			e.open("GET", h, !1), e.responseType = "arraybuffer", e.setRequestHeader("Range", `bytes=${d}-${d + l - 1}`), e.setRequestHeader("Cache-Control", "no-store");
			try {
				e.send();
			} catch (e) {
				return y = String(e), null;
			}
			let t = new Uint8Array(e.response ?? /* @__PURE__ */ new ArrayBuffer(0));
			y = `status ${e.status}, ${t.length} bytes`, S(h, e, t);
			let n = e.status === 206 ? 0 : e.status === 200 ? d : -1;
			return n < 0 || t.length < n + l ? null : t.subarray(n, n + l);
		});
		return E ? (new Uint8Array(t.buffer, c, l).set(E), p(l), l) : (v.failed(g), p(0), b(g, `[lazy] ${f} @${d}+${l}: failed (${y})`), -1);
	};
}
//#endregion
export { E as a, j as i, P as n, A as o, F as r, N as t };
