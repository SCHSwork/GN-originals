import { n as e } from "./rolldown-runtime-B0aSnxlc.js";
import { r as t, t as n } from "./tar-ieSYnnPe.js";
import { c as r, o as i } from "./lazy-cache-JMuWdPZC.js";
import { a, c as o, i as s, r as c } from "./runtime-BifSHWv_.js";
import { n as l } from "./log-Cw3wrOtA.js";
import { t as u } from "./options-BTi7mfW6.js";
import { n as d } from "./page-host-CUqyvfMl.js";
import { i as f, n as p } from "./blocks-De1zG1UQ.js";
import { c as m, l as h, s as g, t as ee, u as _ } from "./internal-DCcnftmK.js";
import { t as v } from "./mesa-source-BplcIrPt.js";
//#region ../src/host/sha256.js
var y = new Int32Array([
	1116352408,
	1899447441,
	3049323471,
	3921009573,
	961987163,
	1508970993,
	2453635748,
	2870763221,
	3624381080,
	310598401,
	607225278,
	1426881987,
	1925078388,
	2162078206,
	2614888103,
	3248222580,
	3835390401,
	4022224774,
	264347078,
	604807628,
	770255983,
	1249150122,
	1555081692,
	1996064986,
	2554220882,
	2821834349,
	2952996808,
	3210313671,
	3336571891,
	3584528711,
	113926993,
	338241895,
	666307205,
	773529912,
	1294757372,
	1396182291,
	1695183700,
	1986661051,
	2177026350,
	2456956037,
	2730485921,
	2820302411,
	3259730800,
	3345764771,
	3516065817,
	3600352804,
	4094571909,
	275423344,
	430227734,
	506948616,
	659060556,
	883997877,
	958139571,
	1322822218,
	1537002063,
	1747873779,
	1955562222,
	2024104815,
	2227730452,
	2361852424,
	2428436474,
	2756734187,
	3204031479,
	3329325298
]), b = class {
	constructor() {
		this.h = new Int32Array([
			1779033703,
			3144134277,
			1013904242,
			2773480762,
			1359893119,
			2600822924,
			528734635,
			1541459225
		]), this.w = /* @__PURE__ */ new Int32Array(64), this.buf = /* @__PURE__ */ new Uint8Array(64), this.fill = 0, this.len = 0;
	}
	update(e) {
		let t = 0, n = e.length;
		if (this.len += n, this.fill) {
			let r = Math.min(64 - this.fill, n);
			if (this.buf.set(e.subarray(0, r), this.fill), this.fill += r, t = r, this.fill < 64) return this;
			this.block(this.buf, 0), this.fill = 0;
		}
		for (; t + 64 <= n; t += 64) this.block(e, t);
		return t < n && (this.buf.set(e.subarray(t), 0), this.fill = n - t), this;
	}
	digest() {
		let e = this.len * 8, t = new Uint8Array((this.fill < 56 ? 64 : 128) - this.fill);
		t[0] = 128;
		let n = new DataView(t.buffer);
		n.setUint32(t.length - 8, Math.floor(e / 4294967296)), n.setUint32(t.length - 4, e >>> 0), this.update(t);
		let r = /* @__PURE__ */ new Uint8Array(32), i = new DataView(r.buffer);
		for (let e = 0; e < 8; e++) i.setUint32(e * 4, this.h[e]);
		return r;
	}
	block(e, t) {
		let n = this.w, r = this.h;
		for (let r = 0; r < 16; r++) {
			let i = t + r * 4;
			n[r] = e[i] << 24 | e[i + 1] << 16 | e[i + 2] << 8 | e[i + 3];
		}
		for (let e = 16; e < 64; e++) {
			let t = n[e - 15], r = n[e - 2], i = (t >>> 7 | t << 25) ^ (t >>> 18 | t << 14) ^ t >>> 3, a = (r >>> 17 | r << 15) ^ (r >>> 19 | r << 13) ^ r >>> 10;
			n[e] = (n[e - 16] + i | 0) + (n[e - 7] + a | 0) | 0;
		}
		let i = r[0], a = r[1], o = r[2], s = r[3], c = r[4], l = r[5], u = r[6], d = r[7];
		for (let e = 0; e < 64; e++) {
			let t = (c >>> 6 | c << 26) ^ (c >>> 11 | c << 21) ^ (c >>> 25 | c << 7), r = (d + t | 0) + ((c & l ^ ~c & u) + y[e] | 0) + n[e] | 0, f = ((i >>> 2 | i << 30) ^ (i >>> 13 | i << 19) ^ (i >>> 22 | i << 10)) + (i & a ^ i & o ^ a & o) | 0;
			d = u, u = l, l = c, c = s + r | 0, s = o, o = a, a = i, i = r + f | 0;
		}
		r[0] = r[0] + i | 0, r[1] = r[1] + a | 0, r[2] = r[2] + o | 0, r[3] = r[3] + s | 0, r[4] = r[4] + c | 0, r[5] = r[5] + l | 0, r[6] = r[6] + u | 0, r[7] = r[7] + d | 0;
	}
};
//#endregion
//#region ../src/host/zstd-loader.js
function te(e, { idleMs: t = 2e3 } = {}) {
	let n = null, r = null, i = 0, a = null, o = `${e}${e.includes("#") ? "" : "#page-decoder"}`, s = async () => {
		i++, clearTimeout(a), a = null;
		try {
			return await (n ??= (async () => {
				let { ZSTDDecoder: e } = await import(
					/* @vite-ignore */
					o
), t = new e();
				return await t.init(), r = t;
			})());
		} catch (e) {
			throw n = null, i--, e;
		}
	};
	return s.release = () => {
		--i > 0 || (i = 0, clearTimeout(a), a = setTimeout(() => {
			a = null, !(i || !r) && (r.dispose?.(), r = null, n = null);
		}, t));
	}, s.held = () => !!r, s;
}
//#endregion
//#region ../src/host/run.js
async function ne(e, t) {
	let { runPreset: n } = await import("./run-program-CSOWLBnC.js");
	return n(e, t);
}
//#endregion
//#region ../src/host/fs-opened.js
var x = /* @__PURE__ */ e({ openedFiles: () => re }), S = Promise.resolve();
function re(e) {
	let t = S.then(() => ie(e));
	return S = t.catch(() => {}), t;
}
function ie(e) {
	if (!e?.module || !e?.memory) return Promise.reject(/* @__PURE__ */ Error("no global kernel (no SharedArrayBuffer)"));
	let t = new Worker(new URL(
		/* @vite-ignore */
		"" + new URL("assets/fs-opened-worker-DbMCMQvT.js", import.meta.url).href,
		"" + import.meta.url
	), {
		type: "module",
		name: "fs-opened"
	});
	return new Promise((n, r) => {
		t.onmessage = (e) => {
			t.terminate(), e.data.error ? r(Error(e.data.error)) : n(e.data.paths);
		}, t.onerror = (e) => {
			t.terminate(), r(Error(e.message));
		}, t.postMessage({
			module: e.module,
			memory: e.memory
		});
	});
}
//#endregion
//#region ../src/host/wine-env.js
function ae(e, t) {
	return !e.find((e) => e.startsWith("WINEPREFIX=")) || e.some((e) => e.startsWith("WINEGEX_NO_REGSAVE=")) || t || e.push("WINEGEX_NO_REGSAVE=1"), e;
}
//#endregion
//#region ../src/host/page-globals.js
var oe = /* @__PURE__ */ e({ setGlobals: () => se });
function se(e, t = {}) {
	u(e), globalThis.GEX_ARCH = t.arch === "aarch64" ? "aarch64" : "x86", e("heartbeat") && (globalThis.GEX_HEARTBEAT = Number(e("heartbeat"))), (e("mem64") === "1" || t.mem64) && (globalThis.GEX_MEM64 = 1);
	let n = e("fjit");
	n !== null && n !== "0" && (globalThis.GEX_FJIT = {
		hot: 3,
		hotsync: 5
	}[n] ?? (Number(n) || 1)), e("elfunits") && e("cgen") !== "0" && (globalThis.GEX_ELF_UNITS = e("elfunits")), e("pins") && (globalThis.GEX_PINS = e("pins")), e("dense") === "0" && (globalThis.GEX_DENSE = 0), e("dense") === "2" && (globalThis.GEX_DENSE = 2);
	let r = e("cgen");
	r && r !== "0" && (globalThis.GEX_CGEN = Number(r) | (e("unguarded") === "0" ? 0 : 4) | (e("icallcount") === "1" ? 16 : 0)), e("cgenurl") && (globalThis.GEX_CGEN_URL = e("cgenurl")), e("cgenzst") === "1" && (globalThis.GEX_CGEN_ZST = 1), e("aot") === "1" && (globalThis.GEX_NO_JIT = 1), e("aot") && (globalThis.GEX_AOT = 1), globalThis.GEX_UNIT_CACHE = e("unitcache") === null ? 1 : Number(e("unitcache"));
}
//#endregion
//#region ../src/host/posix-tz.js
var ce = 864e5, le = /* @__PURE__ */ new Map();
function C(e, t) {
	let n = le.get(e);
	n || (n = new Intl.DateTimeFormat("en-US", {
		timeZone: e,
		hourCycle: "h23",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric",
		second: "numeric",
		era: "short"
	}), le.set(e, n));
	let r = Math.floor(t / 1e3) * 1e3, i = {};
	for (let { type: e, value: t } of n.formatToParts(new Date(r))) i[e] = t;
	let a = i.era === "BC" || i.era === "B" ? 1 - Number(i.year) : Number(i.year), o = /* @__PURE__ */ new Date(0);
	return o.setUTCFullYear(a, Number(i.month) - 1, Number(i.day)), o.setUTCHours(Number(i.hour) % 24, Number(i.minute), Number(i.second), 0), Math.round((o.getTime() - r) / 1e3);
}
function ue(e, t) {
	let n = [], r = Date.UTC(t + 1, 0, 1), i = Date.UTC(t, 0, 1), a = C(e, i);
	for (; i < r;) {
		let t = Math.min(i + ce, r), o = C(e, t);
		if (o !== a) {
			let r = i, o = t;
			for (; o - r > 1e3;) {
				let t = r + Math.floor((o - r) / 2e3) * 1e3;
				C(e, t) === a ? r = t : o = t;
			}
			n.push(o);
		}
		i = t, a = o;
	}
	return n;
}
function w(e) {
	let t = e < 0 ? "-" : "", n = Math.abs(e), r = Math.floor(n / 3600);
	n -= r * 3600;
	let i = Math.floor(n / 60), a = n - i * 60;
	return `${t}${r}${i || a ? `:${String(i).padStart(2, "0")}` : ""}${a ? `:${String(a).padStart(2, "0")}` : ""}`;
}
function T(e) {
	let t = Math.abs(e), n = String(Math.floor(t / 3600)).padStart(2, "0"), r = Math.floor(t % 3600 / 60), i = t % 60;
	return `<${e < 0 ? "-" : "+"}${n}${r || i ? String(r).padStart(2, "0") : ""}${i ? String(i).padStart(2, "0") : ""}>`;
}
function E(e, t) {
	let n = new Date(e + t * 1e3), r = n.getUTCMonth(), i = n.getUTCDate(), a = new Date(Date.UTC(n.getUTCFullYear(), r + 1, 0)).getUTCDate(), o = i + 7 > a ? 5 : Math.ceil(i / 7), s = Math.round((n.getTime() - Date.UTC(n.getUTCFullYear(), r, i)) / 1e3);
	return `M${r + 1}.${o}.${n.getUTCDay()}${s === 7200 ? "" : `/${w(s)}`}`;
}
function de(e, t, n) {
	let r = [
		Date.UTC(t, 0, 1),
		...n,
		Date.UTC(t + 1, 0, 1)
	], i = /* @__PURE__ */ new Map();
	for (let t = 0; t + 1 < r.length; t++) {
		let n = C(e, r[t]);
		i.set(n, (i.get(n) ?? 0) + r[t + 1] - r[t]);
	}
	return [...i].reduce((e, t) => t[1] > e[1] ? t : e)[0];
}
function fe(e, t = (/* @__PURE__ */ new Date()).getUTCFullYear()) {
	let n;
	try {
		n = ue(e, t);
	} catch {
		return null;
	}
	let r = (e) => w(-e);
	if (n.length === 2) {
		let t = C(e, n[0] - 1e3), i = C(e, n[0]);
		if (C(e, n[1]) === t && i !== t) {
			let e = Math.min(t, i), a = Math.max(t, i), [o, s] = i > t ? [n[0], n[1]] : [n[1], n[0]];
			return `${T(e)}${r(e)}${T(a)}${r(a)},${E(o, e)},${E(s, a)}`;
		}
	}
	let i = de(e, t, n);
	return `${T(i)}${r(i)}`;
}
//#endregion
//#region ../src/host/drop.js
function pe(e) {
	let t = e?.items ?? (typeof DataTransferItemList == "function" && e instanceof DataTransferItemList ? e : null), n = [];
	if (t) {
		for (let e of t) {
			if (e.kind !== "file") continue;
			let t = typeof e.getAsFileSystemHandle == "function" ? e.getAsFileSystemHandle() : null;
			t?.catch?.(() => {});
			let r = typeof e.webkitGetAsEntry == "function" ? e.webkitGetAsEntry() : null, i = e.getAsFile();
			n.push({
				handle: t,
				entry: r,
				file: i
			});
		}
		return n;
	}
	for (let t of e?.files ?? e ?? []) n.push({
		handle: null,
		entry: null,
		file: t
	});
	return n;
}
function me(e) {
	return !e || typeof e != "object" ? !1 : typeof DataTransfer == "function" && e instanceof DataTransfer || typeof DataTransferItemList == "function" && e instanceof DataTransferItemList || typeof FileList == "function" && e instanceof FileList || Array.isArray(e) && e.every((e) => typeof File == "function" && e instanceof File);
}
var D = (e) => e && e !== "." && e !== ".." && !/[/\0]/.test(e);
async function he(e, t) {
	let n = [], r = (e, r) => {
		t?.throwIfAborted(), n.push(r ? {
			path: e,
			file: r
		} : { path: e });
	};
	async function i(e, t) {
		if (e.kind === "file") return r(t, await e.getFile());
		r(t);
		for await (let [n, r] of e.entries()) D(n) && await i(r, `${t}/${n}`);
	}
	async function a(e, t) {
		if (e.isFile) return r(t, await new Promise((t, n) => e.file(t, n)));
		r(t);
		let n = e.createReader();
		for (;;) {
			let e = await new Promise((e, t) => n.readEntries(e, t));
			if (!e.length) break;
			for (let n of e) D(n.name) && await a(n, `${t}/${n.name}`);
		}
	}
	for (let t of e) {
		let e = await t.handle?.catch(() => null);
		e && D(e.name) ? await i(e, e.name) : t.entry && D(t.entry.name) ? await a(t.entry, t.entry.name) : t.file && D(t.file.name) && r(t.file.name, t.file);
	}
	return n;
}
var O = (e) => typeof e == "string" && e.startsWith("/") && /[^/]/.test(e) && !e.split("/").includes("..") && !e.includes("\0"), k = [
	"x",
	"y",
	"dir",
	"fallback",
	"signal",
	"onProgress"
];
function ge(e, t) {
	let n = (e) => {
		if (typeof e == "function") return "a function";
		try {
			let t = JSON.stringify(e);
			if (t !== void 0) return t.length > 60 ? `${t.slice(0, 57)}...` : t;
		} catch {}
		return String(e);
	};
	if (!me(e)) throw Error(`drop(${n(e)}): a DataTransfer, its items, a FileList or an array of Files`);
	if (t == null) return;
	if (typeof t != "object") throw Error(`drop(data, ${n(t)}): the options are an object`);
	let r = (e, r) => /* @__PURE__ */ Error(`drop(data, { ${e}: ${n(t[e])} }): ${r}`);
	for (let e of Object.keys(t)) if (!k.includes(e)) throw Error(`drop(data, { ${e} }): no such option (the options: ${k.join(", ")})`);
	let { x: i, y: a, dir: o, fallback: s, signal: c, onProgress: l } = t;
	if (i !== void 0 && !Number.isFinite(i)) throw r("x", "a number, the drop event's clientX");
	if (a !== void 0 && !Number.isFinite(a)) throw r("y", "a number, the drop event's clientY");
	if (i === void 0 != (a === void 0)) {
		let [e, t] = i === void 0 ? ["y", "x"] : ["x", "y"];
		throw r(e, `needs ${t} too (the drop event's clientX and clientY)`);
	}
	if (o != null && !O(o)) throw r("dir", "an absolute guest path without .., not /");
	if (s != null && !O(s)) throw r("fallback", "an absolute guest path without .., not /");
	if (c !== void 0 && !(typeof AbortSignal == "function" && c instanceof AbortSignal)) throw r("signal", "an AbortSignal");
	if (l !== void 0 && typeof l != "function") throw r("onProgress", "a function");
}
var A = 3e4, _e = class {
	#e;
	#t = null;
	#n = null;
	#r = 1;
	#i = /* @__PURE__ */ new Map();
	constructor(e) {
		this.#e = e;
	}
	async #a(e) {
		if (this.#n ??= (async () => {
			let e = this.#e.host, t;
			for (let n = performance.now(); t = e.takeKernelStack("drop"), t === void 0;) {
				if (performance.now() - n > A) throw Error(`no kernel stack came free in ${A / 1e3} s`);
				await new Promise((e) => setTimeout(e, 100));
			}
			let n = new Worker(new URL(
				/* @vite-ignore */
				"" + new URL("assets/drop-worker-BG8Rdwab.js", import.meta.url).href,
				"" + import.meta.url
			), {
				type: "module",
				name: "drop"
			});
			n.onmessage = ({ data: e }) => {
				let t = this.#i.get(e.id);
				if (t) {
					if (e.progress) {
						t.onProgress?.(e.progress);
						return;
					}
					this.#i.delete(e.id), e.error ? t.reject(e.aborted ? new DOMException(e.error, "AbortError") : Error(e.error)) : t.resolve(e.done ?? e.placed);
				}
			}, n.onerror = (e) => {
				for (let t of this.#i.values()) t.reject(/* @__PURE__ */ Error(`the drop Worker failed: ${e.message ?? e}`));
				this.#i.clear();
			}, n.postMessage({
				spec: this.#e.kernel,
				stackTop: t
			}), this.#t = n;
		})(), this.#n.catch(() => {
			this.#n = null;
		}), !e) return this.#n;
		let t, n = new Promise((n, r) => {
			t = () => r(e.reason), e.aborted && t(), e.addEventListener("abort", t, { once: !0 });
		});
		try {
			return await Promise.race([this.#n, n]);
		} finally {
			e.removeEventListener("abort", t);
		}
	}
	async #o(e, { signal: t, onProgress: n } = {}) {
		await this.#a(t), t?.throwIfAborted();
		let r = this.#r++, i = () => this.#t.postMessage({ abort: r });
		t?.addEventListener("abort", i, { once: !0 });
		try {
			return await new Promise((t, i) => {
				this.#i.set(r, {
					resolve: t,
					reject: i,
					onProgress: n
				}), this.#t.postMessage({
					id: r,
					...e
				});
			});
		} finally {
			t?.removeEventListener("abort", i);
		}
	}
	copy(e, { dir: t = null, root: n = "/tmp/drops", signal: r, onProgress: i } = {}) {
		return this.#o({
			entries: e,
			dir: t,
			root: n
		}, {
			signal: r,
			onProgress: i
		});
	}
	move(e, t, n) {
		return this.#o({ move: {
			from: e,
			names: t,
			into: n
		} });
	}
};
function ve(e) {
	for (let t of ["USER", "LOGNAME"]) e.some((e) => e.startsWith(`${t}=`)) || e.push(`${t}=gex`);
	return e;
}
//#endregion
//#region ../src/host/drag.js
var ye = 2e3, j = 2e3;
function be(e) {
	let t = "";
	for (let n of e) {
		t += "file://";
		for (let e of new TextEncoder().encode(n)) {
			let n = String.fromCharCode(e);
			t += /[A-Za-z0-9\-._~/]/.test(n) ? n : `%${e.toString(16).toUpperCase().padStart(2, "0")}`;
		}
		t += "\r\n";
	}
	return t;
}
var xe = class {
	#e;
	#t;
	#n = 0;
	constructor(e, t) {
		this.#e = e, this.#t = t;
	}
	async drop(e, t) {
		let n = this.#t;
		if (!e || e.block === void 0 || !t.length || !n.setDragData(this.#e, be(t))) return !1;
		let r = this.#n = this.#n + 1 & 268435455 || 1, i = (t, r = 0, i = 0, a = 0) => n.sendEvent(this.#e, e.block, t, r, i, a, 0, e.client, e.surface);
		i(n.EV_DRAG_ENTER, e.x, e.y, r), i(n.EV_DRAG_MOTION, e.x, e.y, Math.round(performance.now()) | 0);
		let a = await n.waitDrag(this.#e, e.block, r, (e) => (e & (n.DRAG_ACCEPTS | n.DRAG_ANSWERED)) !== 0, ye);
		if (a === null || !(a & n.DRAG_ACCEPTS)) return i(n.EV_DRAG_LEAVE), !1;
		i(n.EV_DROP, r);
		let o = await n.waitDrag(this.#e, e.block, r, (e) => (e & n.DRAG_ANSWERED) !== 0, j);
		return o !== null && (o & n.DRAG_TAKEN) !== 0;
	}
}, Se = {
	compositor: "\"features\": {\"compositor\": true}",
	gl: "\"features\": {\"gl\": true}",
	translation: "\"features\": {\"translation\": true} (a build that translates what its units do not cover)",
	hostx: "an X server in the build (hostx)",
	mem64: "the 64-bit guest memory runtime (mem64)"
};
async function Ce(e = {}) {
	g(e);
	let t = new URL(e.baseUrl ?? new URL(".", "" + import.meta.url), globalThis.location?.href), n = (e) => e && new URL(String(e).replace(/^\//, ""), t).href, r = {
		out: "",
		status: null,
		error: null,
		phase: "loading"
	};
	globalThis.__nt = r, r.workerGraph = o;
	let i = we(r, e.onProgress), a = [];
	try {
		return await M(e, t, n, r, i, a);
	} catch (e) {
		for (let e of a) e();
		throw r.error = String(e?.stack ?? e), r.phase = "failed", i.end("failed", r.error), e;
	}
}
function we(e, t) {
	let n = performance.now(), r = [
		"download",
		"compile",
		"boot",
		"first-frame",
		"ready"
	], i = {
		phase: "download",
		download: {
			done: 0,
			total: 0,
			filesDone: 0,
			files: 0,
			cached: 0
		},
		compile: {
			done: 0,
			total: 0
		},
		at: { download: 0 },
		elapsed: 0,
		error: null,
		fetch: null,
		rest: null,
		boot: {
			units: {
				done: 0,
				total: 0
			},
			programs: {
				done: 0,
				total: 0
			},
			program: null,
			image: null
		},
		log: []
	};
	e.progress = i;
	let a = [], o = (e, t) => {
		i.log.push({
			t: Math.round(performance.now() - n),
			kind: e,
			text: t
		}), i.log.length > 50 && i.log.splice(0, i.log.length - 50);
	}, s = null, c = -1e9, l = () => {
		if (s && clearTimeout(s), s = null, c = performance.now(), i.elapsed = Math.round(c - n), t) try {
			let e = i.boot;
			t({
				...i,
				download: { ...i.download },
				compile: { ...i.compile },
				at: { ...i.at },
				fetch: i.fetch && { ...i.fetch },
				boot: {
					...e,
					units: { ...e.units },
					programs: { ...e.programs }
				},
				log: i.log.map((e) => ({ ...e }))
			});
		} catch (e) {
			console.warn(`[app] onProgress: ${e?.stack ?? e}`);
		}
	};
	return {
		p: i,
		tick() {
			s ||= setTimeout(l, Math.max(0, 100 - (performance.now() - c)));
		},
		watchFetches(t, n) {
			if (typeof BroadcastChannel != "function") return;
			let r = new BroadcastChannel("gex-fetch"), a = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = (e) => String(e ?? "").split(/[\\/]/).pop(), u = (e) => e.name && e.owner && e.name.toLowerCase() !== e.owner.toLowerCase() ? `code for ${e.name} (${e.owner})` : `code for ${e.name || e.owner || "the program"}`, d = new Map(Object.entries(n)), f = (e) => /\.exe$/i.test(e);
			i.boot.units.total = d.size, i.boot.programs.total = [...d.values()].filter(f).length;
			let p = /* @__PURE__ */ new Set(), m = /* @__PURE__ */ new Set(), h = /* @__PURE__ */ new Set(), g = (e, t) => {
				let n = `${t.path} ${t.program}`;
				h.has(n) || (h.add(n), i.boot.program = e, o("program", `Started ${e}`));
			}, ee = (e) => {
				if (e?.kind === "module") {
					let t = c(e.path);
					e.program === void 0 ? m.has(e.path) || (i.boot.image = t, o("image", `Loaded ${t}`)) : g(t, e), m.add(e.path), this.tick();
					return;
				}
				if (e?.kind !== "unit") return;
				let t = c(e.path), n = !p.has(e.key);
				p.add(e.key), n && d.has(e.key) && (i.boot.units.done++, f(t) && i.boot.programs.done++), e.program === void 0 ? n && (i.boot.image = t, o("image", e.hit ? `Loaded ${t}` : `Loaded ${t} (no unit: translated as it runs)`)) : g(t, e), this.tick();
			}, _ = () => {
				let e = null;
				for (let t of a.values()) e = t;
				i.fetch = e ? {
					...s.get(e.key),
					inflight: a.size
				} : null, l();
			};
			r.onmessage = ({ data: e }) => {
				if (e?.status) {
					ee(e.status);
					return;
				}
				if (!e || typeof e.what != "string" || e.what.startsWith("unit:icall/")) return;
				let r = e.what, i, c = "file", l = 0;
				if (e.what.startsWith("unit:")) {
					let t = e.what.slice(5), r = t.split("/")[0];
					c = "code", i = r === "providers" ? t.slice(10).replace(/-[0-9a-f]+\.wasm$/i, "") : n[r] || "";
				} else {
					try {
						let t = new URL(e.what, globalThis.location?.href);
						r = decodeURIComponent(t.pathname + t.hash);
					} catch {}
					let n = t.get(r);
					i = n?.name ?? r.split("/").pop(), l = n?.size ?? 0;
				}
				let d = typeof e.owner == "string" ? e.owner : "", f = s.get(r) ?? {
					kind: c,
					name: i,
					owner: d,
					done: 0,
					total: l
				};
				!f.owner && d && (f.owner = d), s.has(r) || o("fetch", c === "code" ? `Fetching ${u(f)}` : `Fetching ${i}`), s.set(r, f), e.phase === "start" ? a.set(e.id, { key: r }) : (a.delete(e.id), f.done += e.bytes || 0, (!f.total || f.done > f.total) && (f.total = Math.max(f.total, f.done))), _();
			}, e.stopFetches = () => r.close();
		},
		bytes(e) {
			i.download.done += e, this.tick();
		},
		cached(e) {
			i.download.done += e, i.download.cached += e, this.tick();
		},
		fileDone() {
			i.download.filesDone++, l();
		},
		more(e) {
			i.download.total += e;
		},
		compiled() {
			i.compile.done++, this.tick();
		},
		phase(e) {
			if (!r.includes(e) || r.indexOf(e) <= r.indexOf(i.phase)) return;
			let t = i.phase;
			i.phase = e, i.at[e] = Math.round(performance.now() - n);
			let s = (e) => `${(e / 1e3).toFixed(1)} s`;
			if (t === "download") {
				let t = i.download.cached;
				o("phase", `Downloaded ${((i.download.done - t) / 1e6).toFixed(1)} MB${t ? `, ${(t / 1e6).toFixed(1)} MB from cache,` : ""} in ${s(i.at[e])}`);
			}
			if (e === "boot" && o("phase", i.compile.total ? `Compiled ${i.compile.done} units; starting the program` : "Starting the program"), e === "first-frame" && o("phase", `First window after ${s(i.at[e])}`), l(), e === "ready") for (let e of a.splice(0)) e();
		},
		whenReady(e) {
			i.phase === "ready" ? e() : a.push(e);
		},
		rest(e, t, n = !1) {
			i.rest = {
				done: e,
				total: t,
				complete: n
			}, n && o("phase", `The rest of the files are here (${(t / 1e6).toFixed(1)} MB downloaded)`), l();
		},
		end(e, t = null) {
			i.phase !== "failed" && i.phase !== "exited" && (i.phase = e, i.at[e] = Math.round(performance.now() - n), t && (i.error = t), l());
		}
	};
}
async function Te(e, t) {
	if (e.kind !== "opfs") return null;
	let n = await p(e.name);
	if (n) return n;
	if (!t) throw f(e.name);
	let r = new AbortController(), i = new AbortController(), a = p(e.name, {
		wait: !0,
		signal: i.signal
	});
	a.catch(() => {});
	try {
		let n = Promise.resolve(t({
			name: e.name,
			signal: r.signal
		})), o = await Promise.race([a, n.then((e) => e === "memory" ? "memory" : a)]);
		return o === "memory" ? (i.abort(), a.then((e) => e.release(), () => {}), "memory") : o;
	} finally {
		r.abort();
	}
}
async function M(e, n, o, u, f, p) {
	let g = (e, t = !1) => {
		(t || l("debug")) && console.warn(`[app] ${e} at ${Math.round(performance.timeOrigin + performance.now()) % 1e7} (+${Math.round(performance.now())} ms)`);
	}, y = (t) => {
		u.out += t, e.onLog?.(t);
	}, b = e.build ?? De(await F(o(e.launch ?? "project/build/web/nt.json"), "the build's launch file"), o), x = e.filesystem ?? b.filesystem;
	if (!x) throw Error("start(): choose where the guest's files are kept: filesystem: 'memory' or { kind: 'opfs', name } (here, or the build's user/eject.json \"start\")");
	if (!m(x)) throw Error(`start(): the build's filesystem ${JSON.stringify(x)} is not 'memory', { kind: 'memory', max } or { kind: 'opfs', name, cache }`);
	let S = await Te(m(x), e.onStoreBusy);
	if (S === "memory") x = "memory", console.warn(`[app] the store ${m(e.filesystem ?? b.filesystem).name} is open in another tab: this one keeps no files`);
	else if (S) {
		let e = (e) => {
			e.persisted || S.release();
		};
		addEventListener("pagehide", e), p.push(() => {
			removeEventListener("pagehide", e), S.release();
		});
	}
	let ie = {
		compositor: !b.featuresOff.includes("compositor"),
		gl: !b.featuresOff.includes("gl"),
		translation: b.aot !== "1" || b.jitFallback,
		hostx: !!b.hostx,
		mem64: !!b.mem64
	};
	for (let t of Object.keys(Se)) if ((e[t] === !0 || t === "hostx" && e[t] === "rootful") && !ie[t]) throw Error(`start({ ${t}: true }): this build has no ${t === "gl" ? "OpenGL" : t}; it needs ${Se[t]} in user/eject.json, and a rebuild`);
	for (let t of [e.ready, b.ready]) if (t != null && t !== "frame" && t !== "manual") throw Error(`start({ ready: ${JSON.stringify(t)} }): 'frame' or 'manual'`);
	let oe = ie.compositor && e.compositor !== !1 && b.compositor !== !1, ce = b.gl && e.gl !== !1, le = ce && (e.glLazy ?? b.glLazy ?? !1), C = { ...b.switches };
	e.translation === !0 && b.aot === "1" && delete C.aot, e.strace && (C.strace = "1", typeof e.strace == "number" && (C.stracepid = String(e.strace))), e.trapstack && (C.trapstack = "1");
	let ue = typeof e.background == "string" ? e.background : e.background?.color;
	ue && (C.desktopbg = ue.slice(1));
	let w = typeof e.background == "object" ? e.background?.image : null;
	globalThis.GEX_WALLPAPER = w ? (async () => {
		try {
			let t = w instanceof Blob ? w : await (await fetch(new URL(w, location.href))).blob();
			return {
				bitmap: await createImageBitmap(t),
				anchor: e.background.anchor ?? "center"
			};
		} catch (e) {
			return console.warn("gex: the background image did not load:", e), null;
		}
	})() : null;
	for (let [t, n] of Object.entries(e.debug ?? {})) n == null || n === !1 ? delete C[t] : C[t] = n === !0 ? "1" : String(n);
	oe || (C.compositor = "0");
	let T = new URLSearchParams(C);
	if (globalThis.GEX_PAGE_SEARCH = `?${T}`, globalThis.GEX_ASSET_BASE = n.href, se((e) => T.get(e), b), T.get("cold") || T.get("cgenzst") === "1") {
		let e = o(b.zstd ?? "vendor/zstddec-stream.mjs");
		if (globalThis.GEX_CGEN_ZSTD = e, T.get("cgenzst") === "1") try {
			let t = await fetch(e);
			t.ok && (globalThis.GEX_CGEN_ZSTD = URL.createObjectURL(new Blob([await t.text()], { type: "text/javascript" })));
		} catch {}
	}
	if (!globalThis.crossOriginIsolated) throw Error("This page needs cross-origin isolation for its threads: serve it with the headers Cross-Origin-Opener-Policy: same-origin and Cross-Origin-Embedder-Policy: require-corp (the build's serve.mjs and _headers do).");
	if ((oe || ce && !le) && !navigator.gpu) throw Error("This browser has no WebGPU, which this build draws with. Use a recent desktop Chrome or Edge with hardware acceleration on.");
	let E = e.container ?? e.canvas?.parentElement ?? document.body, de = () => [Math.max(640, E.clientWidth || innerWidth), Math.max(480, E.clientHeight || innerHeight)], me = (e) => e === "fit" || e == null ? de() : typeof e == "string" ? e.split("x").map(Number) : [Number(e.w ?? e.width), Number(e.h ?? e.height)], [D, O] = me(e.size ?? b.size), k = e.canvas ?? null, A = null;
	oe ? (k || (k = document.createElement("canvas"), k.style.display = "block", E.append(k)), k.width = D, k.height = O, k.style.width = `${D}px`, k.style.height = `${O}px`) : (A = document.createElement("div"), A.className = "gex-desktop", A.tabIndex = -1, A.style.cssText = `position: relative; overflow: hidden; width: ${D}px; height: ${O}px; background: #3a6ea5; outline: none;`, k ? k.replaceWith(A) : E.append(A), k = null), u.phase = "fetching", g("fetching");
	let ye = te(o(b.zstd ?? "vendor/zstddec-stream.mjs")), j = {
		pack: b.pack ? F(o(b.pack)).catch(() => ({})) : Promise.resolve({}),
		zstd: ye,
		base: n,
		state: u,
		meter: f,
		pieces: ke(),
		files: Me()
	}, be = b.lazy ? (async () => {
		let e = o(b.lazy);
		if (!(await I(e, j))?.h) return F(e, "the lazy files' list");
		let t = await H(e, j);
		return JSON.parse(new TextDecoder().decode(t));
	})() : null;
	be?.catch(() => {});
	let Ce = b.fill ? F(o(b.fill), "the fill list").catch((e) => (y(`[app] no fill: ${e}\n`), null)) : null, we = ce ? v(o, (e) => I(e, j), (e, t) => Le(e, t, !1, j)) : null, M = b.pieces ? await F(o(b.pieces), "the pieces' list") : null, N = b.preload ? await fetch(o(b.preload)).then((e) => e.ok ? e.json() : null).catch(() => null) : null, P = (N ?? []).filter(([e, t]) => e.startsWith("cgen:") && !String(t).endsWith(".tar")), L = /* @__PURE__ */ new Map();
	if (P.length) {
		globalThis.GEX_CGEN_LATE = Object.fromEntries(P.map(([e, t]) => [e.slice(5), o(t)]));
		for (let [e] of P) {
			let t, n, r = new Promise((e, r) => {
				t = e, n = r;
			});
			r.catch(() => {}), L.set(e.slice(5), Object.assign(r, {
				resolve: t,
				reject: n
			}));
		}
	}
	let R = N ? N.filter((e) => !P.includes(e)) : null;
	{
		let e = f.p.download;
		for (let t of [
			...b.tar.map(o),
			...(M?.pieces ?? []).map(([e]) => o(e)),
			...(N ?? []).map(([, e]) => o(e))
		]) e.files++, e.total += (await I(t, j))?.zsize ?? 0;
		for (let t of [...Object.values(a()), ...b.lazy ? [o(b.lazy)] : []]) {
			let n = await I(t, j);
			n && (e.files++, e.total += n.zsize ?? 0);
		}
		f.p.compile.total = (R ?? []).filter(([e]) => !e.startsWith("file:")).reduce((e, [t]) => e + (t.startsWith("tar:") ? Number(t.slice(4)) || 0 : 1), 0), f.tick();
	}
	let je = R ? Re(R, j, o) : Promise.resolve(null), Ne = [], z = null, Fe = P.map(async ([e, t]) => {
		let n = e.slice(5), r = o(t);
		try {
			let t = await I(r, j) ? await WebAssembly.compile(await H(r, j)) : await WebAssembly.compile(await (await fetch(r)).arrayBuffer());
			z ? z([e, t]) : Ne.push([e, t]), L.get(n)?.resolve(t);
		} catch (e) {
			L.get(n)?.reject(e), console.warn(`[app] late unit ${r}: ${e?.message ?? e}`);
		}
	}), B = Promise.all(Object.entries(a()).map(async ([e, t]) => [e, await H(t, j, { priority: "high" })])).then((e) => s({
		...Object.fromEntries(e),
		fetchOther: (e) => H(e, j)
	})), V = [], U = [], W = M ? (async () => {
		let e = Array(M.pieces.length), t = 0, n = async () => {
			for (; t < e.length;) {
				let n = t++;
				e[n] = await H(o(M.pieces[n][0]), j);
			}
		};
		return await Promise.all([
			n(),
			n(),
			n(),
			n()
		]), e;
	})() : null;
	W?.catch(() => {});
	let G = e.exe ?? b.exe, ze = b.tar.length === 1 && !M && C.streamtar !== "0" ? await I(o(b.tar[0]), j) : null, Be = C.earlyinit !== "0" && !0, K = ze ? Ie(o(b.tar[0]), ze, j, G, Be) : null;
	K && K.done.then(() => {
		g(`fetched ${b.tar[0]} (${(ze.size / 1048576).toFixed(0)} MiB), unpacked as it came`), f.phase(f.p.compile.done < f.p.compile.total ? "compile" : "boot");
	}, () => {});
	for (let e of K ? [] : b.tar) {
		let n = await H(o(e), j);
		U.push(n.buffer), g(`fetched ${e} (${(n.length / 1048576).toFixed(0)} MiB)`), V.push(t(n.buffer)), g("untarred");
	}
	let q = V.reduce((e, t) => ({
		files: Object.assign(e.files, t.files),
		dirs: [...e.dirs, ...t.dirs],
		modes: Object.assign(e.modes ?? {}, t.modes),
		hard: Object.assign(e.hard ?? {}, t.hard),
		links: Object.assign(e.links ?? {}, t.links),
		mtimes: Object.assign(e.mtimes ?? {}, t.mtimes),
		xattrs: Object.assign(e.xattrs ?? {}, t.xattrs)
	}), {
		files: {},
		dirs: []
	});
	if (W) {
		let e = await W;
		for (let t of e) U.push(t.buffer);
		for (let [t, n, r, i] of M.files) {
			if (q.hard?.[t]) continue;
			let a = e[n];
			q.files[t] = new Uint8Array(a.buffer, a.byteOffset + r, i);
		}
		g(`pieces in (${M.pieces.length}, ${M.files.length} files)`);
	}
	let Ve = { ...q.files }, He = Object.fromEntries(Object.entries(q.hard ?? {}).filter(([, e]) => Ve[e])), J = [], Ue = /* @__PURE__ */ new Map(), We = {}, Ge = {};
	if (b.lazy) {
		let e = await be, t = new URL(o(e.base)).pathname;
		for (let t of e.files) t[3] !== void 0 && (We[t[0]] = t[3]);
		for (let t of e.files) t[4] != null && (Ge[t[0]] = t[4]);
		let n = (e) => {
			let n = e.indexOf("#"), r = n < 0 ? e : e.slice(0, n);
			return t + r.split("/").map(encodeURIComponent).join("/") + (n < 0 ? "" : e.slice(n));
		};
		J = e.files.map(([e, t, r, , , i]) => i ? [
			e,
			t,
			n(r),
			i
		] : [
			e,
			t,
			n(r)
		]);
		for (let [e, t, n] of J) Ue.set(decodeURIComponent(n), {
			name: e.split("/").pop(),
			size: t
		});
		g(`lazy: ${J.length} files, ${(J.reduce((e, t) => e + t[1], 0) / 1048576).toFixed(0)} MiB`);
	}
	let Ke = K ? await K.exe : (Ve[G] ?? Ve[He[G]])?.slice();
	if (!Ke) throw Error(e.exe ? `start({ exe: ${JSON.stringify(G)} }): not a file in the bundle` : `the build's program, ${G}, is not in its bundle`);
	let qe = [G, ...e.args ?? b.argv ?? []], Y = Ee(b.env, e.env);
	Y.some((e) => e.startsWith("GEX_WINE_PREFIX=")) || Y.push("GEX_WINE_PREFIX=/wine"), Y.some((e) => e.startsWith("GEX_WIN_STRICT=")) || Y.push("GEX_WIN_STRICT=1");
	let Je = !Y.some((e) => e.startsWith("WINEGEX_NO_REGSAVE="));
	ae(Y, m(x).kind !== "memory");
	let Ye = Je && Y.includes("WINEGEX_NO_REGSAVE=1") ? "WINEGEX_NO_REGSAVE=1" : null;
	ve(Y);
	let Xe = null, Ze = null;
	if (!(b.tz === !1 || Y.some((e) => e.startsWith("GEX_KDE_TZ="))) && !Ee([], e.env).some((e) => e.startsWith("TZ="))) {
		let e = null;
		try {
			e = Intl.DateTimeFormat().resolvedOptions().timeZone;
		} catch {}
		let t = e ? fe(e) : null;
		t && !Y.some((e) => e.startsWith("TZ=") && !e.startsWith("TZ=:")) && (Xe = `TZ=${t}`, Ze = `WINEGEX_TZNAME=${e}`, Y = [
			...Y.filter((e) => !e.startsWith("TZ=") && !e.startsWith("WINEGEX_TZNAME=")),
			Xe,
			Ze
		]);
	}
	let Qe = e.cwd ?? b.cwd ?? (G.replace(/\/[^/]*$/, "") || "/"), $e = e.mtimes ?? b.mtimes;
	u.session = {
		exe: G,
		argv: qe.slice(1),
		env: Y.filter((e) => e !== Xe && e !== Ze && e !== Ye),
		cwd: Qe,
		mtimes: !!$e,
		size: `${D}x${O}`,
		tar: b.tar,
		d3d: !!b.d3d,
		params: Object.fromEntries(T)
	}, globalThis.__ntOpened = async () => re(await c()), !K && f.p.compile.done < f.p.compile.total && f.phase("compile");
	let X = await je;
	if (P.length && X) {
		z = (e) => {
			let t = X.findIndex(([e]) => e === "closed");
			X.splice(t < 0 ? X.length : t, 0, e);
		};
		for (let e of Ne.splice(0)) z(e);
		let e = performance.now();
		Promise.all(Fe).then(() => g(`late units: ${P.length} in, the last ${Math.round(performance.now() - e)} ms after the start`, !0));
	}
	await B, X && g(`compiled ${X.filter(([e]) => e.startsWith("cgen:")).length} unit modules ahead, ${X.filter(([e]) => e.startsWith("file:")).length} files`);
	let et = null, Z = Ce ? await Ce : null;
	if (Z && typeof SharedArrayBuffer == "function") {
		let e = new SharedArrayBuffer(Z.size), t = new Int32Array(new SharedArrayBuffer(4));
		et = {
			buf: e,
			at: t,
			files: Z.files
		};
		let n = performance.now(), r = Z.files.filter(([e]) => e.startsWith("unit:")), i = 0;
		for (let [e] of r) {
			let t = /^unit:([^/]+)\/c\.wasm$/.exec(e);
			if (!t || (Z.demand ?? []).includes(t[1])) continue;
			let n, r, i = new Promise((e, t) => {
				n = e, r = t;
			});
			i.catch(() => {}), L.set(t[1], Object.assign(i, {
				resolve: n,
				reject: r
			}));
		}
		let a = (e) => {
			let t = e[0].startsWith("cgen:") ? e[0].slice(5) : null;
			if (t && L.get(t)?.resolve(e[1]), !X) return;
			let n = X.findIndex(([e]) => e === "closed");
			X.splice(n < 0 ? X.length : n, 0, e);
		}, s = await I(o(Z.url), j), c = new Worker(new URL(
			/* @vite-ignore */
			"" + new URL("assets/fill-worker-e9s2uNJy.js", import.meta.url).href,
			"" + import.meta.url
		), {
			type: "module",
			name: "fill"
		}), l = (e) => {
			for (let t of L.values()) t.reject(/* @__PURE__ */ Error(`the fill failed: ${e}`));
			Atomics.store(t, 0, -1), Atomics.notify(t, 0), y(`[app] the fill failed: ${e}\n`), c.terminate();
		};
		if (c.onerror = (e) => l(e.message ?? e), c.onmessage = ({ data: e }) => {
			e.kind === "bytes" ? e.cached ? u.cached = (u.cached ?? 0) + e.n : u.downloaded = (u.downloaded ?? 0) + e.n : e.kind === "late" ? (e.error ? y(`[app] a late unit failed: ${e.error}\n`) : a(e.entry), ++i === r.length && g(`late units: ${r.length} files from the fill in ${Math.round(performance.now() - n)} ms`, !0)) : e.kind === "done" ? g(`fill: ${Z.files.length} files, ${(Z.size / 1048576).toFixed(1)} MiB in ${Math.round(performance.now() - n)} ms`, !0) : e.kind === "failed" && l(e.error);
		}, !s) l(`${Z.url} is not in the pack`);
		else {
			let n = new URL(o(Z.url));
			n.search = s.build ? `v=${s.build}` : "", n.pathname += ".zst", c.postMessage({
				url: n.href,
				zsize: s.zsize,
				size: s.size,
				buf: e,
				counter: t.buffer,
				zstd: o(b.zstd ?? "vendor/zstddec-stream.mjs"),
				late: r,
				demand: Z.demand ?? [],
				.../\/pieces\//.test(Z.url) ? { cache: Oe } : {}
			});
		}
	}
	let tt = null, nt = Object.fromEntries(J.map(([e, t, n]) => [n, i(t, We[e])]));
	if (J.length && typeof SharedArrayBuffer == "function" && C.lazycache !== "0") {
		let t = await c();
		if (t?.memory) {
			let n = r(), i = new Worker(new URL(
				/* @vite-ignore */
				"" + new URL("assets/lazy-cache-worker-BI9y4TF_.js", import.meta.url).href,
				"" + import.meta.url
			), {
				type: "module",
				name: "lazy-cache"
			}), a = u.lazyCache = {
				on: !1,
				net: 0,
				cached: 0
			}, s = await new Promise((e) => {
				i.onmessage = ({ data: t }) => {
					t.kind === "ready" ? e(t) : t.kind === "rest" ? f.rest(t.done, t.total) : t.kind === "ahead" ? (f.rest(f.p.rest?.done ?? 0, f.p.rest?.total ?? 0, !0), y(`[app] rest bundle fetched ahead: ${t.frames} frames, ${(t.bytes / 1e6).toFixed(1)} MB\n`)) : t.kind === "bytes" && (a.net += t.net, a.cached += t.cached, u.downloaded = (u.downloaded ?? 0) + t.net, u.cached = (u.cached ?? 0) + t.cached);
				}, i.onerror = (t) => e({
					ok: !1,
					why: t.message ?? String(t)
				}), setTimeout(() => e({
					ok: !1,
					why: "no answer in 5 s"
				}), 5e3), i.postMessage({
					ctl: n,
					memory: t.memory,
					cache: Oe,
					versions: nt,
					zstd: o(b.zstd ?? "vendor/zstddec-stream.mjs"),
					sysTime: !!globalThis.GEX_SYS_TIME
				});
			});
			if (s.ok) {
				a.on = !0, tt = { ctl: n };
				let t = [...new Set(J.map(([, , e]) => String(e)).filter((e) => e.includes("#")).map((e) => e.slice(0, e.lastIndexOf("#"))))];
				if (t.length && (C.restahead === void 0 ? e.restAhead === !0 : C.restahead !== "0")) {
					let e = () => i.postMessage({
						kind: "ahead",
						paused: document.visibilityState === "hidden"
					});
					Promise.allSettled([W, K?.done]).then(() => {
						i.postMessage({
							kind: "ahead",
							bundles: t,
							paused: document.visibilityState === "hidden"
						}), document.addEventListener("visibilitychange", e);
					});
				}
			} else i.terminate(), a.why = s.why, y(`[app] lazy files not cached: ${s.why}\n`);
		}
	}
	u.phase = "running", g("running"), Ae(j, [
		...(M?.pieces ?? []).map(([e]) => e),
		...(N ?? []).map(([, e]) => e),
		...J.map(([, , e]) => e),
		...Z ? [Z.url] : []
	], nt).catch(() => {}), Pe(j).catch(() => {});
	let Q = e.terminal ?? null, rt = Q ? {
		rows: Q.rows ?? 24,
		cols: Q.cols ?? 80,
		write(e) {
			Q.write(e);
		},
		writeln(e) {
			Q.write(`${e}\r\n`);
		},
		onData(e) {
			return Q.onData(e);
		},
		onResize(e) {
			return Q.onResize?.(e) ?? { dispose() {} };
		},
		focus() {
			Q.focus?.();
		}
	} : {
		rows: 40,
		cols: 120,
		write(e) {
			y(typeof e == "string" ? e : new TextDecoder().decode(e));
		},
		writeln(e) {
			y(`${e}\n`);
		},
		onData() {
			return { dispose() {} };
		},
		onResize() {
			return { dispose() {} };
		},
		focus() {}
	}, $ = null, it = null, at = null, ot;
	K || f.phase("boot"), f.watchFetches(Ue, b.unitNames ?? {});
	let st = new Promise((e) => {
		ot = e;
	}), ct = null, lt = e.network ?? null;
	if (!lt && e.wisp) {
		let { Wisp: t } = await import("./wisp-DPUOXxuO.js");
		lt = new t(String(e.wisp));
		for (let e of ["open", "closed"]) lt.addEventListener(e, () => y(`[net] ${e}\n`));
	}
	let ut = d(e.pageHosts, n);
	if (lt || ut) {
		let { Sockets: e } = await import("./net-D6vDspxi.js").then((e) => e.r);
		ct = new e(lt, {
			pageHosts: ut,
			onEvent: (e) => y(`[net] ${e}\n`)
		});
	}
	let dt = ne(rt, {
		network: ct,
		filesystem: x,
		elf: Ke,
		files: Ve,
		dirs: q.dirs,
		modes: {
			...Ge,
			...q.modes
		},
		hard: He,
		lazy: J,
		symlinks: q.links ?? {},
		mtimes: $e ? {
			...We,
			...q.mtimes
		} : void 0,
		xattrs: b.xattrs ? {
			...b.xattrs,
			...q.xattrs
		} : q.xattrs,
		stream: K ? {
			parts: K.parts,
			has: K.has,
			index: K.index
		} : void 0,
		env: Y,
		args: qe,
		cwd: Qe,
		uid: e.uid ?? b.uid,
		tty: !!Q,
		gl: ce ? "compositor" : null,
		glLazy: le,
		glSource: we,
		glBackend: b.glBackend ?? "wgpu",
		d3d: !!b.d3d,
		wl: A ?? k,
		wlInput: A ?? k,
		onDesktop: A ? (e) => {
			it = e;
		} : null,
		onSystem: (t) => {
			$ = t, t.system.addEventListener("failed", (e) => {
				u.error = String(e.error?.stack ?? e.error), f.end("failed", u.error);
			}), e.onGlCapture && (globalThis.__gexGlCaptureSink = e.onGlCapture);
			for (let [n, r] of Object.entries(e.hostCalls ?? {})) t.system.hostCalls.register(n, r);
			e.onCrash && t.system.addEventListener("crash", ({ pid: t, name: n, reason: r, code: i, signal: a, cmdline: o }) => e.onCrash({
				pid: t,
				name: n,
				reason: r,
				code: i,
				signal: a,
				cmdline: o ?? ""
			})), e.onNotice && t.system.addEventListener("notice", ({ pid: t, name: n, text: r, cmdline: i }) => e.onNotice({
				pid: t,
				name: n,
				text: r,
				cmdline: i ?? ""
			}));
		},
		hostX: !!b.hostx && e.hostx !== !1 && (e.hostx === "rootful" || b.hostxRootful && e.hostx === void 0 ? "rootful" : !0),
		preModules: X,
		lateUnits: L,
		fill: et,
		lazyCache: tt,
		restBundle: J.some(([, , e]) => String(e).includes("#")),
		identities: b.identities ?? null,
		stateful: b.stateful ?? null,
		providerSources: b.providerSources ?? null,
		wine: G === b.exe ? null : b.exe,
		onFilesLoaded: () => {
			for (let e of [
				Ve,
				q.files,
				...V.map((e) => e.files)
			]) for (let t of Object.keys(e)) delete e[t];
			V.length = 0, U.length = 0, g("bundle released");
		}
	}), ft = Promise.race([dt.then(({ status: e }) => e), st]).finally(() => {
		for (let e of p) e();
	}).then((t) => (u.status = t, u.phase = "done", f.end("exited"), e.onExit?.(t), t), (e) => {
		throw u.error = String(e?.stack ?? e), u.phase = "failed", f.end("failed", u.error), e;
	}), pt = (e.ready ?? b.ready ?? "frame") === "manual", mt = null, ht = () => {
		if (it) return it.presented?.() ?? !1;
		let e = $?.compositor?.counters?.();
		return !e || !e.windows ? !1 : (mt ??= e.frames, e.frames > mt);
	}, gt = setInterval(() => {
		u.phase === "done" || u.phase === "failed" ? clearInterval(gt) : ht() && (clearInterval(gt), f.phase("first-frame"), pt || f.phase("ready"));
	}, 50), _t = async (e, t) => await (it ?? $?.compositor)?.windowAt?.(e, t) ?? null, vt = (e) => e && {
		title: e.title,
		client: e.client,
		surface: e.surface,
		x: e.x,
		y: e.y
	}, yt = null, bt = async () => (yt || !$?.wlChannel || (yt = new xe($.wlChannel, await import("./wl-bridge-BE1dTdml.js").then((e) => e.I))), yt);
	return {
		exited: ft,
		state: u,
		async kill({ sync: e = 5e3 } = {}) {
			if (u.phase === "done" || u.phase === "failed") return;
			let t = $?.system;
			if (t && e > 0 && t.state.phase === "running") {
				let n;
				await Promise.race([t.sync().catch(() => {}), new Promise((t) => {
					n = setTimeout(t, e);
				})]), clearTimeout(n);
			}
			t?.shutdown().catch(() => {}), globalThis.__gexSystemWorker?.terminate?.(), ot(137);
		},
		async sync() {
			let e = $?.system;
			if (!e) throw Error("sync(): the run has no system yet");
			await e.sync();
		},
		get fs() {
			let e = $?.system, t = u.phase === "done" || u.phase === "failed" || e?.state.phase === "stopped" || e?.state.phase === "failed";
			return e && !t ? e[ee].part("filesystem") : null;
		},
		resize(e = "fit") {
			if (!_(e)) throw Error(`resize(${h(e)}): 'fit', {w, h} or 'WxH', in pixels`);
			return [D, O] = me(e), A ? (A.style.width = `${D}px`, A.style.height = `${O}px`, it?.resizeOutput?.(D, O)) : (k && (k.style.width = `${D}px`, k.style.height = `${O}px`), $?.compositor?.resize?.(D, O)), {
				w: D,
				h: O
			};
		},
		describe: () => globalThis.__gexCompositor?.describe?.() ?? null,
		drop(e, t = {}) {
			try {
				ge(e, t);
			} catch (e) {
				return Promise.reject(e);
			}
			let n = pe(e), { x: r, y: i, dir: a = null, fallback: o = null, signal: s, onProgress: c } = t ?? {};
			return !$?.host || !$.kernel ? Promise.reject(/* @__PURE__ */ Error("drop(): the guest is not running, or this is the single-thread build")) : (async () => {
				s?.throwIfAborted();
				let e = r !== void 0 && i !== void 0 ? _t(r, i) : Promise.resolve(null), t = await he(n, s);
				if (!t.length) throw Error("drop(): nothing in it to copy (no files or folders)");
				at ??= new _e($);
				let { names: l, ...u } = await at.copy(t, {
					dir: a ? a.replace(/\/+$/, "") : null,
					signal: s,
					onProgress: c
				}), d = l.map((e) => `${u.path}/${e}`), f = await e, p = f ? await bt() : null, m = p ? await p.drop(f, d) : !1, h = vt(f);
				return !m && o && ({paths: d} = await at.move(u.path, l, o.replace(/\/+$/, ""))), {
					...u,
					window: h,
					accepted: m,
					paths: d
				};
			})();
		},
		async dragOver(e, t) {
			if (!Number.isFinite(e) || !Number.isFinite(t)) throw Error(`dragOver(${h(e)}, ${h(t)}): a point's clientX and clientY`);
			return vt(await _t(e, t));
		},
		dragLeave() {},
		ready() {
			f.phase("first-frame"), f.phase("ready");
		}
	};
}
function Ee(e = [], t = null) {
	let n = Array.isArray(t) ? t : Object.entries(t ?? {}).map(([e, t]) => `${e}=${t}`), r = new Set(n.map((e) => e.split("=")[0]));
	return [...e.filter((e) => !r.has(e.split("=")[0])), ...n];
}
function De(e, t = (e) => e) {
	return N(P(e, t), e.start);
}
function N(e, t) {
	if (!t) return e;
	let n = {
		...e,
		switches: { ...e.switches }
	};
	return t.args && (n.argv = t.args), t.env && (n.env = Ee(e.env, t.env)), t.cwd && (n.cwd = t.cwd), t.size && (n.size = t.size), t.mtimes !== void 0 && (n.mtimes = !!t.mtimes), t.strace && (n.switches.strace = "1", typeof t.strace == "number" && (n.switches.stracepid = String(t.strace))), t.trapstack && (n.switches.trapstack = "1"), t.filesystem && (n.filesystem = t.filesystem), t.ready && (n.ready = t.ready), t.hostx === "rootful" && (n.hostxRootful = !0), n;
}
function P(e, t) {
	let n = `pack.json${e.build ? `?v=${e.build}` : ""}`;
	if (e.kind === "wine32" || e.kind === "w3" || e.kind === "wine64") {
		let r = { ...e.params ?? {} }, i = r.lazy ?? null;
		delete r.lazy;
		let a = r.fill ?? null;
		delete r.fill;
		let o = r.identities ?? null;
		delete r.identities;
		let s = r.stateful ?? null;
		delete r.stateful;
		let c = r.pieces ?? null;
		return delete r.pieces, {
			tar: ["project/build/web/rootfs.tar"],
			exe: e.exe,
			argv: e.argv ?? [],
			env: e.env ?? [],
			cwd: e.cwd ?? "/",
			size: e.size ?? "fit",
			mtimes: !!e.mtimes,
			featuresOff: e.features_off ?? [],
			aot: r.aot ?? null,
			gl: !(e.features_off ?? []).includes("gl"),
			glLazy: e.gl_lazy ?? !0,
			d3d: !!e.d3d,
			xattrs: e.xattrs ?? null,
			tz: e.tz ?? !0,
			pack: n,
			preload: "project/build/web/units/preload.json",
			lazy: i,
			fill: a,
			identities: o,
			stateful: s,
			pieces: c,
			unitNames: Object.fromEntries((e.units ?? []).map((e) => [e.key, String(e.path ?? "").split(/[\\/]/).pop()])),
			switches: {
				...(e.units ?? []).length ? {
					cgen: "1",
					cgenurl: t("project/build/web/units")
				} : {},
				...r
			}
		};
	}
	throw e.unsupported ? Error(`gex-eject: this project has no web build: ${e.unsupported}`) : Error(`gex-eject: the build's launch file is of kind ${JSON.stringify(e.kind)}, not a Wine page's`);
}
async function F(e, t = e) {
	let n = await fetch(e, { cache: "no-cache" });
	if (!n.ok) throw Error(`${t} (${e}): ${n.status} ${n.statusText}`);
	return n.json();
}
async function I(e, { pack: t, base: n }) {
	let { files: r = {}, build: i = "" } = await t, a = new URL(e, n).href, o = r[a.startsWith(n.href) ? `/${a.slice(n.href.length).split("?")[0]}` : new URL(a).pathname];
	return o ? {
		...o,
		build: i
	} : null;
}
var Oe = "gex-pieces-v1", L = (e) => /\/pieces\/[^/]+$/.test(new URL(e).pathname.replace(/\.zst$/, ""));
function ke() {
	let e = null;
	return () => e ??= (async () => {
		try {
			return typeof caches == "object" && caches ? await caches.open(Oe) : null;
		} catch {
			return null;
		}
	})();
}
async function R(e, t, n) {
	let r = new URL(e);
	r.search = "";
	let i = await t.pieces?.();
	if (i) try {
		let e = await i.match(r.href);
		if (e?.ok) return {
			res: e,
			cached: !0,
			key: r.href,
			cache: i
		};
	} catch {}
	let a = await fetch(r.href, n);
	return a.ok && i && i.put(r.href, a.clone()).catch(() => {}), {
		res: a,
		cached: !1,
		key: r.href,
		cache: i
	};
}
async function Ae(e, t, n = {}) {
	let r = await e.pieces?.();
	if (r) try {
		let e = new Set(t.map((e) => new URL(e, location.href).pathname));
		for (let t of await r.keys()) {
			let i = new URL(t.url), a = i.pathname;
			(i.searchParams.has("c") && n[a] !== void 0 && i.searchParams.get("v") !== n[a] || !e.has(a) && !e.has(a.replace(/\.zst$/, ""))) && await r.delete(t);
		}
	} catch {}
}
var je = "gex-files-v1";
function Me() {
	let e = null;
	return () => e ??= (async () => {
		try {
			return typeof caches == "object" && caches ? await caches.open(je) : null;
		} catch {
			return null;
		}
	})();
}
async function Ne(e, t, n, r) {
	let i = new URL(e);
	i.search = `h=${t}`;
	let a = await n.files?.();
	if (a) try {
		let e = await a.match(i.href);
		if (e?.ok) return {
			res: e,
			cached: !0,
			key: i.href,
			cache: a
		};
	} catch {}
	let o = await fetch(e, r), s = o.ok && a ? a.put(i.href, o.clone()).catch(() => {}) : Promise.resolve();
	return {
		res: o,
		cached: !1,
		key: i.href,
		cache: a,
		put: s
	};
}
async function Pe(e) {
	let t = await e.files?.();
	if (!t) return;
	let { files: n = {} } = await e.pack, r = /* @__PURE__ */ new Set();
	for (let [t, i] of Object.entries(n)) i.h && r.add(`${new URL(`${t.replace(/^\//, "")}.zst`, e.base).pathname}?h=${i.h}`);
	for (let e of await t.keys()) {
		let n = new URL(e.url);
		r.has(`${n.pathname}${n.search}`) || await t.delete(e);
	}
}
var z = 32 << 20, Fe = 1 << 20, B = "/.gex-index";
function V(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = new TextDecoder(), r = /* @__PURE__ */ new Set(), i = 0, a = () => {
		let r = t.getUint32(i, !0), a = n.decode(e.subarray(i + 4, i + 4 + r));
		return i += 4 + r, a;
	};
	for (; i < e.length;) {
		let t = e[i++];
		if (t === 5) i += 20, r.add(a());
		else if (t === 6) i += 12, r.add(a());
		else if (t === 2 || t === 7) a(), r.add(a());
		else if (t === 3) i += 8, a();
		else if (t === 4) i += 4, a();
		else throw Error(`${B}: record ${t} at ${i - 1}`);
	}
	for (let e of [...r]) e.startsWith("/") || (r.delete(e), r.add(`/${e}`));
	return r;
}
function Ie(e, t, r, i, a = !1) {
	let o = [], s = /* @__PURE__ */ new Set(), c = null, l = !1, u = null, d = null, f, p = new Promise((e) => {
		f = e;
	}), m = null, h = null, g, ee = new Promise((e) => {
		g = e;
	}), _ = new n(), v = (e) => {
		let t = e.files[B];
		if (t && (delete e.files[B], delete e.modes[B], delete e.mtimes[B], !m && a && (m = t.slice(), h = V(m))), !m && (Object.keys(e.files).length || e.dirs.length) ? g(null) : m && g(m), !e.dirs.length && !Object.keys(e.files).length && !Object.keys(e.links).length && !Object.keys(e.hard).length && !Object.keys(e.mtimes).length && !Object.keys(e.xattrs).length && !Object.keys(e.modes).length) return;
		for (let t of Object.keys(e.files)) s.add(t);
		!d && e.files[i] && (d = e.files[i].slice(), f(d)), o.push(e);
		let n = c;
		c = null, n?.();
	}, y = Le(e, t, !1, r, {
		sink: (e) => {
			m && (_.skipLinks = !0), _.push(e), (!d || _.pending >= (m ? Fe : z)) && v(_.take());
		},
		restart: () => {
			_ = new n();
		}
	}).then(() => {
		_.end(), v(_.take()), l = !0;
	}, (e) => {
		u = e;
	}).finally(() => {
		d || f(null), g(m);
		let e = c;
		c = null, e?.();
	});
	async function* b() {
		for (;;) {
			if (o.length) {
				yield o.shift();
				continue;
			}
			if (u) throw u;
			if (l) return;
			await new Promise((e) => {
				c = e;
			});
		}
	}
	return {
		parts: b(),
		has: (e) => s.has(e) || !!h?.has(e),
		index: a ? ee : null,
		exe: p.then((e) => {
			if (!e && u) throw u;
			return e;
		}),
		done: y.then(() => {
			if (u) throw u;
		})
	};
}
async function H(e, t, { shared: n = !1, priority: r = "auto" } = {}) {
	let i = await I(e, t);
	if (i) return Le(e, i, n, t, { priority: r });
	let { res: a, cached: o } = L(e) ? await R(e, t, { priority: r }) : {
		res: await fetch(e, {
			cache: "no-cache",
			priority: r
		}),
		cached: !1
	};
	if (!a.ok) throw Error(`${e}: ${a.status} ${a.statusText}`);
	let s = a.headers.get("content-encoding") ? 0 : Number(a.headers.get("content-length")) || 0;
	s && t.meter?.more(s);
	let c = [], l = a.body.getReader(), u = 0;
	for (;;) {
		let { done: e, value: n } = await l.read();
		if (e) break;
		c.push(n), u += n.length;
		let r = u - Math.max(s, u - n.length);
		r > 0 && t.meter?.more(r), o ? t.meter?.cached(n.length) : t.meter?.bytes(n.length);
	}
	t.meter?.fileDone();
	let d = new Uint8Array(n ? new SharedArrayBuffer(u) : new ArrayBuffer(u)), f = 0;
	for (let e of c) d.set(e, f), f += e.length;
	return d;
}
async function Le(e, t, n, r, i = {}) {
	try {
		return await U(e, t, n, r, i);
	} catch (a) {
		if (!a?.fromCache) throw a;
		return await a.fromCache.cache.delete(a.fromCache.key).catch(() => {}), console.warn(`[app] ${e}: the cached copy is bad (${a.message}); fetching it`), i.restart?.(), U(e, t, n, r, {
			...i,
			noCache: !0
		});
	}
}
async function U(e, { size: t, zsize: n, build: r, h: i }, a, o, { into: s = null, progress: c = null, sink: l = null, priority: u = "auto", noCache: d = !1 } = {}) {
	let f = new URL(e);
	f.search = r ? `v=${r}` : "", f.pathname += ".zst";
	let p = L(f.href) ? await R(f.href, d ? {
		...o,
		pieces: null
	} : o, { priority: u }) : i ? await Ne(f.href, i, d ? {
		...o,
		files: null
	} : o, { priority: u }) : {
		res: await fetch(f.href, { priority: u }),
		cached: !1
	}, m = p.res;
	if (!m.ok) throw Error(`${f.href}: ${m.status} ${m.statusText}`);
	let h = (e) => Object.assign(Error(e), p.cached ? { fromCache: p } : {}), g = await o.zstd();
	try {
		return await W(e, f, p, g, m, {
			size: t,
			zsize: n,
			h: i,
			shared: a,
			f: o,
			into: s,
			progress: c,
			sink: l,
			bad: h
		});
	} finally {
		o.zstd.release?.();
	}
}
async function W(e, t, n, r, i, { size: a, zsize: o, h: s, shared: c, f: l, into: u, progress: d, sink: f, bad: p }) {
	let m = f ? null : new Uint8Array(u ?? (c ? new SharedArrayBuffer(a) : new ArrayBuffer(a))), h = f && s ? new b() : null, g = 0, ee = (t) => {
		if (g + t.length > a) throw Error(`${e}: longer than its ${a} bytes`);
		h?.update(t), f ? f(t) : m.set(t, g), g += t.length;
	}, _ = r.stream(), v = 0, y = i.body.getReader();
	try {
		for (;;) {
			let { done: e, value: t } = await y.read();
			if (e) break;
			_.push(t, ee), d?.(g), v += t.length, n.cached ? (l.state.cached = (l.state.cached ?? 0) + t.length, l.meter?.cached(t.length)) : (l.state.downloaded = (l.state.downloaded ?? 0) + t.length, l.meter?.bytes(t.length));
		}
	} catch (e) {
		throw n.cached ? p(e?.message ?? String(e)) : e;
	} finally {
		_.end();
	}
	if (l.meter?.fileDone(), v !== o) throw p(`${t.href}: ${v} of ${o} bytes`);
	if (g !== a) throw p(`${e}: decoded ${g} of ${a} bytes`);
	if (s && (h || globalThis.crypto?.subtle)) {
		let t = h ? h.digest() : new Uint8Array(await crypto.subtle.digest("SHA-256", m.buffer instanceof ArrayBuffer ? m.subarray(0, g) : m.slice(0, g))), n = Array.from(t.subarray(0, 8), (e) => e.toString(16).padStart(2, "0")).join("");
		if (n !== s) throw p(`${e}: its content's hash is ${n}, not pack.json's ${s}`);
	}
	return m;
}
async function Re(e, n, r) {
	let i = [], a = !1, o = 0, s = async () => {
		for (; o < e.length;) {
			let [s, c, l] = e[o++], u = r(c);
			try {
				if (s.startsWith("tar:")) {
					let e = new Set(l?.demand ?? []), r = !!l?.open && !l?.modules, o = (await H(u, n, { shared: r })).buffer, s = t(o), c = [];
					for (let [t, a] of Object.entries(s.files)) {
						let o = t.replace(/^\/+/, "");
						if (o.endsWith("/c.wasm") && !e.has(o.slice(0, -7))) {
							c.push(WebAssembly.compile(a).then((e) => (n.meter?.compiled(), [`cgen:${o.slice(0, -7)}`, e])));
							continue;
						}
						if (r) {
							i.push([`file:${o}`, a]);
							continue;
						}
						let s = new Uint8Array(typeof SharedArrayBuffer == "function" ? new SharedArrayBuffer(a.byteLength) : new ArrayBuffer(a.byteLength));
						s.set(a), i.push([`file:${o}`, s]);
					}
					i.push(...await Promise.all(c)), l?.open || (a = !0), !r && !(typeof SharedArrayBuffer == "function" && o instanceof SharedArrayBuffer) && o.transfer?.(0);
					continue;
				}
				if (s.startsWith("file:")) {
					if (await I(u, n)) {
						i.push([s, await H(u, n, { shared: !0 })]);
						continue;
					}
					let e = new Uint8Array(await (await fetch(u)).arrayBuffer());
					n.meter?.fileDone();
					let t = new Uint8Array(new SharedArrayBuffer(e.byteLength));
					t.set(e), i.push([s, t]);
					continue;
				}
				if (await I(u, n)) i.push([s, await WebAssembly.compile(await H(u, n))]);
				else {
					let e = fetch(u);
					e.then(() => n.meter?.fileDone(), () => {}), i.push([s, await WebAssembly.compileStreaming(e)]);
				}
				n.meter?.compiled();
			} catch (e) {
				console.warn(`[app] preload ${u}: ${e?.message ?? e}`);
			}
		}
	};
	return await Promise.all([
		s(),
		s(),
		s(),
		s()
	]), a && i.push(["closed", !0]), i;
}
//#endregion
export { De as fromLaunch, x as n, Ce as start, oe as t };
