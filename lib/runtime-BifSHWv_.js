import { n as e, r as t } from "./rolldown-runtime-B0aSnxlc.js";
import { i as n } from "./single-DQLSmT-y.js";
import { a as r, o as i } from "./lazy-fetch-CfyY8TwI.js";
import { i as a, n as o, r as s, t as c } from "./log-Cw3wrOtA.js";
import { n as l } from "./options-BTi7mfW6.js";
import { i as u, n as d, r as f, t as p } from "./page-env-D1b6oneQ.js";
//#region ../../hosts/browser/js/fork-transfer.mjs
function m(e) {
	let t = [], n = (e) => {
		if (!ArrayBuffer.isView(e)) return;
		let n = e.buffer;
		!(n instanceof ArrayBuffer) || t.includes(n) || t.push(n);
	};
	for (let t of e?.image ?? []) n(t?.bytes);
	return n(e?.vmaBlob), n(e?.fds), n(e?.pages), n(e?.shared), t;
}
//#endregion
//#region ../../hosts/browser/js/usd-clock.mjs
var h = globalThis.performance;
BigInt(Math.round(h.timeOrigin * 1e3)) * 1000n;
var g = () => !!globalThis.navigator?.storage?.getDirectory, _ = () => typeof process < "u" ? process.env?.GEX_XCACHE_DIR : void 0;
async function v(e) {
	try {
		if (g()) {
			let t = await (await navigator.storage.getDirectory()).getFileHandle(e);
			return new Uint8Array(await (await t.getFile()).arrayBuffer());
		}
		let n = _();
		if (n) {
			let r = await import("./__vite-browser-external-BApYF4Nn.js").then((e) => /* @__PURE__ */ t(e.default, 1));
			return new Uint8Array(await r.readFile(`${n}/${e}`));
		}
	} catch {}
	return null;
}
function y(...e) {
	let t = 2166136261, n = 1523705862;
	for (let r of e) {
		let e = r instanceof Uint8Array ? r : new TextEncoder().encode(String(r)), i = e.byteOffset % 4 ? 0 : e.length >>> 2, a = new Uint32Array(e.buffer, e.byteOffset, i);
		for (let e = 0; e < i; e++) t = Math.imul(t ^ a[e], 16777619), n = Math.imul(n ^ a[e] ^ n >>> 15, 739982445);
		for (let r = i * 4; r < e.length; r++) t = Math.imul(t ^ e[r], 16777619), n = Math.imul(n ^ e[r], 739982445);
		t = Math.imul(t ^ e.length, 16777619);
	}
	return (t >>> 0).toString(16).padStart(8, "0") + (n >>> 0).toString(16).padStart(8, "0");
}
var b = 1 << 30;
function x() {
	try {
		return new Int32Array(new SharedArrayBuffer(8));
	} catch {
		return;
	}
}
function S(e) {
	return e ? Atomics.load(e, 0) & -1073741825 : 0;
}
var C = (e) => new Promise((t) => setTimeout(t, e));
//#endregion
//#region ../../hosts/browser/js/host.mjs
function w(e) {
	if (!o("debug")) return;
	let t = typeof process < "u" ? process.stderr : null;
	t?.write ? t.write(`${e}\n`) : console.debug(e);
}
var T = globalThis.performance;
function E(e) {
	if (s()) return;
	let t = typeof process < "u" ? process.getBuiltinModule?.("fs") : null;
	if (t?.writeSync) try {
		t.writeSync(2, `${e}\n`);
		return;
	} catch {}
	console.info(e);
}
var D = !!(globalThis.GEX_MEMORIES || globalThis.process?.env?.GEX_MEMORIES || typeof location < "u" && new URLSearchParams(location.search).get("memories") === "1");
function ee(e) {
	D && globalThis.__gexMemories?.delete(Number(String(e).split(":")[0]));
}
var te = /* @__PURE__ */ new Set(), O = null;
function ne(e) {
	if (!e || e.kind !== "module" && e.kind !== "unit" || !e.path) return;
	let t = String(e.path).replace(/^wasm(dll|prog):/, "");
	te.has(t) || (te.add(t), a() && E(`[gex] loaded ${t}${e.kind === "unit" ? e.hit ? " (with its unit)" : " (no unit)" : ""}`));
}
function k() {
	O || typeof BroadcastChannel != "function" || (O = new BroadcastChannel("gex-fetch"), O.unref?.(), O.onmessage = (e) => ne(e.data?.status));
}
function re(e, t) {
	ne(e?.status), ae(e, t), k();
	try {
		O?.postMessage(e);
	} catch {}
}
var ie = 1e4, A = /* @__PURE__ */ new Map(), j = /* @__PURE__ */ new Map(), M = null;
function ae(e, t) {
	if (!(!e?.id || e.phase !== "start" && e.phase !== "end")) {
		if (e.phase === "end") {
			let t = A.get(e.id);
			if (A.delete(e.id), t?.said) E(`[gex] pid ${t.pid}: done waiting on ${t.what} after ${((performance.now() - t.t0) / 1e3).toFixed(1)} s`);
			else if (t) {
				let e = j.get(t.pid) ?? {
					n: 0,
					ms: 0,
					from: t.t0
				};
				e.n++, e.ms += performance.now() - t.t0, e.last = t.what, j.set(t.pid, e), e.ms >= ie && (E(`[gex] pid ${t.pid}: ${e.n} fetches waited ${(e.ms / 1e3).toFixed(1)} s in the last ${((performance.now() - e.from) / 1e3).toFixed(0)} s (the last ${e.last})`), j.delete(t.pid));
			}
		} else A.set(e.id, {
			what: e.what,
			owner: e.owner,
			pid: t ?? "?",
			t0: performance.now(),
			said: !1
		});
		(A.size || j.size) && !M && (M = setInterval(() => {
			let e = performance.now();
			for (let [t, n] of j) e - n.from > 6e4 && j.delete(t);
			for (let t of A.values()) t.said || e - t.t0 < ie || (t.said = !0, E(`[gex] pid ${t.pid}${t.owner ? ` (${t.owner})` : ""}: waiting ${((e - t.t0) / 1e3).toFixed(0)} s on ${t.what}`));
			!A.size && !j.size && (clearInterval(M), M = null);
		}, 2e3), M.unref?.());
	}
}
function oe(e, t, n) {
	let r = n?.message ?? (n?.type === "messageerror" ? "a message that could not be read" : String(n)), i = n?.filename ? ` (${n.filename}:${n.lineno ?? "?"}:${n.colno ?? "?"})` : "";
	console.error(`[gex] pid ${e} (${t} Worker): failed: ${r}${i}`);
}
function N(e) {
	try {
		globalThis.GEX_ON_CRASH?.(e);
	} catch {}
}
var P = Symbol("gex.early"), F = Symbol("gex.pooled"), I = Symbol("gex.stackKey"), se = Symbol("gex.ready"), ce = Symbol("gex.listening");
function L(e, t) {
	let n = e?.gexName;
	if (!n) return;
	let r = globalThis.__gexWorkers ??= /* @__PURE__ */ new Map(), i = r.get(n);
	i ? i.push(String(t)) : r.set(n, [String(t)]);
}
var le = Symbol("gex.reuses"), ue = 256, de = 2, fe = 1e3, pe = 6e4, me = 6e4, he = 4, ge = 8, _e = 200, ve = 5e3, ye = 2, be = 4, xe = 2e3, Se = Symbol("gex.threadsRun"), Ce = !!globalThis.process?.env?.GEX_TEST_FORK_RECORDS, we = 768 << 20, Te = 15e3;
function Ee(e) {
	if (e?.extent !== void 0) return e.extent;
	let t = 0;
	for (let n of e?.image ?? []) t = Math.max(t, n.end ?? 0, n.at + (n.len ?? n.bytes?.byteLength ?? 0));
	return t;
}
var De = 1024, Oe = 1024 << 20, ke = 4096, Ae = 4096, je = 4096, Me = 16384, Ne = 256 << 20, Pe = 256 << 20, Fe = 512, R = (e) => Number(String(e).replace(/^u:/, "").split(":")[0]) || 0, Ie = (e) => Number(String(e).split(":")[1]) || 0;
function Le(e) {
	return e.length;
}
var Re = "a restored session takes no snapshot: a new one comes from a fresh boot that records";
function ze(e, t = null) {
	let n = 65536, r = e.byteLength, i = new Int32Array(e, 0, r >>> 2), a = [];
	for (let e = 0; e < r; e += n) {
		if (t?.has(e)) continue;
		let r = !0;
		for (let t = e >>> 2, a = e + n >>> 2; t < a; t++) if (i[t] !== 0) {
			r = !1;
			break;
		}
		if (r) continue;
		let o = a.at(-1);
		o && o[0] + o[1] === e ? o[1] += n : a.push([e, n]);
	}
	return {
		length: r,
		runs: a.map(([t, n]) => [t, new Uint8Array(e, t, n).slice()])
	};
}
function Be() {
	return String(BigInt(Math.round(performance.timeOrigin * 1e3)) * 1000n + BigInt(Math.round(performance.now() * 1e6)));
}
function Ve(e, t, n = null) {
	let r = new Uint8Array(e.buffer);
	if (!t.runs) r.set(t);
	else for (let [e, n] of t.runs) r.set(n, e);
	for (let [e, i, a, o] of t.refs ?? []) {
		let [s, c] = t.sources[a], l = n?.read(s, c, o, i);
		if (!l || l.length !== i) throw Error(`restore: ${c} has no ${i} bytes at ${o} (the snapshot's source)`);
		r.set(l, e);
	}
}
var He = globalThis.Buffer ? (e, t) => globalThis.Buffer.from(e.buffer, e.byteOffset, e.length).equals(globalThis.Buffer.from(t.buffer, t.byteOffset, t.length)) : (e, t) => {
	if (e.length !== t.length) return !1;
	let n = e.length >>> 2;
	if ((e.byteOffset | t.byteOffset) & 3) {
		for (let n = 0; n < e.length; n++) if (e[n] !== t[n]) return !1;
		return !0;
	}
	let r = new Int32Array(e.buffer, e.byteOffset, n), i = new Int32Array(t.buffer, t.byteOffset, n);
	for (let e = 0; e < n; e++) if (r[e] !== i[e]) return !1;
	for (let r = n << 2; r < e.length; r++) if (e[r] !== t[r]) return !1;
	return !0;
};
function Ue(e, t) {
	if (!t) return [];
	let n = new Int32Array(e), r = t >>> 2;
	if (Atomics.load(n, r + 1) !== 1) return [];
	let i = n[r + 2] >>> 0, a = n[r + 3] >>> 0;
	return new TextDecoder().decode(new Uint8Array(e, i, a).slice()).split("\n").filter(Boolean).map((e) => {
		let [t, n, r, i, ...a] = e.split(" ");
		return [
			Number(t),
			Number(n),
			Number(r),
			Number(i),
			a.join(" ")
		];
	});
}
function We(e, t, n) {
	let r = 65536, i = /* @__PURE__ */ new Set(), a = [], o = /* @__PURE__ */ new Map(), s = [], c = /* @__PURE__ */ new Set();
	if (!n) return {
		skip: i,
		refs: [],
		sources: a
	};
	for (let [l, u, d, f, p] of t) {
		if (c.has(u)) continue;
		let t = Math.ceil(u / r) * r, m = Math.floor((u + d) / r) * r;
		if (t >= m) continue;
		let h = null;
		try {
			h = n.read(l, p, f + (t - u), m - t);
		} catch {
			h = null;
		}
		if (!h || h.length !== m - t) continue;
		c.add(u);
		let g = o.get(`${l} ${p}`);
		for (let n = t; n < m; n += r) i.has(n) || !He(new Uint8Array(e, n, r), h.subarray(n - t, n - t + r)) || (g === void 0 && (g = a.length, a.push([l, p]), o.set(`${l} ${p}`, g)), i.add(n), s.push([
			n,
			g,
			f + (n - u)
		]));
	}
	s.sort((e, t) => e[0] - t[0]);
	let l = [];
	for (let [e, t, n] of s) {
		let i = l.at(-1);
		i && i[0] + i[1] === e && i[2] === t && i[3] + i[1] === n ? i[1] += r : l.push([
			e,
			r,
			t,
			n
		]);
	}
	return {
		skip: i,
		refs: l,
		sources: a
	};
}
var Ge = class {
	#e;
	#t;
	#n;
	#r;
	#i;
	#a;
	#o = null;
	#s = null;
	#c = null;
	#l = null;
	#u = 0;
	#d = 0;
	#f = !1;
	#p = /* @__PURE__ */ new Map();
	#m = /* @__PURE__ */ new WeakMap();
	#h(e) {
		if (typeof SharedArrayBuffer > "u") return;
		let t = new Int32Array(new SharedArrayBuffer(4));
		return this.#m.set(e, t), t.buffer;
	}
	#g = null;
	#_ = 0;
	#v = /* @__PURE__ */ new Map();
	#y = null;
	#b() {
		if (!(typeof SharedArrayBuffer > "u")) return this.#g ??= new Int32Array(new SharedArrayBuffer(4)), this.#g.buffer;
	}
	#x(e, t) {
		if (typeof e != "number") {
			t();
			return;
		}
		this.#v.set(e, t), this.#S();
	}
	#S() {
		let e = !1;
		for (let t; t = this.#v.get(this.#_);) this.#v.delete(this.#_), this.#_ = this.#_ + 1 | 0, t(), e = !0;
		e && this.#y && (clearTimeout(this.#y), this.#y = null), !(!this.#v.size || this.#y) && (this.#y = setTimeout(() => {
			if (this.#y = null, !this.#v.size) return;
			let e = null;
			for (let t of this.#v.keys()) (e === null || (t - this.#_ | 0) < (e - this.#_ | 0)) && (e = t);
			let t = e - this.#_ | 0;
			c("output") && console.warn(`[output] writes ${this.#_}..${e - 1 | 0} never came in ${_e} ms (${t} lost); ${this.#v.size} held go on`), t > 0 && (this.#_ = e), this.#S();
		}, _e), this.#y.unref?.());
	}
	#C;
	#w;
	#T;
	#E;
	#D;
	#O;
	#k = /* @__PURE__ */ new Map();
	#A = null;
	#j = typeof SharedArrayBuffer == "function" ? new Int32Array(new SharedArrayBuffer(4)) : null;
	#M = /* @__PURE__ */ new Map();
	#N = null;
	#P = 0;
	#F = /* @__PURE__ */ new Map();
	#I = /* @__PURE__ */ new Map();
	#L = /* @__PURE__ */ new Map();
	#R = 0;
	#z = /* @__PURE__ */ new Map();
	#B = /* @__PURE__ */ new Map();
	#V = /* @__PURE__ */ new Map();
	#H = /* @__PURE__ */ new Map();
	#U = null;
	#W = /* @__PURE__ */ new Map();
	#G = null;
	#K() {
		if (!this.#W.size || typeof SharedArrayBuffer != "function") return;
		if (this.#G?.n === this.#W.size) return this.#G.pack;
		let e = 0;
		for (let t of this.#W.values()) e += t?.byteLength ?? 0;
		let t = new SharedArrayBuffer(Math.max(1, e)), n = new Uint8Array(t), r = [], i = 0;
		for (let [e, t] of this.#W) {
			if (!t) {
				r.push([
					e,
					0,
					-1
				]);
				continue;
			}
			n.set(t, i), r.push([
				e,
				i,
				t.byteLength
			]), i += t.byteLength;
		}
		return this.#G = {
			n: this.#W.size,
			pack: {
				buf: t,
				index: r
			}
		}, this.#G.pack;
	}
	#q() {
		this.#J++;
		let e = T.now();
		if (e < this.#Y) return;
		this.#Y = e + 6e4;
		let t = 0, n = 0;
		for (let e of this.#F.values()) t += e.size, n += e.bytes ?? 0;
		console.warn(`[host] relay holds ${t} process modules (${(n / 1048576).toFixed(0)} MiB), ${this.#I.size} programs, ${this.#L.size} units (${(this.#R / 1048576).toFixed(0)} MiB); ${this.#J} handed to it so far`);
	}
	#J = 0;
	#Y = 0;
	#X(e, t, n = null) {
		let r = t ? [...this.#F.get(String(e).split(":")[0])?.entries() ?? []] : [], i = [
			...this.#I.entries(),
			...this.#L.entries(),
			...this.#z.entries(),
			...this.#B.entries(),
			...this.#V.entries()
		], a = n?.[F];
		return [...r, ...a ? i.filter(([e]) => !a.has(e)) : i];
	}
	#Z(e) {
		let t = [
			...this.#I.entries(),
			...this.#L.entries(),
			...this.#z.entries(),
			...this.#B.entries(),
			...this.#V.entries()
		];
		e[F] = new Set(t.map(([e]) => e)), t.length && e.postMessage({
			kind: "pooledModules",
			entries: t
		});
	}
	#Q(e) {
		if (!this.#r || !this.#me || !this.#i?.shared || e[I]) return;
		let t = `pool:${++this.#$}`, n;
		try {
			n = this.#Je(t);
		} catch {
			return;
		}
		e[I] = t, this.#De().then((t) => e.postMessage({
			kind: "preattach",
			shim: t,
			guest: this.#n,
			kernel: this.#r,
			kernelStack: n,
			shared: !0,
			mem64: !!this.#i?.mem64,
			pageFlavours: this.#ke(),
			otherGate: this.#c?.buffer,
			otherLoad: this.#Ne()
		}));
	}
	#$ = 0;
	#ee() {
		if (this.#ve.some((e) => e[I] !== void 0)) return;
		let e = this.#ve.find((e) => e[se]);
		e && this.#Q(e);
	}
	#te(e, t) {
		let n = e[I];
		if (n === void 0) return this.#Je(t);
		delete e[I];
		let r = this.#Ee.get(n);
		return this.#Ee.delete(n), this.#Ee.set(t, r), this.#me.area + r * this.#me.size;
	}
	#ne(e, t, n, r) {
		if (!this.#z.has(e)) for (this.#z.set(e, t), this.#re(e, t, r, n), this.#ie(e, t); this.#z.size > je;) this.#z.delete(this.#z.keys().next().value);
	}
	#re(e, t, n, r = null) {
		for (let [i, a] of this.#k) a !== r && String(i).split(":")[0] === n && a.postMessage({
			kind: "sharedModule",
			key: e,
			mod: t
		});
	}
	#ie(e, t) {
		for (let n of this.#ve) !n[F] || n[F].has(e) || (n[F].add(e), n.postMessage({
			kind: "pooledModules",
			entries: [[e, t]]
		}));
	}
	#ae = /* @__PURE__ */ new Map();
	#oe = /* @__PURE__ */ new Map();
	#se = 0;
	#ce = /* @__PURE__ */ new WeakMap();
	#le = [];
	#ue = 0;
	#de = /* @__PURE__ */ new Map();
	#fe = /* @__PURE__ */ new Map();
	#pe = /* @__PURE__ */ new Map();
	#me = null;
	#he = 0;
	#ge = [];
	#_e = null;
	#ve = [];
	#ye = 3;
	#be = [];
	#xe = null;
	#Se = /* @__PURE__ */ new Map();
	#Ce(e) {
		let t = this.#Se.get(e);
		t && (this.#Se.delete(e), setTimeout(() => {
			globalThis.gc?.(), console.error(`[test] pid ${e}: fork record ${t.deref() ? "kept" : "released"} while it runs`);
		}, 500));
	}
	#we = 0;
	#Te = 0;
	#Ee = /* @__PURE__ */ new Map();
	constructor({ makeWorker: e, shim: t, guest: n, kernel: r = null, extra: i = {}, onOutput: a = () => {}, onFork: o = () => {}, onExit: s = () => {}, readStdin: c = null, onMessage: l = () => {}, other: u = null, unitModule: d = null, onNote: f = null }) {
		this.#a = u, typeof u == "function" && typeof SharedArrayBuffer == "function" && (this.#c = new Int32Array(new SharedArrayBuffer(4))), this.#U = d, this.#e = e, this.#t = t, this.#n = n, this.#r = r, this.#Re = r ? x() : void 0, this.#C = a, this.#w = o, this.#T = s, this.#E = c, this.#i = i, this.#D = l, this.#O = f;
	}
	#De() {
		return this.#t instanceof WebAssembly.Module ? Promise.resolve(this.#t) : (this.#_e ??= WebAssembly.compile(this.#t).then((e) => this.#t = e), this.#_e);
	}
	#Oe(e) {
		return this.#p.get(Number(String(e).split(":")[0])) ?? !!this.#i?.mem64;
	}
	#ke() {
		return !!this.#i?.mem64 | (this.#a && this.#r ? 2 : 0);
	}
	#Ae(e) {
		return this.#Oe(e) !== !!this.#i?.mem64;
	}
	async #je(e) {
		let t = this.#Oe(e);
		if (!this.#Ae(e)) return {
			shim: await this.#De(),
			guest: this.#n,
			kernel: this.#r ?? void 0,
			mem64: t
		};
		let n = await this.#Me();
		if (!n) throw Error(`process ${e} needs a ${t ? "64" : "32"}-bit memory, which this page does not run`);
		return {
			shim: await this.#o,
			guest: n.guest,
			kernel: this.#r ? {
				...this.#r,
				module: n.kernel
			} : void 0,
			mem64: t
		};
	}
	#Me() {
		if (!this.#s && this.#l) {
			if (performance.now() < this.#u) return this.#Pe(-2), Promise.reject(this.#l);
			this.#l = null;
		}
		if (this.#s) return this.#s.then((e) => this.#Pe(e ? 1 : -2), () => {}), this.#s;
		let e = (async () => {
			let e = typeof this.#a == "function" ? await this.#a() : this.#a;
			return e && (this.#o ??= e.shim instanceof WebAssembly.Module ? Promise.resolve(e.shim) : WebAssembly.compile(e.shim)), e && await this.#o, e;
		})();
		return this.#s = e, this.#c && Atomics.store(this.#c, 0, 2), e.then((e) => {
			this.#d = 0, this.#Pe(e ? 1 : -2);
		}, (e) => {
			this.#s = null, this.#o = null, this.#l = e, this.#d = Math.min(Math.max(this.#d * 2, fe), pe), this.#u = performance.now() + this.#d, this.#f || (this.#f = !0, console.error(`gex: the other memory flavour's runtime could not be loaded, so no program that needs it runs until a later try gets it: ${e?.message ?? e}`)), this.#Pe(-2);
		}), e;
	}
	#Ne() {}
	#Pe(e) {
		this.#c && (Atomics.store(this.#c, 0, e), Atomics.notify(this.#c, 0));
	}
	get forked() {
		return this.#P;
	}
	get threads() {
		return this.#se;
	}
	get pids() {
		return [...this.#k.keys()];
	}
	useKernelStacks(e) {
		this.#me || (this.#me = e, this.#ee());
	}
	spawnExec({ pid: e, exec: t, fds: n, cwd: r = "/", wasmImage: i = null, opts: a = {} }) {
		this.#p.delete(e);
		let o = {
			pid: e,
			ctx: 4096n,
			pc: 0n,
			sp: 0n,
			tls: 0n,
			compat: 0,
			wasm32: 0n,
			brk: 0n,
			windowsSpace: 0,
			image: [],
			vmaBlob: null,
			slots: 0,
			pages: null,
			shared: null,
			modules: [],
			opts: a,
			exec: t,
			wasmImage: i,
			fds: n,
			cwd: r,
			state: /* @__PURE__ */ new Uint8Array(),
			exe: null,
			page: !0
		};
		return this.#Be(e, {
			kind: "adopt",
			child: o
		});
	}
	async start({ elf: e, files: t = {}, args: n = [], opts: r = {}, transfer: i = [] }) {
		k();
		let o = [r.argv0, ...n].filter((e) => typeof e == "string" && e).join(" ");
		a() && E(`[gex] pid 1: start ${o.length > 200 ? `${o.slice(0, 200)}...` : o || "(program)"}`);
		let s = await this.#Be(1, {
			kind: "run",
			elf: e,
			files: t,
			args: n,
			opts: r,
			transfer: i
		});
		return await this.stop(), s;
	}
	pushStdin(e) {
		this.#N?.postMessage({
			kind: "stdin",
			bytes: e
		});
	}
	endStdin() {
		this.#N?.postMessage({ kind: "eof" });
	}
	resize(e, t) {
		for (let n of this.#k.values()) n.postMessage({
			kind: "winsize",
			rows: e,
			cols: t
		});
	}
	async snapshot({ timeout: e = 1e4, resume: t = !0, sources: n = null } = {}) {
		if (this.#Ie) return {
			refused: Re,
			stopMs: 0
		};
		let r = this.#me;
		if (!this.#r?.memory || !r?.snapWord) throw Error("snapshot: no global kernel with a snapshot word");
		let i = this.#le.splice(0);
		for (let e of i) this.#rt(e);
		let a = performance.now();
		for (; i.some((e) => this.#k.has(e.ref.key)) && performance.now() - a < e;) await new Promise((e) => setTimeout(e, 10));
		if (this.#M.size) return {
			refused: `still starting: ${[...this.#M.keys()].join(" ")}`,
			stopMs: 0
		};
		let o = [...this.#k.keys()].map(String), s = /* @__PURE__ */ new Map(), c = new Int32Array(this.#r.memory.buffer), l = () => {
			let e = r.wsAddr >>> 2;
			for (let t = 0; t < r.wsCount; t++) Atomics.add(c, e + t, 1), Atomics.notify(c, e + t);
		}, u = performance.now(), d, f = new Promise((t) => {
			this.#Fe = {
				parked: s,
				check: () => {
					o.every((e) => s.has(e)) && t(!0);
				}
			}, d = setTimeout(() => t(!1), e);
		});
		Atomics.store(c, r.snapWord >>> 2, 1), l(), this.#Fe.check();
		let p = await f, m = Be();
		clearTimeout(d), this.#Fe = null;
		let h = performance.now() - u, g = () => {
			if (r.extents) for (let e = 0; e < 4; e++) Atomics.store(c, (r.extents >>> 2) + e, 0);
			Atomics.store(c, r.snapWord >>> 2, 0), Atomics.notify(c, r.snapWord >>> 2), l();
		};
		if (!p) return g(), {
			refused: `not stopped: ${o.filter((e) => !s.has(e)).join(" ")}`,
			stopMs: h
		};
		let _ = this.#r.memory.buffer, v = We(_, Ue(_, r.extents), n), y = ze(_, v.skip);
		y.refs = v.refs, y.sources = v.sources;
		for (let [e, t] of y.runs) {
			let n = new DataView(t.buffer);
			if (r.snapWord >= e && r.snapWord < e + t.length && n.setInt32(r.snapWord - e, 0, !0), r.extents) for (let i = 0; i < 16; i += 4) r.extents + i >= e && r.extents + i < e + t.length && n.setInt32(r.extents + i - e, 0, !0);
		}
		let b = /* @__PURE__ */ new Map(), x = /* @__PURE__ */ new Map(), S = {}, C = [];
		for (let e of o) {
			let t = s.get(e), n = Number(e.split(":")[0]);
			if (!b.has(n) && (b.set(n, ze(t.memory.buffer)), S[n] = t.maxPages, t.moduleStore)) {
				let e = Number(Atomics.load(new BigInt64Array(t.moduleStore, 0, 1), 0));
				x.set(n, new Uint8Array(t.moduleStore, 0, e).slice());
			}
			C.push({
				key: e,
				pid: n,
				tid: t.tid,
				pc: t.entry,
				sp: t.start,
				main: !e.includes(":")
			});
		}
		let w = {
			version: 1,
			stacks: { ...r },
			threads: C,
			maxPages: S,
			flavourOf: [...this.#p],
			at: m,
			bundle: y.refs.length ? n.id ?? null : null,
			door: this.#A ? {
				...this.#A,
				memory: void 0,
				module: void 0
			} : null
		}, T = performance.now() - u - h;
		return t ? g() : this.stop(), {
			kernel: y,
			memories: b,
			stores: x,
			meta: w,
			stopMs: h,
			copyMs: T
		};
	}
	#Fe = null;
	get snapshotAllowed() {
		return !this.#Ie;
	}
	#Ie = !1;
	async restore({ kernel: e, memories: t, stores: n = /* @__PURE__ */ new Map(), meta: r }, { onRunning: a, sources: o = null } = {}) {
		let s = performance.now();
		if (this.#Ie = !0, k(), !this.#r?.memory) throw Error("restore: no global kernel");
		if (e.refs?.length && (!o || (o.id ?? null) !== r.bundle)) throw Error(`restore: the snapshot's pages are by reference to bundle ${r.bundle}, and this session's is ${o?.id ?? "none"}`);
		let c = this.#r.memory, l = Math.ceil((Le(e) - c.buffer.byteLength) / 65536);
		l > 0 && c.grow(l), Ve(c, e, o);
		let u = new Int32Array(c.buffer), d = r.stacks.snapWord >>> 2;
		Atomics.store(u, d, 1), this.#me = r.stacks;
		for (let [e, t] of r.flavourOf ?? []) this.#p.set(e, t);
		E(`[gex] restore: ${r.threads.length} threads of ${t.size} processes`);
		let f = /* @__PURE__ */ new Map();
		for (let e of r.threads) f.has(e.pid) || f.set(e.pid, []), f.get(e.pid).push(e);
		let p = null, m = [], h = [...f].sort(([e], [t]) => (t === r.door?.pid) - (e === r.door?.pid));
		for (let [e, a] of h) {
			let o = t.get(e), s = i({
				initial: Le(o) / 65536,
				maximum: r.maxPages[e],
				shared: !0
			}, "a restored process memory", this.#r?.spare);
			Ve(s, o);
			let c, l = n.get(e);
			l && (c = new SharedArrayBuffer(Math.max(1 << 20, l.length), { maxByteLength: 4294967296 }), new Uint8Array(c).set(l)), D && (globalThis.__gexMemories ??= /* @__PURE__ */ new Map()).set(e, s);
			let u = a.find((e) => e.main);
			if (!u) throw Error(`restore: pid ${e} has no first thread`);
			let d = (t, n, r) => {
				let i, o = new Promise((e) => {
					i = e;
				});
				return this.#Le.set(t.key, i), {
					attached: o,
					done: this.#Be(t.main ? e : t.key, {
						kind: "thread",
						tid: t.tid,
						memory: s,
						moduleStore: c,
						ctx: 0n,
						pc: BigInt(t.pc),
						snap: {
							pc: t.pc,
							sp: t.sp,
							door: r
						},
						snapMain: t.main || void 0,
						snapThreads: a.length,
						snapReset: n || void 0
					})
				};
			}, f = d(u, !0, e === r.door?.pid ? r.door.area : void 0);
			e === 1 ? p = f.done : f.done.catch((t) => console.error(`[gex] restore: pid ${e}: ${t?.message ?? t}`)), await f.attached;
			for (let e of a) e !== u && m.push(d(e, !1).attached);
		}
		if (!p) throw Error("restore: no pid 1");
		Promise.all(m).then(() => {
			let e = r.at ? BigInt(Be()) - BigInt(r.at) : 0n;
			e > 0n && r.stacks.monoHeld && Atomics.add(new BigUint64Array(c.buffer), r.stacks.monoHeld >>> 3, e), Atomics.store(u, d, 0), Atomics.notify(u, d), a?.(performance.now() - s);
		});
		let g = await p;
		return this.stop(), g;
	}
	#Le = /* @__PURE__ */ new Map();
	stop() {
		let e = this.#Re;
		return e && Atomics.or(e, 0, b), S(e) ? (async () => {
			let t = performance.now();
			for (; S(e) && performance.now() - t < me;) await C(5);
			S(e) && console.log(`[gex] xcache: a save still under way after ${me / 1e3} s; stopping anyway`), this.#ze();
		})() : (this.#ze(), Promise.resolve());
	}
	#Re;
	#ze() {
		clearTimeout(this.#xe), this.#be.length = 0;
		for (let e of this.#k.values()) e.terminate();
		this.#k.clear();
		for (let e of this.#ve) e.terminate();
		this.#ve = [], this.#ct?.terminate(), this.#ct = null, this.#lt.clear(), this.#Re && this.#Re.fill(0);
	}
	#Be(e, t) {
		return this.#ae.set(e, performance.now()), new Promise((n, r) => {
			let i = this.#Ae(e) ? this.#e() : this.#Ve(t.kind === "adopt" && !!t.child?.exec);
			this.#k.set(e, i), L(i, e), e === 1 && (this.#N = i);
			let a = (t) => this.#pt(e, i, t.data, n, r), o = (t) => this.#pt(e, i, t, n, r);
			i.addEventListener?.("message", a), i.on?.("message", o);
			let s = (t) => {
				oe(e, "process", t), this.#k.delete(e), r(t instanceof Error ? t : Error(t?.message ?? String(t)));
			};
			i.addEventListener?.("error", s), i.on?.("error", s), i.addEventListener?.("messageerror", s), i[ce] = {
				onEvent: a,
				onMsg: o,
				fail: s
			}, this.#M.set(e, {
				...t,
				pid: e
			});
			let c = t.kind;
			if (t = null, this.#i?.debugExit) {
				let e = 0;
				for (let t of this.#M.values()) for (let n of t.image ?? []) e += n.bytes?.byteLength ?? 0;
				console.error(`[pending] ${this.#M.size} records holding ${e} bytes`);
			}
			w(`[host] pid ${e}: worker taken, ${c} held for ready`);
			let l = i[P];
			if (l) {
				delete i[P], i.removeEventListener?.("message", l.buf), i.off?.("message", l.buf);
				for (let t of l.early) this.#pt(e, i, t, n, r);
			}
		});
	}
	#Ve(e = !1) {
		let t = this.#ve.findIndex((t) => t[I] !== void 0 === e);
		t < 0 && this.#ve.length && (t = 0);
		let n = t < 0 ? null : this.#ve.splice(t, 1)[0];
		n && this.#Te++;
		let r = n ?? this.#e();
		return this.#He(), this.#ee(), r;
	}
	#He() {
		if (!(this.#ve.length >= this.#ye)) try {
			let e = this.#e();
			this.#Ue(e, !1), this.#we++;
		} catch {}
	}
	#Ue(e, t) {
		let n = [], r = !t;
		e[se] = !1;
		let i = (i) => {
			let a = i && i.data !== void 0 ? i.data : i;
			a?.kind === "ready" && (r = !0), r && (n.push(a), a?.kind === "ready" && (e[se] = !0, e[F] || this.#Z(e), this.#ve.includes(e) && this.#ee()), a?.kind === "ready" && !t && this.#ve.includes(e) && this.#He());
		};
		e.addEventListener?.("message", i), e.on?.("message", i), e[P] = {
			early: n,
			buf: i
		}, t ? this.#ve.unshift(e) : this.#ve.push(e);
	}
	#We(e) {
		let t = (e[le] ?? 0) + 1, n = e[ce];
		return !n || t > ue || this.#ve.length >= this.#ye + de ? !1 : (delete e[ce], e.removeEventListener?.("message", n.onEvent), e.off?.("message", n.onMsg), e.removeEventListener?.("error", n.fail), e.removeEventListener?.("messageerror", n.fail), e.off?.("error", n.fail), e[le] = t, this.#Ge++, this.#Ue(e, !0), e.postMessage({ kind: "reset" }), !0);
	}
	#Ge = 0;
	get warmStats() {
		return {
			made: this.#we,
			used: this.#Te,
			idle: this.#ve.length,
			reused: this.#Ge
		};
	}
	#Ke(e, t) {
		let n = (t ?? []).map((e) => e instanceof Uint8Array ? e : e.meta), r = (t ?? []).map((e) => e instanceof Uint8Array ? "" : e.program ?? "");
		try {
			e.postMessage({
				kind: "closureMeta",
				metas: n,
				programs: r
			});
		} catch (e) {
			this.#C(2, `gex: the closure metadata did not reach a worker: ${e.message}\n`, 0);
		}
	}
	async #qe(e, t) {
		let n = (this.#i?.closure ?? [])[t];
		if (n) try {
			!(n instanceof Uint8Array) && !n.mod && n.url && (n.fetching ??= (async () => {
				let e = performance.now(), r = await fetch(n.url);
				if (!r.ok) throw Error(`${n.url}: ${r.status} ${r.statusText}`);
				let i = new Uint8Array(await r.arrayBuffer()), a = await WebAssembly.compile(i);
				return w(`[gex] closure library ${t}: ${(i.length / 1048576).toFixed(1)} MiB fetched and compiled in ${Math.round(performance.now() - e)}ms`), a;
			})(), n.mod = await n.fetching), e.postMessage({
				kind: "closureModule",
				i: t,
				mod: n instanceof Uint8Array ? n : n.mod
			});
		} catch (e) {
			console.error(`[gex] closure library ${t} did not reach a worker:`, e), this.#C(2, `gex: closure library ${t} did not reach a worker: ${e.message}\n`, 0);
		}
	}
	#Je(e) {
		if (!this.#me) return;
		let t = this.#ge.pop();
		if (t !== void 0) return this.#Ee.set(e, t), this.#me.area + t * this.#me.size;
		let n = ++this.#he;
		if (this.#Ee.set(e, n), n > this.#me.count - 3) throw Error(`the global kernel has ${this.#me.count} stacks and this is Worker ${n + 1}. Raise STACK_COUNT in hosts/kernel.`);
		return this.#me.area + n * this.#me.size;
	}
	takeKernelStack(e) {
		return this.#Je(`ext:${e}`);
	}
	releaseKernelStack(e) {
		let t = this.#Ee.get(`ext:${e}`);
		t !== void 0 && (this.#Ee.delete(`ext:${e}`), this.#ge.push(t));
	}
	#Ye(e) {
		let t = this.#A;
		if (!t) return !1;
		let n = new Int32Array(t.memory.buffer), r = t.area >> 2, i = String(e).split(":");
		return Atomics.load(n, r) !== 0 && n[r + 30] === Number(i[0]) && n[r + 29] === Number(i[i.length - 1]);
	}
	#Xe(e, t, n = !1) {
		if (this.#Ye(e)) {
			let n = Date.now();
			(globalThis.GEX_DOOR_STATS || globalThis.process?.env?.GEX_DOOR_STATS) && console.error(`[host] ${e}: ended inside a wineserver door call; stopped when it leaves`);
			let r = () => {
				if (this.#Ye(e) && Date.now() - n < 1e4) {
					setTimeout(r, 1);
					return;
				}
				if (this.#Ye(e)) {
					let t = new Int32Array(this.#A.memory.buffer), n = this.#A.area >> 2;
					console.error(`[host] ${e}: still inside a wineserver door call after 10 s; stopped, and the server is poisoned`), Atomics.store(t, n + 31, t[n + 29] || -1), Atomics.store(t, n, 0), Atomics.notify(t, n);
				}
				this.#at(e, t);
			};
			setTimeout(r, 1);
			return;
		}
		this.#at(e, t, n);
	}
	#Ze(e, t, n) {
		let r = this.#Ae(e) ? this.#e() : this.#Ve();
		this.#k.set(t, r), L(r, t);
		let i = { key: t };
		this.#ce.set(r, i);
		let a = (e) => this.#pt(i.key, r, e, () => {}, () => {});
		r.addEventListener?.("message", (e) => a(e.data)), r.on?.("message", a);
		let o = (t) => {
			oe(e, `thread ${i.key}`, t), this.#C(2, `gex: thread ${i.key} failed: ${t?.message ?? String(t)}\n`, e), N(`thread ${i.key}: ${t?.message ?? String(t)}`);
		};
		r.addEventListener?.("error", o), r.addEventListener?.("messageerror", o), r.on?.("error", o), this.#M.set(t, n);
		let s = r[P];
		if (s) {
			delete r[P], r.removeEventListener?.("message", s.buf), r.off?.("message", s.buf);
			for (let e of s.early) a(e);
		}
		return {
			w: r,
			ref: i
		};
	}
	#Qe(e) {
		let t = this.#de.get(e);
		if (!t) return;
		let n = `${e}:spare${++this.#ue}`, { w: r, ref: i } = this.#Ze(e, n, {
			kind: "thread",
			spare: !0,
			memory: t.memory,
			moduleStore: t.moduleStore,
			compat: t.compat,
			procOpts: t.procOpts,
			park: !0
		}), a = {
			proc: e,
			key: n,
			w: r,
			ref: i,
			gen: t.execGen
		};
		for (this.#le.push(a), this.#et(a), c("spare") && console.warn(`[spare] ${n}: started (${this.#le.length} waiting on the page)`); this.#le.length > ge;) this.#rt(this.#le.shift());
	}
	#$e(e, t) {
		let n = Date.now(), r = (this.#pe.get(e) ?? []).filter((e) => n - e < xe);
		if (r.push(n), this.#pe.set(e, r), t < 1) return;
		let i = r.length >= 2 ? be : 1, a = this.#le.filter((t) => t.proc === e).length;
		for (; a < i && this.#de.has(e); a++) this.#Qe(e);
	}
	#et(e) {
		let { key: t } = e;
		setTimeout(() => {
			let n = this.#le.indexOf(e);
			n < 0 || (this.#le.splice(n, 1), c("spare") && console.warn(`[spare] ${t}: let go, no thread in ${ve / 1e3} s`), this.#rt(e));
		}, ve).unref?.();
	}
	#tt(e, t, n, r) {
		let i = this.#de.get(e), a = this.#ce.get(n), o = (n[Se] ?? 1) + 1, s = a ? i && i.execGen !== r ? "another program" : this.#Ae(e) ? "other flavour" : this.#Ye(t) ? "in a door call" : o > ue ? "REUSE_MAX threads run" : this.#le.filter((t) => t.proc === e && t.parked).length >= ye ? "PARKED_MAX waiting" : "" : "no ref";
		if (s) return c("spare") && console.warn(`[spare] ${t}: ended, its Worker not kept (${s})`), !1;
		n[Se] = o;
		let l = `${e}:spare${++this.#ue}`;
		this.#k.delete(t), this.#k.set(l, n), L(n, l);
		let u = this.#Ee.get(t);
		u !== void 0 && (this.#Ee.delete(t), this.#Ee.set(l, u)), a.key = l;
		let d = {
			proc: e,
			key: l,
			w: n,
			ref: a,
			gen: r,
			parked: !0
		};
		for (this.#le.push(d), this.#et(d), c("spare") && console.warn(`[spare] ${l}: ${t} ended, waits for the next thread (${this.#le.length} waiting on the page)`); this.#le.length > ge;) this.#rt(this.#le.shift());
		return !0;
	}
	#nt(e, t) {
		let n = this.#le.findIndex((t) => t.proc === e && (t.parked || t.waiting));
		if (n < 0 && (n = this.#le.findIndex((t) => t.proc === e && !this.#M.has(t.ref.key))), n < 0 && (n = this.#le.findIndex((t) => t.proc === e)), n < 0) return null;
		let [r] = this.#le.splice(n, 1);
		return t === r.gen ? r : (this.#rt(r), this.#it(e), null);
	}
	#rt(e) {
		if (this.#M.has(e.ref.key)) {
			this.#M.delete(e.ref.key), this.#at(e.ref.key, e.w);
			return;
		}
		e.w.postMessage({
			kind: "spareGo",
			thread: null
		});
	}
	#it(e) {
		this.#de.delete(e), this.#fe.delete(e), this.#pe.delete(e);
		let t = this.#le.filter((t) => t.proc === e);
		if (t.length) {
			this.#le = this.#le.filter((t) => t.proc !== e);
			for (let e of t) this.#rt(e);
		}
	}
	#at(e, t, n = !1) {
		this.#k.delete(e);
		let r = this.#le.findIndex((e) => e.w === t);
		r >= 0 && this.#le.splice(r, 1);
		let i = String(e).split(":")[0], a = [...this.#k.keys()].filter((e) => String(e).split(":")[0] === i);
		if (a.length && a.every((e) => this.#le.some((t) => t.ref.key === e))) {
			this.#de.delete(i), this.#fe.delete(i), this.#pe.delete(i);
			for (let e of this.#le.filter((e) => e.proc === i)) {
				this.#k.delete(e.ref.key), this.#M.delete(e.ref.key);
				let t = this.#Ee.get(e.ref.key);
				t !== void 0 && (this.#Ee.delete(e.ref.key), this.#ge.push(t)), e.w.terminate();
			}
			this.#le = this.#le.filter((e) => e.proc !== i), a.length = 0;
		}
		a.length || this.#F.delete(i);
		let o = this.#Ee.get(e);
		o !== void 0 && (this.#Ee.delete(e), this.#ge.push(o)), !(n && !this.#Ae(e) && this.#We(t)) && t.terminate();
	}
	#ot(e) {
		this.#be.push(e), clearTimeout(this.#xe), this.#xe = setTimeout(() => {
			w(`[host] ${this.#be.length} kept memories let go: no exit in ${Te / 1e3} s`), this.#be.length = 0, this.#xe = null;
		}, Te), this.#xe.unref?.();
		let t = this.#be.reduce((e, t) => e + t.buffer.byteLength, 0);
		for (; this.#be.length > he || this.#be.length > 1 && t > we;) t -= this.#be.shift().buffer.byteLength;
		t > we && (this.#be.length = 0);
	}
	#st(e) {
		let t = -1, n = 0;
		for (let r = 0; r < this.#be.length; r++) {
			let i = this.#be[r].buffer.byteLength, a = i >= e && i <= 2 * e;
			(a || i < e) && (t < 0 || a && (n < e || i < n) || !a && i < e && n < e && i > n) && (t = r, n = i);
		}
		return t < 0 ? void 0 : this.#be.splice(t, 1)[0];
	}
	#ct = null;
	#lt = /* @__PURE__ */ new Set();
	#ut(e, t) {
		if (!(t.memory instanceof WebAssembly.Memory)) return;
		let n = Number(String(e).split(":")[0]);
		this.#ct || (this.#ct = this.#e(), this.#A && this.#ct.postMessage({
			kind: "usdClock",
			op: "door",
			door: this.#A
		})), this.#lt.add(n), this.#ct.postMessage({
			kind: "usdClock",
			op: "add",
			pid: n,
			memory: t.memory,
			at: t.at,
			clock: t.clock
		});
	}
	#dt(e) {
		let t = String(e), n = t.split(":")[0];
		if (t !== n) for (let e of this.#k.keys()) {
			let r = String(e);
			if (r !== t && r.split(":")[0] === n && !r.includes(":spare")) return;
		}
		this.#ft(Number(n));
	}
	#ft(e) {
		this.#lt.delete(e) && this.#ct?.postMessage({
			kind: "usdClock",
			op: "drop",
			pid: e
		});
	}
	#pt(e, t, n, r, i) {
		switch (n?.kind) {
			case "ready": {
				if (this.#i?.debugExit && this.#ae.has(e)) {
					let t = performance.now() - this.#ae.get(e);
					this.#C(2, `[gex] pid ${e}: worker ready after ${Math.round(t)}ms\n`, e);
				}
				let n = this.#M.get(e);
				this.#M.delete(e), w(`[host] pid ${e}: ready, ${n ? `sending ${n.kind}` : "NOTHING HELD"}`), n && this.#je(e).then((r) => {
					let { closure: i, ...a } = this.#i, o = c("unitstall") ? performance.now() : -1;
					t.postMessage({
						...a,
						closureCount: (i ?? []).length,
						...n,
						outputAck: this.#h(t),
						outputSeq: this.#b(),
						kernelStack: this.#te(t, e),
						shim: r.shim,
						guest: r.guest,
						kernel: r.kernel,
						mem64: r.mem64,
						pageFlavours: this.#ke(),
						otherGate: this.#c?.buffer,
						otherLoad: this.#Ne(),
						saveGate: this.#Re,
						sharedModules: this.#X(e, n.kind === "thread", t),
						unitFiles: this.#K(),
						door: this.#A ?? void 0,
						doorWord: this.#j ?? void 0,
						memories: D || void 0,
						recycledMemory: n.kind === "adopt" && n.child && !n.child.exec && !this.#Ae(e) ? this.#st(Ee(n.child)) : void 0
					}, [
						...m(n.child),
						...n.child?.bulk ? [n.child.bulk] : [],
						...n.bulk ? [n.bulk] : [],
						...n.transfer ?? []
					]), o >= 0 && console.warn(`[host-post] ${e} ${n.kind}: ${(performance.now() - o).toFixed(1)} ms`);
					let s = performance.now();
					Ce && this.#Ce(e), this.#Ke(t, i), this.#i?.debugExit && this.#C(2, `[gex] pid ${e}: sent ${(i ?? []).length} closure modules in ${Math.round(performance.now() - s)}ms\n`, e);
				}).catch((t) => {
					this.#C(2, `gex: process ${e} could not start: ${t?.message ?? t}\n`, e), i(t);
				});
				break;
			}
			case "note":
				re(n.note, e), this.#O?.(n.note, e);
				break;
			case "loadOther":
				this.#Me().catch(() => {});
				break;
			case "usdTick":
				this.#ut(e, n);
				break;
			case "doorPublish":
				this.#A = n.door, w(`[host] wineserver pid ${n.door?.pid} published its door`);
				for (let [, e] of this.#k) e.postMessage({
					kind: "door",
					door: n.door
				});
				this.#ct?.postMessage({
					kind: "usdClock",
					op: "door",
					door: n.door
				});
				break;
			case "wantLibrary":
				this.#qe(t, n.i);
				break;
			case "snap-parked":
				this.#Fe?.parked.set(String(e), n), this.#Fe?.check();
				break;
			case "snap-attached": {
				let t = this.#Le.get(String(e));
				this.#Le.delete(String(e)), t?.();
				break;
			}
			case "kernelStacks":
				this.#me = n, this.#ee();
				break;
			case "output":
				this.#x(n.seq, () => {
					this.#C(n.fd, n.text, e, n);
					let r = this.#m.get(t);
					r && (Atomics.add(r, 0, 1), Atomics.notify(r, 0));
				});
				break;
			case "droppedModules": {
				let r = String(e).split(":")[0], i = n.keys ?? [], a = this.#F.get(r), o = [];
				for (let e of i) a?.has(e) && (a.delete(e), a.bytes = (a.bytes ?? 0) - R(e)), this.#L.delete(e) && (this.#R -= Number(e.split(":")[1]), o.push(e));
				for (let [e, n] of this.#k) n !== t && String(e).split(":")[0] === r && n.postMessage({
					kind: "droppedModules",
					keys: i
				});
				if (o.length) {
					for (let e of this.#ve) if (e[F]) {
						for (let t of o) e[F].delete(t);
						e.postMessage({
							kind: "droppedModules",
							keys: o
						});
					}
				}
				break;
			}
			case "unitFile":
				typeof n.rel == "string" && !this.#W.has(n.rel) && this.#W.size < Me && this.#W.set(n.rel, n.bytes ?? null);
				break;
			case "prefetchUnit": {
				let t = `cgen:${n.key}`, r = String(e).split(":")[0];
				if (typeof n.key != "string" || typeof n.url != "string") break;
				let i = this.#z.get(t);
				if (i) {
					this.#re(t, i, r);
					break;
				}
				let a = this.#H.get(n.key);
				if (a) {
					a.add(r);
					break;
				}
				this.#H.set(n.key, /* @__PURE__ */ new Set([r]));
				let o = performance.now(), s = c("unitstall");
				(this.#U ? this.#U(n.url) : fetch(n.url).then((e) => {
					if (!e.ok) throw Error(`${e.status}`);
					return e.arrayBuffer();
				}).then((e) => WebAssembly.compile(e))).then((e) => {
					s && console.warn(`[unit-pf] ${n.key.slice(0, 16)}: compiled ahead in ${Math.round(performance.now() - o)} ms`);
					let i = this.#z.get(t);
					i || this.#ne(t, e, null, r);
					for (let a of this.#H.get(n.key) ?? []) (i || a !== r) && this.#re(t, i ?? e, a);
				}).catch((e) => {
					s && console.warn(`[unit-pf] ${n.key.slice(0, 16)}: ${e?.message ?? e}`);
				}).finally(() => this.#H.delete(n.key));
				break;
			}
			case "compiledModule": {
				let r = String(e).split(":")[0], i = this.#F.get(r);
				if (i || this.#F.set(r, i = /* @__PURE__ */ new Map()), this.#i?.fillTime && this.#q(), typeof n.key == "string" && (n.key.startsWith("cgen:") || n.key.startsWith("cold:"))) {
					this.#ne(n.key, n.mod, t, String(e).split(":")[0]);
					break;
				}
				if (typeof n.key == "string" && n.key.startsWith("plan:")) {
					if (!this.#V.has(n.key)) {
						for (this.#V.set(n.key, n.mod), this.#ie(n.key, n.mod); this.#V.size > Ae;) this.#V.delete(this.#V.keys().next().value);
						for (let [e, i] of this.#k) i !== t && String(e).split(":")[0] === r && i.postMessage({
							kind: "sharedModule",
							key: n.key,
							mod: n.mod
						});
					}
					break;
				}
				if (typeof n.key == "string" && n.key.startsWith("late:") && !this.#B.has(n.key)) for (this.#B.set(n.key, n.mod), this.#ie(n.key, n.mod); this.#B.size > ke;) this.#B.delete(this.#B.keys().next().value);
				if (typeof n.key == "string" && n.key.startsWith("wasm:")) {
					this.#I.delete(n.key), this.#I.set(n.key, n.mod), this.#ie(n.key, n.mod);
					let e = 0;
					for (let t of this.#I.keys()) e += Ie(t);
					for (; this.#I.size > 1 && (this.#I.size > De || e > Oe);) {
						let t = this.#I.keys().next().value;
						e -= Ie(t), this.#I.delete(t);
					}
				}
				if (typeof n.key == "string" && n.key.startsWith("u:")) {
					if (this.#i?.unitCache && !this.#L.has(n.key)) for (this.#L.set(n.key, n.mod), this.#ie(n.key, n.mod), this.#R += Number(n.key.split(":")[1]); (this.#R > Ne || this.#L.size > Fe) && this.#L.size > 1;) {
						let e = this.#L.keys().next().value;
						this.#R -= Number(e.split(":")[1]), this.#L.delete(e);
					}
					break;
				}
				if (typeof n.key == "string" && !i.has(n.key)) {
					for (i.set(n.key, n.mod), i.bytes = (i.bytes ?? 0) + R(n.key); (i.bytes > Pe || i.size > Fe) && i.size > 1;) {
						let e = i.keys().next().value;
						i.bytes -= R(e), i.delete(e), i.capped || (i.capped = !0, console.error(`[host] process ${r}'s compiled-module relay passed 256 MiB: dropping the oldest (a pc translated over and over? see the "LIVELOCK?" line)`));
					}
					this.#i?.shareTrace && console.warn(`[share] host cached ${n.key.slice(0, 30)} from ${e} (${i.size} for process ${r})`);
					for (let [e, i] of this.#k) i !== t && String(e).split(":")[0] === r && i.postMessage({
						kind: "sharedModule",
						key: n.key,
						mod: n.mod
					});
				}
				break;
			}
			case "fork": {
				let t = n.child?.forkCost;
				if (t) {
					let e = Math.round(performance.timeOrigin + performance.now() - t.sentAt);
					w(`[gex] fork -> pid ${n.child.pid}: image ${(t.bytes / 1048576).toFixed(1)} MiB in ${t.regions} regions, built ${t.buildMs}ms, ${e}ms to reach the host`), t.atHost = performance.now();
				}
				this.#P++;
				{
					let t = n.child.mem64 ?? this.#Oe(e);
					t === !!this.#i?.mem64 ? this.#p.delete(n.child.pid) : this.#p.set(n.child.pid, t);
				}
				this.#w(n.child, e), Ce && this.#Se.set(n.child.pid, new WeakRef(n.child));
				let r = n.child.pid;
				this.#Be(r, {
					kind: "adopt",
					child: n.child
				}).catch((t) => {
					this.#C(2, `gex: process ${r} failed: ${t.message}\n`, e), N(`pid ${r}: ${t.message}`);
				}), n = null;
				break;
			}
			case "execAway": {
				let a = n.child;
				a.mem64 !== void 0 && a.mem64 !== !!this.#i?.mem64 ? this.#p.set(Number(e), a.mem64) : this.#p.delete(Number(e)), this.#at(e, t), this.#Be(e, {
					kind: "adopt",
					child: a
				}).then(r, i);
				break;
			}
			case "thread": {
				this.#se++;
				let t = `${e}:${n.thread.tid}`, r = String(e).split(":")[0];
				D && n.thread.memory && (globalThis.__gexMemories ??= /* @__PURE__ */ new Map()).set(Number(r), n.thread.memory), globalThis.GEX_ATTACH_TRACE && console.error(`[spawn] host got 'thread' for ${t}, taking a Worker (t=${Date.now()})`);
				let i = this.#fe.get(r);
				i !== void 0 && this.#fe.set(r, i + 1);
				let a = this.#nt(r, n.thread.execGen);
				if (a) {
					n.thread.bulk?.close?.(), this.#k.delete(a.key), this.#k.set(t, a.w), L(a.w, t);
					let e = this.#Ee.get(a.key);
					e !== void 0 && (this.#Ee.delete(a.key), this.#Ee.set(t, e));
					let r = this.#M.get(a.key);
					r && (this.#M.delete(a.key), this.#M.set(t, r)), a.ref.key = t, c("spare") && console.warn(`[spare] ${t}: on ${a.key}, ${a.parked || a.waiting ? "ready" : r ? "still starting" : "catching up"}`);
					let { tid: i, ctx: o, pc: s, procOpts: l, cloneAt: u } = n.thread;
					a.w.postMessage({
						kind: "spareGo",
						thread: {
							tid: i,
							ctx: o,
							pc: s,
							procOpts: l,
							cloneAt: u
						}
					});
				} else this.#Ze(e, t, {
					kind: "thread",
					...n.thread,
					park: !this.#Ae(r) && !!this.#i?.shared && !0
				});
				i !== void 0 && this.#$e(r, i);
				break;
			}
			case "spareWaiting": {
				let e = this.#le.find((e) => e.w === t);
				e && (e.waiting = !0);
				break;
			}
			case "park": {
				let r = String(e).split(":")[0];
				this.#tt(r, e, t, n.gen) || t.postMessage({
					kind: "spareGo",
					thread: null
				});
				break;
			}
			case "threadSpare": {
				let t = String(e).split(":")[0];
				if (n.spare.atThread && this.#de.get(t)?.execGen === n.spare.execGen || (this.#it(t), this.#Ae(t) || !this.#i?.shared)) break;
				this.#de.set(t, n.spare), this.#fe.set(t, 0), n.spare.atThread || this.#Qe(t);
				break;
			}
			case "fjitHelper": {
				let r = String(e).split(":")[0];
				if (this.#Ae(r) || !this.#i?.shared) {
					t.postMessage({ kind: "fjitHelperNo" });
					break;
				}
				let i = n.spare;
				this.#Ze(r, `${r}:fjit${++this.#ue}`, {
					kind: "thread",
					spare: !0,
					fjitHelper: !0,
					memory: i.memory,
					moduleStore: i.moduleStore,
					compat: i.compat,
					procOpts: i.procOpts,
					execGen: i.execGen,
					park: !1
				});
				break;
			}
			case "stdin":
				if (!this.#E) {
					t.postMessage({ kind: "eof" });
					break;
				}
				Promise.resolve(this.#E(n.lflag)).then((e) => {
					e === !0 ? t.postMessage({
						kind: "stdin",
						bytes: !0
					}) : e && e.length ? t.postMessage({
						kind: "stdin",
						bytes: e
					}) : t.postMessage({ kind: "eof" });
				});
				break;
			case "exit":
				if (n.threadGone) {
					let n = this.#oe.get(e);
					this.#Xe(e, t), n && "status" in n ? (this.#oe.delete(e), r(n.status)) : this.#oe.set(e, { resolve: r });
					break;
				}
				if (n.carries) {
					let r = Number(String(e).split(":")[0]), i = this.#oe.get(r);
					this.#T(n, r), ee(r), this.#ft(r), this.#Xe(e, t), i?.resolve ? (this.#oe.delete(r), i.resolve(n.status)) : this.#oe.set(r, { status: n.status });
					break;
				}
				if (this.#A && e === this.#A.pid) {
					let e = new Int32Array(this.#A.memory.buffer), t = this.#A.area >> 2;
					Atomics.load(e, t + 31) || Atomics.store(e, t + 31, -1), this.#j && Atomics.compareExchange(this.#j, 0, this.#A.pid, 0), Atomics.notify(e, t), this.#A = null;
					for (let [, e] of this.#k) e.postMessage({
						kind: "door",
						door: null
					});
					this.#ct?.postMessage({
						kind: "usdClock",
						op: "door",
						door: null
					});
				}
				if (this.#dt(e), n.recycle instanceof WebAssembly.Memory && !this.#Ae(e) && this.#ot(n.recycle), this.#i?.exitTrace && this.#C(2, `[gex] worker ${e} ended with status ${n.status}${n.exitPc ? ` at pc 0x${n.exitPc.toString(16)}` : ""} (guest ${n.guestMillis ?? -1}ms)\n`, typeof e == "number" ? e : 0), n.traps && c("traps")) {
					let t = n.traps;
					console.error(`[gex] pid ${e}: traps straight on/through each step: run loop ${t.loop}/${t.loopFull}, call-outs ${t.callout}/${t.calloutFull}, native calls ${t.native}/${t.nativeFull}`);
				}
				if (n.sysTimes && console.log(`[gex] pid ${e}: syscalls ${n.sysTimes}${n.cmdline ? ` {${n.cmdline}}` : ""}`), !this.#i?.ownExitLines && n.millis !== void 0 && o("debug")) {
					let t = this.#ae.has(e) ? Math.round(performance.now() - this.#ae.get(e)) : 0;
					this.#ae.delete(e), console.log(`[gex] pid ${e}: lived ${t}ms (guest ${n.guestMillis ?? -1}ms)` + (n.cmdline ? ` {${n.cmdline}}` : "") + (n.heapKib >= 0 ? `, runtime holds ${Math.round(n.heapKib / 1024)} MiB` : "") + (n.slotsLeftK >= 0 ? `, ${n.slotsLeftK}k dispatch slots left` : "") + (n.memoryMib === void 0 ? "" : `, memory size ${n.memoryMib} MiB`) + (n.touchedMib === void 0 ? "" : `, resident ${n.touchedMib} MiB`) + (n.headroomMib ? `, headroom ${n.headroomMib} MiB` : "") + (n.arena ? `, in use ${(n.guestMib ?? n.arena[0]) + n.arena[1] + n.arena[2]} MiB (maps ${n.guestMib ?? n.arena[0]}, heap ${n.arena[1]}, stacks ${n.arena[2]})` : "") + (n.fill?.denseLeft ? `, dense modules ${n.fill.denseWanted} wanted of ${n.fill.denseLeft} left (${n.fill.denseAsks} asks, ${n.fill.denseFillMs.toFixed(1)} ms, worst ${n.fill.denseFillWorst.toFixed(2)} ms)` : "") + (n.fill ? `, tables blocks ${n.fill.blocksLen} ftab ${n.fill.ftabLen}` : "") + (this.#r?.memory ? `, kernel ${Math.round(this.#r.memory.buffer.byteLength / 1048576)} MiB` : "") + (n.vforkMs === void 0 ? "" : `, forked in place (${n.vforkMs.toFixed(1)}ms to exec, nothing copied)`) + (n.workerRuns > 1 ? `, on a given-back worker (its process ${n.workerRuns})` : "") + (n.forkCopied ? `, fork copied ${Math.round(n.forkCopied / 1048576)} MiB` + (n.forkZeros ? `, left ${Math.round(n.forkZeros / 1048576)} MiB of zeros alone` : "") + (n.forkSkipped ? ` and skipped ${Math.round(n.forkSkipped / 1048576)}` : "") : "") + `, ${n.millis}ms translating ${n.blocks} blocks` + (n.liftInClosure ? ` (${n.liftInClosure} on closure pages)` : "") + (n.liftWhy && n.liftWhy.some((e) => e) ? ` why[nofill=${n.liftWhy[0]} unowned=${n.liftWhy[1]} asked=${n.liftWhy[2]} fresh=${n.liftWhy[3]}]` : "") + (n.liftSlots ? ` slots[${n.liftSlots}]` : "") + (n.waits && (n.waits.park || n.waits.turn || n.waits.nap || n.waits.net) ? `, waited park=${n.waits.park} turn=${n.waits.turn} nap=${n.waits.nap} net=${n.waits.net ?? 0}` : "") + (n.byObject ? ` [${n.byObject}]` : "") + (n.xlate ? ` xlate[insns=${n.xlate[0]} wasmKiB=${Math.round(n.xlate[1] / 1024)} units=${n.xlate[2]} smc=${n.xlate[3]} retiredPages=${n.xlate[4]} retires=${n.xlate[5]} relift=${n.xlate[6]}blk/${Math.round((n.xlate[8] ?? 0) / 1024)}KiB anon=${n.xlate[7]}blk/${Math.round((n.xlate[9] ?? 0) / 1024)}KiB]` : "") + (n.installs ? `, ${n.installMs}ms installing ${n.installs} modules (${n.compileMs}ms compile${n.compiles === void 0 ? "" : ` of ${n.compiles}`}${n.unitHits ? `, ${n.unitHits} from the unit cache` : ""}, ${n.instantiateMs}ms instantiate, ${n.growMs}ms grow)` : "") + `, worker start ${(n.shimCompileMs ?? 0) + (n.shimInstMs ?? 0) + (n.guestInstMs ?? 0)}ms (shim ${n.shimCompileMs}c/${n.shimInstMs}i, guest ${n.guestInstMs}i)` + (n.loader && n.loader.calls ? `, ld.so ${n.loader.calls} syscalls, last at ${n.loader.doneMs}ms` : "") + (n.loader && n.loader.link && n.loader.link !== "off" ? `, link ${n.loader.link}` + (n.loader.cost && n.loader.cost[0] ? ` (${n.loader.cost[0]} regions, ${Math.round(n.loader.cost[1] / 1024)} KiB reread in ${n.loader.cost[3]}ms, ${Math.round(n.loader.cost[2] / 1024)} KiB copied in ${n.loader.cost[4]}ms)` : "") : "") + (n.fill && (n.fill.filled || n.fill.unanswered) ? `, fill ${n.fill.filled} answered ${n.fill.unanswered} not` + (n.fill.sysN ? `, sys ${n.fill.sysN}x ${n.fill.sysMs}ms` : "") + ` (${n.fill.now ?? 0} fast, ${n.fill.nowMs ?? 0}ms[base ${n.fill.faBase ?? 0} init ${n.fill.faInit ?? 0}]; ${n.fill.slow ?? 0} slow, ${n.fill.slowMs ?? 0}ms; ${n.fill.pub ?? 0} published, ${n.fill.pubMs ?? 0}ms, grew ${n.fill.grew ?? 0} slots in ${n.fill.growMs ?? 0}ms, want ${n.fill.wantMs ?? 0}ms inst ${n.fill.instMs ?? 0}ms (grow ${n.fill.iGrow ?? 0} comp ${n.fill.iComp ?? 0} inst ${n.fill.iInst ?? 0}; ${n.fill.iGrows ?? 0} grows +${n.fill.iAdded ?? 0} copying ${n.fill.iCopied ?? 0}, tables ${n.fill.tlen ?? ""})` + (n.fill.bigGrows ? `, big [${n.fill.bigGrows}]` : "") + (n.fill.tn ? `, tn [${n.fill.tn}]` : "") + ` tail ${n.fill.tailMs ?? 0}ms` + (n.fill.strictGrows ? ` retry ${n.fill.strictGrows}x/${n.fill.strictSlots}` : "") + ")" : "") + (n.reuse ? `, reuse have=${n.reuse[0]} hit=${n.reuse[1]} miss=${n.reuse[2]} noident=${n.reuse[3]} served=${n.reuse[4]} stored=${n.reuse[5]} writable=${n.reuse[9]} nocode=${n.reuse[10]}` : ""));
				}
				for (let t of n.hot ?? []) this.#C(2, `[hot] pid ${e}: ${t}\n`, e);
				this.#T(n, e), String(e).includes(":") || ee(e), this.#Xe(e, t, !!n.giveBack), r(n.status);
				break;
			case "threw":
				String(e).includes(":") || (this.#T({
					threw: !0,
					message: n.message
				}, e), ee(e)), this.#Xe(e, t), n.outgrew || console.error(`[gex] pid ${e} threw: ${n.message}\n${n.stack ?? ""}`), N(`pid ${e} threw: ${n.message}`), i(Object.assign(/* @__PURE__ */ Error(`pid ${e}: ${n.message}`), { guestStack: n.stack }));
				break;
			default: this.#D(n, e, t);
		}
	}
}, Ke = "gex-modules-v1", qe = /(["'`])(\.\/[A-Za-z0-9_.-]+\.m?js)\1/g, Je = /(?:\bfrom\s*|\bimport\s*\(?\s*)(["'`])([^"'`\s]+)\1/g, Ye = (e) => /-[A-Za-z0-9_-]{8}\.m?js$/.test(new URL(e).pathname);
function Xe(e) {
	let t = globalThis.Worker, n = null;
	globalThis.Worker = function(e) {
		n = String(e);
	};
	try {
		e();
	} catch {
		n = null;
	} finally {
		globalThis.Worker = t;
	}
	return n;
}
async function Ze(e, t = () => {}) {
	let n = null;
	try {
		n = typeof caches == "object" && caches ? await caches.open(Ke) : null;
	} catch {
		n = null;
	}
	let r = async (e) => {
		if (n && Ye(e)) try {
			let r = await n.match(e);
			if (r?.ok) {
				let e = await r.text();
				return t(0, e.length), e;
			}
		} catch {}
		let r = await fetch(e);
		if (!r.ok) throw Error(`${e}: ${r.status}`);
		let i = await r.text();
		return t(i.length, 0), n && Ye(e) && n.put(e, new Response(i, { headers: { "Content-Type": "text/javascript" } })).catch(() => {}), i;
	}, i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set(), o = [], s = async (e) => {
		if (i.has(e)) return i.get(e);
		if (a.has(e)) throw Error(`an import cycle at ${e}`);
		a.add(e);
		let t = await r(e);
		if (/\bimport\.meta\.url\b/.test(t) && (t = `const __gexModuleUrl = ${JSON.stringify(e)};\n${t.replace(/\bimport\.meta\.url\b/g, "__gexModuleUrl")}`), /\bimport\.meta\b/.test(t)) throw Error(`${e} reads import.meta`);
		let n = [...t.matchAll(Je)].map((e) => e[2]).find((e) => !e.startsWith("./"));
		if (n) throw Error(`${e} imports ${n}`);
		let c = [...new Set([...t.matchAll(qe)].map((t) => new URL(t[2], e).href))];
		for (let e of c) await s(e);
		t = t.replace(qe, (t, n, r) => `${n}${i.get(new URL(r, e).href)}${n}`);
		let l = URL.createObjectURL(new Blob([t], { type: "text/javascript" }));
		return o.push(l), i.set(e, l), a.delete(e), l;
	};
	try {
		let t = URL.createObjectURL(new Blob([`globalThis.GEX_BASE = ${JSON.stringify(e)};\n`], { type: "text/javascript" }));
		o.push(t);
		let r = await s(e), a = URL.createObjectURL(new Blob([`import ${JSON.stringify(t)};\nimport ${JSON.stringify(r)};\n`], { type: "text/javascript" }));
		if (o.push(a), n) {
			let e = new Set(i.keys());
			n.keys().then((t) => Promise.all(t.filter((t) => !e.has(t.url)).map((e) => n.delete(e)))).catch(() => {});
		}
		return a;
	} catch (e) {
		for (let e of o) URL.revokeObjectURL(e);
		return console.warn(`[gex] Workers load by URL: ${e?.message ?? e}`), null;
	}
}
//#endregion
//#region ../src/host/audio.js
var Qe = "\n// Layout: hosts/kernel/src/audio.rs (version 2).\nconst HDR = 32, SW = 16, OFF = (HDR + 8 * SW) * 4;\nconst HIGH = 0.3, BACK = 0.08;\nclass GexDsp extends AudioWorkletProcessor {\n  constructor() {\n    super();\n    this.words = null;\n    this.port.onmessage = (e) => {\n      let { buffer, at, clock, loop } = e.data;\n      if (e.data.latencyUs !== undefined) { if (this.words) Atomics.store(this.words, 6, e.data.latencyUs); return; }\n      // The single-thread build's: a copy of the rings here, filled from the\n      // system Worker's on `mirror` (a port), what was read sent back.\n      const m = e.data.mirror;\n      if (m) {\n        buffer = new ArrayBuffer((HDR + 8 * SW) * 4 + m.slots * m.cap * 8 + m.ccap * 8);\n        at = 0;\n        const w = new Uint32Array(buffer, 0, HDR + 8 * SW);\n        w[2] = m.slots; w[3] = m.cap; w[8] = m.ccap;\n        this.mirror = m.port;\n        this.mirror.onmessage = (ev) => this.fill(ev.data);\n      }\n      // ?audioclock=0: not the device's clock (it keeps the wall clock), and\n      // the larger start the drift needs: as before, for measuring.\n      this.clock = clock !== false;\n      this.low = this.clock ? 0.006 : 0.04;\n      this.loop = !!loop;\n      this.words = new Uint32Array(buffer, at, HDR + 8 * SW);\n      this.nslots = this.words[2]; this.cap = this.words[3]; this.ccap = this.words[8];\n      this.slots = [];\n      for (let s = 0; s < this.nslots; s++) {\n        this.slots.push({ base: HDR + s * SW, f: new Float32Array(buffer, at + OFF + s * this.cap * 8, this.cap * 2), ri: null, fr: 0, gen: -1, waiting: true, lastW: 0, still: 0 });\n      }\n      this.capture = new Float32Array(buffer, at + OFF + this.nslots * this.cap * 8, this.ccap * 2);\n      Atomics.store(this.words, 5, sampleRate);\n      Atomics.store(this.words, 9, 128);\n    };\n    this.played = 0; this.under = 0; this.sumsq = 0; this.n = 0; this.cross = 0; this.last = 0; this.tick = 0;\n    // The rings' backlog when a quantum starts (frames written and not yet\n    // played, the most of any slot playing): the software part of the\n    // output latency, measured.\n    this.bsum = 0; this.bmin = Infinity; this.bmax = 0; this.bn = 0; this.active = 0;\n  }\n  // The system Worker's new frames, single-thread build: `[slot, stream, rate,\n  // gen, from, w, frames]` each, the frames from `from` (the start of a new\n  // generation, which plays from there rather than from its writer's place).\n  fill(list) {\n    const W = this.words;\n    if (!W) return;\n    for (const [s, stream, rate, gen, from, w, frames] of list) {\n      const sl = this.slots[s], b = sl.base, cap = this.cap;\n      for (let i = 0, p = from; i < frames.length; i += 2, p = (p + 1) >>> 0) {\n        const k = (p % cap) * 2;\n        sl.f[k] = frames[i]; sl.f[k + 1] = frames[i + 1];\n      }\n      if (gen !== W[b + 2]) sl.start = from;\n      W[b] = stream; W[b + 1] = rate; W[b + 2] = gen;\n      Atomics.store(W, b + 3, w);\n    }\n  }\n  // Add slot `sl`'s next `n` frames, resampled, into L/R. Whether it played.\n  mix(sl, L, R, n) {\n    const W = this.words, b = sl.base;\n    const w = Atomics.load(W, b + 3);\n    const rate = W[b + 1] || sampleRate;\n    const gen = Atomics.load(W, b + 2);\n    if (sl.ri === null || gen !== sl.gen) { sl.gen = gen; sl.ri = sl.start ?? w; sl.start = undefined; sl.fr = 0; sl.waiting = true; sl.lastW = w; sl.still = 0; }\n    let avail = (w - sl.ri) >>> 0;\n    // Lapped (or wrapped past), or far behind the writer: the newest frames, a short latency.\n    if (avail > this.cap || avail > HIGH * rate) { sl.ri = (w - Math.floor(BACK * rate)) >>> 0; avail = (w - sl.ri) >>> 0; sl.fr = 0; }\n    // Frames of the context's time since the writer last added any.\n    sl.still = w === sl.lastW ? sl.still + n : 0;\n    sl.lastW = w;\n    // Waiting for the start's worth, unless the writer has added nothing\n    // for as long: a device buffer shorter than the start holds all it can\n    // (the writer waits for room), and only playing frees it.\n    if (sl.waiting && avail < this.low * rate && !(avail >= 2 && sl.still >= this.low * sampleRate)) { Atomics.store(W, b + 4, sl.ri); return false; }\n    sl.waiting = false;\n    const ms = avail * 1000 / rate;\n    if (ms > this.qmax) this.qmax = ms;\n    const step = rate / sampleRate, f = sl.f, cap = this.cap;\n    for (let i = 0; i < n; i++) {\n      if (((w - sl.ri) >>> 0) < 2) {\n        // Ran dry: an underrun only while its stream still has the slot.\n        if (W[b] !== 0) { this.under++; Atomics.add(W, b + 6, 1); }\n        sl.waiting = true; break;\n      }\n      const a = (sl.ri % cap) * 2, c = ((sl.ri + 1) % cap) * 2, t = sl.fr;\n      L[i] += f[a] * (1 - t) + f[c] * t; R[i] += f[a + 1] * (1 - t) + f[c + 1] * t;\n      sl.fr += step;\n      while (sl.fr >= 1) { sl.fr -= 1; sl.ri = (sl.ri + 1) >>> 0; }\n    }\n    Atomics.store(W, b + 4, sl.ri);\n    return true;\n  }\n  process(_inputs, outputs) {\n    const L = outputs[0][0], R = outputs[0][1] ?? L, n = L.length;\n    if (!this.words) return true;\n    const W = this.words;\n    if (this.clock) Atomics.add(W, 4, 1);\n    L.fill(0); if (R !== L) R.fill(0);\n    this.qmax = -1;\n    let any = 0;\n    for (const sl of this.slots) if (this.mix(sl, L, R, n)) any++;\n    if (any) {\n      this.bsum += this.qmax; this.bn++; if (this.qmax < this.bmin) this.bmin = this.qmax; if (this.qmax > this.bmax) this.bmax = this.qmax;\n      for (let i = 0; i < n; i++) {\n        const l = L[i];\n        this.sumsq += l * l; this.n++;\n        if ((l >= 0) !== (this.last >= 0)) this.cross++;\n        this.last = l;\n      }\n      this.played += n;\n      this.active = any;\n    }\n    // ?audioloop=1: what is played goes back in as capture (a digital\n    // loopback, for the round trip).\n    if (this.loop) {\n      let cw = W[7];\n      const C = this.capture, cc = this.ccap;\n      for (let i = 0; i < n; i++) { const k = (cw % cc) * 2; C[k] = L[i]; C[k + 1] = R[i]; cw = (cw + 1) >>> 0; }\n      Atomics.store(W, 7, cw);\n    }\n    // The single-thread build: what was read, and the clock, back to the\n    // system Worker's rings (every fourth quantum, about 10 ms).\n    if (this.mirror && this.tick % 4 === 0) {\n      const r = [], u = [];\n      for (const sl of this.slots) { r.push(sl.ri === null ? null : W[sl.base + 4]); u.push(W[sl.base + 6]); }\n      this.mirror.postMessage({ head: [W[4], W[5], W[6], W[9]], r, u });\n    }\n    // About twice a second: what was played, for the page's checks.\n    if (++this.tick % 200 === 0 && this.n) {\n      const backlog = this.bn ? { avg: +(this.bsum / this.bn).toFixed(1), min: +this.bmin.toFixed(1), max: +this.bmax.toFixed(1) } : null;\n      this.port.postMessage({ rms: Math.sqrt(this.sumsq / this.n), hz: this.cross / 2 / (this.n / sampleRate), frames: this.n, underruns: this.under, rate: sampleRate, played: this.played, streams: this.active, backlog });\n      this.sumsq = 0; this.n = 0; this.cross = 0;\n      this.bsum = 0; this.bmin = Infinity; this.bmax = 0; this.bn = 0;\n    }\n    return true;\n  }\n}\nregisterProcessor('gex-dsp', GexDsp);\n", $e = !1;
function et(e) {
	$e || nt(e) && ($e = !0);
}
function tt(e) {
	return typeof AudioContext == "function" && typeof AudioWorkletNode == "function" && typeof SharedArrayBuffer == "function" && e?.buffer instanceof SharedArrayBuffer;
}
function nt({ memory: e, at: t, clock: n = !0, latency: r = "interactive", loop: i = !1, context: a = null, mirror: o = null }) {
	if (o ? typeof AudioWorkletNode != "function" : !t || !tt(e)) return null;
	let s = a;
	if (!s) try {
		s = new AudioContext({ latencyHint: r });
	} catch {
		s = new AudioContext({ latencyHint: "interactive" });
	}
	let c = {
		ctx: s,
		last: null,
		history: []
	};
	globalThis.__gexAudio = c;
	let l = () => {
		s.state !== "running" && s.resume().catch(() => {});
	}, u = [
		"pointerdown",
		"mousedown",
		"keydown",
		"touchend"
	];
	for (let e of u) addEventListener(e, l, {
		capture: !0,
		passive: !0
	});
	l();
	let d = URL.createObjectURL(new Blob([Qe], { type: "text/javascript" }));
	return c.close = () => {
		for (let e of u) removeEventListener(e, l, { capture: !0 });
		return c.node?.disconnect(), globalThis.__gexAudio === c && (globalThis.__gexAudio = null), s.close().catch(() => {});
	}, c.ready = s.audioWorklet.addModule(d).then(() => {
		URL.revokeObjectURL(d);
		let r = new AudioWorkletNode(s, "gex-dsp", {
			numberOfInputs: 0,
			numberOfOutputs: 1,
			outputChannelCount: [2]
		});
		if (r.port.onmessage = (e) => {
			e.data.base = +(1e3 * (s.baseLatency ?? 0)).toFixed(1), e.data.output = +(1e3 * (s.outputLatency ?? 0)).toFixed(1), r.port.postMessage({ latencyUs: Math.round(1e3 * (e.data.base + e.data.output)) }), c.last = e.data, c.history.push(e.data), c.history.length > 64 && c.history.shift();
		}, o) {
			let { port1: e, port2: t } = new MessageChannel();
			r.port.postMessage({
				mirror: {
					slots: o.slots,
					cap: o.cap,
					ccap: o.ccap,
					port: e
				},
				clock: n,
				loop: i
			}, [e]), o.connect(t);
		} else r.port.postMessage({
			buffer: e.buffer,
			at: t,
			clock: n,
			loop: i
		});
		r.port.postMessage({ latencyUs: Math.round(1e6 * ((s.baseLatency ?? 0) + (s.outputLatency ?? 0))) }), r.connect(s.destination), c.node = r;
	}, (e) => {
		throw console.warn("[gex] audio: the player did not start:", e?.message ?? e), e;
	}), c.ready.catch(() => {}), c;
}
//#endregion
//#region ../src/host/runtime.js
var rt = /* @__PURE__ */ e({
	archAsset: () => at,
	audioFrom: () => jt,
	detectTso: () => Tt,
	elfMachine: () => st,
	execOptions: () => Nt,
	fetchBytes: () => K,
	glOnFirstRequest: () => Vt,
	glStarter: () => Lt,
	globalKernel: () => $,
	guestArch: () => V,
	heldBytes: () => vt,
	loadKernel: () => $,
	loadRuntime: () => St,
	loadedRuntime: () => Ct,
	makeProcessHost: () => Rt,
	multiarch: () => ot,
	openGlChannel: () => Bt,
	openNet: () => zt,
	openWayland: () => Ht,
	openWaylandMirror: () => Ut,
	pageGlobals: () => At,
	primeRuntime: () => xt,
	runtimeUrls: () => wt,
	singleMode: () => kt,
	startHostGl: () => Dt,
	startXServer: () => Mt,
	workerGraphBytes: () => z,
	xcRead: () => v,
	xcacheName: () => yt
}), z = {
	net: 0,
	cached: 0
}, B = (e) => {
	try {
		return new URL(e, globalThis.location?.href).href;
	} catch {
		return e;
	}
}, it = (e) => e.url.startsWith("file:") ? {
	...e,
	root: decodeURIComponent(new URL(e.url).pathname)
} : e;
function V() {
	return globalThis.GEX_ARCH === "x86" ? "x86" : "aarch64";
}
function H() {
	return V() === "x86" ? ".x86" : "";
}
function at(e) {
	return V() === "x86" ? e.replace(/^\/(rootfs|closure|fs)\//, "/$1/x86/") : e;
}
function ot() {
	return V() === "x86" ? "x86_64-linux-gnu" : "aarch64-linux-gnu";
}
function st() {
	return V() === "x86" ? 62 : 183;
}
var U = () => globalThis.GEX_MEM64 && V() === "x86" ? ".m64" : "", ct = () => d(`/gex/gex_browser${H()}${U()}.shared.wasm`), lt = () => d(`/gex/seed${H()}${U()}.shared.wasm`), ut = () => d(`/gex/gex_kernel${H()}${U()}.wasm`), W = null, G = null;
function dt(e, t, n) {
	if (!e.endsWith(".wasm")) return n;
	let r = n.subarray(0, 4);
	if (r[0] === 0 && r[1] === 97 && r[2] === 115 && r[3] === 109) return n;
	let i = [...r].map((e) => e.toString(16).padStart(2, "0")).join(" ");
	throw Error(`${e} is not a wasm module: ${n.length} bytes of ${t.headers.get("content-type") || "unknown type"} beginning ${i}` + (i === "3c 21 64 6f" ? " -- that is an HTML page, so the server did not find it" : ""));
}
function ft(e) {
	let t = null, n = 0, r = /* @__PURE__ */ new Map(), i = (e) => {
		for (let t of r.values()) t.reject(Error(e));
		r.clear();
	};
	return (a) => {
		t || (t = new Worker(new URL(
			/* @vite-ignore */
			"" + new URL("assets/unit-worker-CgoxdAME.js", import.meta.url).href,
			"" + import.meta.url
		), {
			type: "module",
			name: "units"
		}), t.onmessage = ({ data: { id: e, mod: t, error: n } }) => {
			let i = r.get(e);
			r.delete(e), t ? i?.resolve(t) : i?.reject(Error(n));
		}, t.onerror = (e) => i(`the units' Worker: ${e?.message ?? "did not start"}`));
		let o = ++n;
		return new Promise((n, i) => {
			r.set(o, {
				resolve: n,
				reject: i
			}), t.postMessage({
				id: o,
				url: a,
				zstd: e
			});
		});
	};
}
async function pt(e) {
	let t = await fetch(e);
	if (!t.ok) throw Error(`${e}: ${t.status}`);
	return WebAssembly.compile(await t.arrayBuffer());
}
function mt(e, t) {
	return e?.size ? (n) => e.get(n.split("/").at(-2)) ?? t(n) : t;
}
async function K(e, t) {
	let n = await fetch(e, { cache: "no-cache" });
	if (!n.ok) throw Error(`${e}: ${n.status} ${n.statusText}`);
	let r = Number(n.headers.get("content-length")) || 0;
	if (!t || !n.body) return dt(e, n, new Uint8Array(await n.arrayBuffer()));
	let i = n.body.getReader(), a = [], o = 0;
	for (;;) {
		let { done: e, value: n } = await i.read();
		if (e) break;
		a.push(n), o += n.length, t(o, r);
	}
	let s = new Uint8Array(o), c = 0;
	for (let e of a) s.set(e, c), c += e.length;
	return dt(e, n, s);
}
var q = null, ht = {
	shim: null,
	kernel: null
}, gt = () => !!Z("xcache") && Z("xcache") !== "0";
function _t(e, t) {
	gt() && t && (ht[e] ??= y(t)), e === "shim" ? W = null : q = null;
}
function vt() {
	return {
		shim: !!W,
		kernel: !!q
	};
}
function yt() {
	if (!gt()) return;
	let e = ht.shim ?? (W && y(W)), t = ht.kernel ?? (q && y(q));
	if (!e || !t) return;
	let n = [
		"tso",
		"coherentloads",
		"arch",
		"mem64",
		"fjit",
		"fjitlibs",
		"dense",
		"dual",
		"cgen",
		"providers",
		"elfunits",
		"provskip",
		"pins",
		"sp",
		"inlinedispatch",
		"t1fold",
		"liftmax",
		"unitcache"
	].map((e) => `${e}=${Z(e) ?? ""}`).join("&") + (Z("tso") === "arm" && Y() ? "&tsohost=1" : "") + (globalThis.GEX_NULL_GUARD ? "&nullguard=1" : "") + (globalThis.GEX_MXCSR ? "&mxcsr=1" : "") + (/^[12]$/.test(Z("tear") ?? "") ? `&tear=${Z("tear")}` : ""), r = globalThis.GEX_FLAVOUR ?? (typeof __GEX_FLAVOUR__ < "u" ? __GEX_FLAVOUR__ : ""), i = globalThis.GEX_PAGE_PATH ?? globalThis.location?.pathname ?? "";
	return `xc-${y(e, t, n + (Z("xcache") === "1" ? "" : `&xcache=${Z("xcache")}`), r, i)}`;
}
var bt = null, J = (e) => (bt ?? K)(e);
function xt(e) {
	e?.fetchOther && (bt = e.fetchOther), e?.shimBytes && !W && (W = e.shimBytes), e?.seedBytes && !G && (G = e.seedBytes), e?.kernelBytes && !q && (q = e.kernelBytes);
}
async function St(e) {
	return W ||= await K(ct(), e), G ||= await K(lt()), {
		shimBytes: W,
		seedBytes: G
	};
}
function Ct() {
	return W ? {
		shimBytes: W,
		seedBytes: G
	} : void 0;
}
function wt() {
	return {
		shimBytes: ct(),
		seedBytes: lt(),
		kernelBytes: ut()
	};
}
function Y() {
	let e = Z("tso") ?? Z("coherentloads");
	return e === "arm" ? X : !!e && e !== "0";
}
var X = !1;
async function Tt() {
	if (Z("tso") === "arm") try {
		let e = globalThis.navigator?.userAgentData;
		X = (e?.getHighEntropyValues ? await e.getHighEntropyValues(["architecture"]) : null)?.architecture === "arm";
	} catch {
		X = !1;
	}
	return Y();
}
function Et() {
	let e = Z("audiolatency");
	return e !== null && e !== "" && Number.isFinite(+e) ? +e : "interactive";
}
function Z(e) {
	let t = u();
	return t ? new URLSearchParams(t).get(e) : globalThis.process?.env?.[`GEX_${e.toUpperCase()}`] ?? null;
}
var Q = null;
async function Dt(e, t, n, r) {
	try {
		return await e.hostGl(t, n);
	} catch (e) {
		let i = e?.message || String(e);
		return console.error(`[gex] the guest's OpenGL did not start (${n.backend || "wgpu"}): ${i}`), r?.writeln?.(`gex: the guest's OpenGL did not start (${n.backend || "wgpu"}): ${i}`), r?.writeln?.("gex: GL windows will be blank; everything else still runs"), globalThis.__gexGlError = i, t?.control && (await import("./gl-bridge-BzkDs3aM.js")).failGlChannel(t), null;
	}
}
async function $() {
	if (Q !== null) return Q || null;
	if (typeof SharedArrayBuffer != "function") return Q = !1, null;
	try {
		let e = q ?? await K(ut());
		q = e;
		let t = await WebAssembly.compile(e);
		_t("kernel", e), Q = {
			module: t,
			memory: new WebAssembly.Memory({
				initial: 2048,
				maximum: 65536,
				shared: !0
			}),
			spare: r(!0)
		};
	} catch {
		return Q = !1, null;
	}
	return Q;
}
async function Ot() {
	if (typeof Worker == "function") {
		let e = 0, t = (e, t) => (e.gexName = t, e), n = () => {
			let n = `gex-w${++e}`;
			return t(new Worker(new URL(
				/* @vite-ignore */
				"" + new URL("assets/worker-3BNv14X6.js", import.meta.url).href,
				"" + import.meta.url
			), {
				type: "module",
				name: n
			}), n);
		}, r = f().get("workergraph") === "0" ? null : Xe(n), i = r ? await Ze(B(r), (e, t) => {
			z.net += e, z.cached += t;
		}) : null;
		return i ? () => {
			let n = `gex-w${++e}`;
			return t(new Worker(i, {
				type: "module",
				name: n
			}), n);
		} : n;
	}
	let { Worker: e } = await import("./__vite-browser-external-BApYF4Nn.js").then((e) => /* @__PURE__ */ t(e.default, 1)), n = [
		"..",
		"..",
		"..",
		"hosts",
		"browser",
		"js",
		"worker.mjs"
	].join("/");
	return () => new e(new URL(n, import.meta.url));
}
function kt() {
	let e = Z("single");
	return e === "0" || !n() ? !1 : e === "1" || typeof SharedArrayBuffer != "function";
}
function At() {
	let e = {
		GEX_PAGE_SEARCH: u(),
		GEX_PAGE_PATH: globalThis.GEX_PAGE_PATH ?? globalThis.location?.pathname
	};
	for (let t of Object.keys(globalThis)) {
		if (!t.startsWith("GEX_")) continue;
		let n = globalThis[t];
		(n === null || [
			"string",
			"number",
			"boolean",
			"undefined"
		].includes(typeof n)) && (e[t] = n);
	}
	return globalThis.GEX_ASSET_FILES && (e.GEX_ASSET_FILES = globalThis.GEX_ASSET_FILES), e;
}
function jt(e) {
	et({
		...e,
		clock: Z("audioclock") !== "0",
		latency: Et(),
		loop: Z("audioloop") === "1"
	});
}
async function Mt({ kernel: e, wlChannel: t, compositor: n, term: r, rootful: i = !1, listen: a }) {
	let o, s = "/gex/xwayland/", l = d(s), u = (e) => new URL(p(s)?.[e] ?? `${l}${e}`, location.href).href;
	o = new Worker(new URL(
		/* @vite-ignore */
		"" + new URL("assets/xwayland-worker-CnNyRly-.js", import.meta.url).href,
		"" + import.meta.url
	), {
		type: "module",
		name: "xwayland"
	});
	let m = null, h = new Promise((e) => m = e), g = !!Z("hostxcount");
	return o.onmessage = (e) => {
		let t = e.data;
		t.kind === "log" ? (r.writeln(t.text), g && console.log(`${(performance.now() / 1e3).toFixed(2)} ${t.text}`)) : t.kind === "win" ? console.log(`[win] ${t.text}`) : t.kind === "wl-memory" ? n()?.addMemory(t.token, t.memory, t.kernel) : t.kind === "wl-pixels" ? n()?.addPixels?.(t.token, t.id, t.buffer, t.replaces) : t.kind === "x-gl" ? n()?.addXGl?.(t.ctl, t.pix) : t.kind === "ready" ? m(!0) : t.kind === "failed" && (r.writeln(`gex: the X server failed: ${t.why}`), m(!1));
	}, o.postMessage({
		kind: "start",
		xwaylandUrl: u("Xwayland.mjs"),
		hostwlUrl: u("gexhostwl.wasm"),
		keymapUrl: u("gex.xkm"),
		xwaylandFiles: { "Xwayland.wasm": u("Xwayland.wasm") },
		kernel: {
			module: e.module,
			memory: e.memory,
			spare: e.spare
		},
		wlChannel: t,
		token: 2021092401,
		display: ":0",
		listen: a,
		rootful: i || void 0,
		verbose: globalThis.GEX_HOSTX_VERBOSE || Number(f().get("xverbose")) || void 0,
		trace: globalThis.GEX_HOSTX_TRACE || void 0,
		wlTrace: Z("wltrace") ? 1 : void 0,
		count: Z("hostxcount") ? 1 : void 0,
		win: c("win") ? 1 : void 0
	}), await Promise.race([h, new Promise((e) => setTimeout(() => e("timeout"), 6e4))]) === "timeout" && r.writeln("gex: the X server did not come up in 60s"), o;
}
function Nt({ uid: e = 0, gid: t = e } = {}) {
	return {
		...l("opts"),
		recompileObjects: Pt(),
		heartbeat: Ft(),
		link: It(),
		uid: e,
		gid: t
	};
}
var Pt = () => typeof globalThis.GEX_RECOMPILE_OBJECTS == "number" ? globalThis.GEX_RECOMPILE_OBJECTS : 0, Ft = () => globalThis.GEX_HEARTBEAT ?? 0, It = () => Number(globalThis.GEX_LINK ?? 0);
function Lt(e, t, { dom: n, backend: r = "wgpu", source: i = null }, a) {
	let o = n ? {
		api: "core",
		backend: r,
		source: i
	} : {
		api: "core",
		backend: r,
		canvasBlit: f().get("glcanvas") === "1",
		source: i
	}, s = null;
	return () => s ??= Dt(e, t, o, a);
}
async function Rt({ kernel: e, closure: t = null, lateUnits: n = null, heartbeat: r = Ft(), fill: i = null, lazyCache: a = null, pageFs: o = null, restBundle: s = !1, identities: c = null, providerSources: u = null, stateful: f = null, recompileObjects: m = Pt(), closureBuildNumbered: h = !1, link: g = It(), uid: _, preModules: v = null, glChannel: y = null, wlChannel: b = null, netChannel: x = null, network: S = null, winsize: C }, w) {
	let { shimBytes: T, seedBytes: E } = await St(), D = new Ge({
		makeWorker: await Ot(),
		unitModule: globalThis.GEX_CGEN && (globalThis.GEX_CGEN_ZST && globalThis.GEX_CGEN_ZSTD || n?.size) ? mt(n, globalThis.GEX_CGEN_ZST && globalThis.GEX_CGEN_ZSTD ? ft(B(globalThis.GEX_CGEN_ZSTD)) : pt) : null,
		shim: T,
		guest: t?.image ?? E,
		kernel: e,
		other: U() ? async () => ({
			shim: await J(d(`/gex/gex_browser${H()}.shared.wasm`)),
			guest: await J(d(`/gex/seed${H()}.shared.wasm`)),
			kernel: e.module
		}) : e && V() === "x86" ? async () => ({
			shim: await J(d(`/gex/gex_browser${H()}.m64.shared.wasm`)),
			guest: await J(d(`/gex/seed${H()}.m64.shared.wasm`)),
			kernel: e.module
		}) : null,
		extra: {
			...l("extra"),
			heartbeat: r || void 0,
			fill: i || void 0,
			lazyCache: a || void 0,
			pageFs: o || void 0,
			restBundle: s || void 0,
			identities: c || void 0,
			closure: t?.libs,
			trace: Z("trace") ? 1 : void 0,
			hot: Z("hot") ? 1 : void 0,
			wholePage: Z("wholepage") ? 1 : void 0,
			vforkTrace: Z("vforktrace") ? 1 : void 0,
			trapPc: Z("trappc") ? Number.parseInt(Z("trappc"), 16) : void 0,
			shared: !0,
			glChannel: y ?? void 0,
			wlChannel: b ?? void 0,
			netChannel: x ?? void 0,
			pageNet: void 0,
			pageHosts: x ? void 0 : S?.pageHosts,
			winsize: C,
			debugExit: !!globalThis.GEX_DEBUG_EXIT || typeof process < "u" && !!process.env?.GEX_DEBUG_EXIT,
			dense: globalThis.GEX_DENSE === 0 ? !1 : globalThis.GEX_DENSE === 2 ? 2 : void 0,
			cgen: globalThis.GEX_CGEN && !Y() ? it({
				mode: globalThis.GEX_CGEN,
				url: B(globalThis.GEX_CGEN_URL ?? "/gex-cgen"),
				zstd: globalThis.GEX_CGEN_ZSTD && B(globalThis.GEX_CGEN_ZSTD),
				zst: globalThis.GEX_CGEN_ZST ? !0 : void 0,
				late: globalThis.GEX_CGEN_LATE
			}) : Z("providers") === "0" ? void 0 : {
				mode: 8,
				url: d("/gex/cgen"),
				files: p("/gex/cgen/")
			},
			jit: !globalThis.GEX_NO_JIT && void 0,
			aot: globalThis.GEX_AOT ? !0 : void 0,
			mem64: globalThis.GEX_MEM64 ? 1 : void 0,
			fjit: globalThis.GEX_FJIT || void 0,
			xcache: yt(),
			unitCache: globalThis.GEX_UNIT_CACHE || void 0,
			elfUnits: globalThis.GEX_ELF_UNITS || void 0,
			providerSources: u || globalThis.GEX_PROVIDER_SOURCES || void 0,
			stateful: f || globalThis.GEX_STATEFUL || void 0,
			dlChecked: Z("dlchecked") ? 1 : void 0,
			jitDiag: Z("jitdiag") ? 1 : void 0,
			shareTrace: Z("sharetrace") ? 1 : void 0,
			log: (globalThis.GEX_LOG ??= Z("log") || void 0) || void 0,
			preModules: v ?? void 0,
			adoptTrace: !!globalThis.GEX_ADOPT_TRACE || typeof process < "u" && !!process.env?.GEX_ADOPT_TRACE,
			attachTrace: !!globalThis.GEX_ATTACH_TRACE || typeof process < "u" && !!process.env?.GEX_ATTACH_TRACE,
			recompileObjects: m,
			noIntrinsics: Z("nointrinsics") ? 1 : void 0,
			pregrow: Z("pregrow") ? 1 : void 0,
			checkSp: Z("checksp") ? 1 : void 0,
			fillTime: Z("filltime") ? 1 : void 0,
			claimPages: Z("claimpages") == null ? h ? 0 : void 0 : Z("claimpages") === "0" ? 0 : 1,
			intrinsicMask: Z("intrinsicmask") == null ? void 0 : parseInt(Z("intrinsicmask"), 10) >>> 0,
			copyLoop: Z("copyloop") ? 1 : void 0,
			debugPanic: Z("debugpanic") === "prctl" ? 4 : void 0,
			tear: Number(Z("tear")) || void 0,
			coherentLoads: Y() ? Z("tso") === "2" ? 2 : 1 : void 0,
			wlTrace: Z("wltrace") ? 1 : void 0,
			link: g || void 0,
			uid: _,
			gid: _
		},
		...w
	});
	return _t("shim", T), D;
}
async function zt(e) {
	if (!e || typeof SharedArrayBuffer != "function" || globalThis.crossOriginIsolated === !1) return null;
	let { makeNetChannel: t, serveNet: n } = await import("./net-bridge-LA-6ai5D.js"), r = t();
	return r && n(e, r), r;
}
async function Bt(e = !1) {
	if (!globalThis.crossOriginIsolated) throw Error("the guest GL needs a cross-origin isolated page (SharedArrayBuffer bridge).");
	let { makeGlChannel: t } = await import("./gl-bridge-BzkDs3aM.js"), n = t();
	return n.d3d = !!e, n;
}
function Vt(e, t) {
	if (!e?.control || typeof Atomics.waitAsync != "function") return;
	let n = new Int32Array(e.control), r = !1;
	(async () => {
		for (; !r;) {
			let e = Atomics.load(n, 0);
			if (e === 1) {
				console.warn("[gex] the guest opened its GL: starting Mesa"), r = !0, t();
				break;
			}
			let i = Atomics.waitAsync(n, 0, e, 5e3);
			i.async && await i.value;
		}
	})();
}
async function Ht({ wl: e, wlInput: t = null, wlScale: n = 1, onDesktop: r = null, background: i = null, say: a = () => {} }) {
	if (!globalThis.crossOriginIsolated) throw Error("the Wayland compositor needs a cross-origin isolated page (SharedArrayBuffer bridge).");
	let { makeWlChannel: o, setOutputSize: s } = await import("./wl-bridge-BE1dTdml.js").then((e) => e.I), c = o(), l = typeof e.getContext != "function" && e.nodeType === 1 ? e : null;
	if (l) {
		let { DomDesktop: e } = await import("./dom-compositor-CZof0AF8.js"), t = e.create(l, c, {
			width: l.clientWidth,
			height: l.clientHeight
		});
		return globalThis.__gexDesktop = t, r?.(t), t.onglfailed = (e) => {
			a(`gex: the guest's OpenGL is gone: ${e}`), a("gex: GL windows will be blank; everything else still runs");
		}, {
			wlChannel: c,
			compositor: t,
			dom: !0
		};
	}
	if (typeof e.getContext != "function") return {
		wlChannel: c,
		compositor: null,
		dom: !1
	};
	s(c, e.width, e.height, Math.max(1, Number(n) || 1));
	let { Compositor: u } = await import("./compositor-Dgcheh4I.js"), d = await u.create(e, c, t || e, {
		scale: n,
		background: i
	});
	return globalThis.__gexCompositor = d, {
		wlChannel: c,
		compositor: d,
		dom: !1
	};
}
async function Ut({ wl: e, post: t, onDesktop: n = null, say: r = () => {} }) {
	let { mirrorChannel: i, mirrorApply: a } = await import("./wl-bridge-BE1dTdml.js").then((e) => e.I), o = i(t), { DomDesktop: s } = await import("./dom-compositor-CZof0AF8.js"), c = s.create(e, o, {
		width: e.clientWidth,
		height: e.clientHeight
	});
	globalThis.__gexDesktop = c, n?.(c), c.onglfailed = (e) => {
		r(`gex: the guest's OpenGL is gone: ${e}`), r("gex: GL windows will be blank; everything else still runs");
	};
	let l = (e, t, n, r) => c.addPixels(e, t, n, r);
	return {
		wlChannel: o,
		compositor: c,
		dom: !0,
		apply: (e) => a(o, e, l)
	};
}
//#endregion
export { wt as a, z as c, xt as i, V as n, rt as o, $ as r, kt as s, jt as t };
