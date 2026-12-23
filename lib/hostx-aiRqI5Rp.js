import { r as e } from "./rolldown-runtime-B0aSnxlc.js";
import "./single-DQLSmT-y.js";
import { i as t, n, r, t as i } from "./lazy-fetch-CfyY8TwI.js";
import { t as a } from "./blocks-De1zG1UQ.js";
import { C as o, T as s } from "./wl-bridge-BE1dTdml.js";
import { isZstd as c, unzstd as l } from "./zfetch-Cj5_OuvH.js";
import { r as u } from "./page-fs-CTwAhGuB.js";
//#region ../src/host/xgl.js
var d = {
	STATE: 0,
	XID: 1,
	W: 2,
	H: 3,
	WATCH: 4,
	SEEN: 5,
	VIEWABLE: 6,
	RESULT: 7,
	PUTS: 8,
	BLOCK: 9,
	SERVER_US: 10,
	WORDS: 16
};
function f() {
	if (typeof SharedArrayBuffer != "function") return null;
	let e;
	try {
		e = new SharedArrayBuffer(0, { maxByteLength: 134217728 });
	} catch {
		return null;
	}
	if (!e.growable) return null;
	let t = new SharedArrayBuffer(d.WORDS * 4);
	return Atomics.store(new Int32Array(t), d.BLOCK, -1), {
		ctl: t,
		pix: e
	};
}
function p({ ctl: e, pix: t }, n, r) {
	let i = new Int32Array(e), a = null, o = 0, s = 0, c = 0;
	return {
		watch() {
			let e = r();
			return e >= 0 && Atomics.store(i, d.BLOCK, e), Atomics.load(i, d.WATCH) >>> 0;
		},
		viewable(e, t) {
			Atomics.store(i, d.VIEWABLE, t), Atomics.store(i, d.SEEN, e | 0);
		},
		take(e, r, l) {
			if (Atomics.compareExchange(i, d.STATE, 1, 2) !== 1) return 0;
			c = performance.now();
			let u = Atomics.load(i, d.W), f = Atomics.load(i, d.H), p = u * f * 4;
			if (p > s && (o && n._free(o), o = n._malloc(p), s = o ? p : 0), !o) return Atomics.store(i, d.STATE, 0), 0;
			(!a || a.byteLength !== t.byteLength) && (a = new Uint8Array(t));
			let m = n.wasmMemory.buffer;
			new Uint8Array(m).set(a.subarray(0, p), o);
			let h = new Int32Array(m);
			return h[e >>> 2] = Atomics.load(i, d.XID), h[r >>> 2] = u, h[l >>> 2] = f, Atomics.store(i, d.STATE, 0), o;
		},
		done(e) {
			Atomics.store(i, d.RESULT, e), e > 0 && Atomics.add(i, d.PUTS, 1), Atomics.add(i, d.SERVER_US, Math.round((performance.now() - c) * 1e3));
		}
	};
}
//#endregion
//#region ../src/host/hostx.js
var m = 64, h = 262144;
async function g(e) {
	return (await import(
		/* @vite-ignore */
		globalThis.GEX_URL_MAP?.[String(e).split("?")[0]] ?? e
)).default;
}
function _() {
	return typeof location < "u" ? location.href : new URL(`file://${process.cwd()}/`).href;
}
async function v(t) {
	if (/^https?:/.test(t)) {
		if (/\.wasm$/.test(new URL(t).pathname)) try {
			let e = await fetch(`${t}.zst`);
			if (e.ok) {
				let t = new Uint8Array(await e.arrayBuffer());
				if (c(t)) return l(t);
			}
		} catch {}
		return (await fetch(t)).arrayBuffer();
	}
	let { readFile: n } = await import("./__vite-browser-external-BApYF4Nn.js").then((t) => /* @__PURE__ */ e(t.default, 1)), { fileURLToPath: r } = await import("./__vite-browser-external-BApYF4Nn.js").then((t) => /* @__PURE__ */ e(t.default, 1));
	return (await n(t.startsWith("file:") ? r(t) : t)).buffer;
}
function y(e) {
	return {
		xglWatch: e.watch,
		xglViewable: e.viewable,
		xglTake: e.take,
		xglDone: e.done
	};
}
var b = class {
	constructor(e) {
		this.emit = e ?? (() => {});
	}
	log(e) {
		this.emit({
			kind: "log",
			text: e
		});
	}
	#e = null;
	#t = null;
	#n = null;
	#r = null;
	#i = null;
	#a = null;
	#o = null;
	#s = /* @__PURE__ */ new Map();
	#c = /* @__PURE__ */ new Map();
	#l = /* @__PURE__ */ new Map();
	#u = [];
	#d = 0;
	#f = /* @__PURE__ */ new Map();
	#p = 1;
	#m = [];
	#h = null;
	#g = null;
	#_ = {
		w: 0,
		h: 0
	};
	#v = 0;
	#y = /* @__PURE__ */ new Set();
	#b = 0;
	#x = 0;
	#S = null;
	#C = null;
	async start(e) {
		this.#g = e.wlChannel, this.#b = e.trace | 0, e.win && (this.#C = /* @__PURE__ */ new Map()), e.count && (this.#S = {
			at: Date.now(),
			n: /* @__PURE__ */ new Map(),
			polls: 0
		}), this.#v = e.token;
		let c = s(e.wlChannel);
		this.#_ = {
			w: c.w,
			h: c.h
		};
		let l = await g(e.xwaylandUrl);
		if (this.#e = await l({
			locateFile: (t) => e.xwaylandFiles?.[t] ?? new URL(t, new URL(e.xwaylandUrl, _())).href,
			print: (e) => this.log(e),
			printErr: (e) => this.log(e),
			noInitialRun: !0
		}), e.keymapUrl) {
			let t = new Uint8Array(await v(e.keymapUrl));
			try {
				this.#e.FS.mkdir("/xkb");
			} catch {}
			this.#e.FS.writeFile("/xkb/gex.xkm", t), this.log(`[hostx] keymap: ${t.length} bytes at /xkb/gex.xkm`);
		}
		let d = await v(e.hostwlUrl), m = await WebAssembly.instantiate(await WebAssembly.compile(d), { gex_host: {
			host_locate: (e, t) => this.#z(e, t),
			host_release: (e) => {
				let t = this.#f.get(e);
				t && (this.#f.delete(e), this.#B(t));
			},
			host_trace: (e, t) => this.log(this.#R(e, t).replace(/\n$/, ""))
		} });
		if (this.#t = m.exports, this.#n = m.exports.memory, e.wlTrace && this.#t.hw_set_trace?.(1), this.#t.hw_init(this.#_.w, this.#_.h), e.wlTrace && this.#t.hw_set_trace?.(1), e.kernel) {
			let o = e.kernel.module instanceof WebAssembly.Module ? e.kernel.module : await WebAssembly.compile(e.kernel.module), s = await WebAssembly.instantiate(o, { env: {
				memory: e.kernel.memory,
				...t(this.#e.wasmMemory, !1, e.kernel.spare),
				lazy_fetch: r(e.kernel.memory),
				block_io: a(e.kernel.memory),
				page_fs: u(e.kernel.memory)
			} }), c = e.kernel.stackTop ?? (s.exports.k_stack_area ? i(s.exports, "hostx") : 0);
			c && n(s.exports, c), this.#a = s.exports, this.#o = e.kernel.memory;
		}
		if (!this.#a) throw Error("the host X server needs the global kernel");
		this.#M(), this.#h = new o(e.wlChannel, () => this.emit({ kind: "wl" }), () => this.#v), this.#h.onPixels = (e) => this.emit({
			kind: "wl-pixels",
			...e
		}), this.#h.wakeAddr = () => ({
			addr: this.#a.k_wq_addr(this.#A) >>> 0,
			slots: this.#a.k_ws_addr(0) >>> 0
		});
		{
			let t = this.#h.firstForKernel() ? e.kernel.memory : void 0, n = !!e.wlChannel.pixels;
			(!n || t) && this.emit({
				kind: "wl-memory",
				token: this.#v,
				memory: n ? void 0 : this.#e.wasmMemory,
				kernel: t
			});
		}
		if (this.#e.gexos = this.#U(), e.rootful) {
			let e = f();
			e && (Object.assign(this.#e.gexos, y(p(e, this.#e, () => this.#h.block))), this.emit({
				kind: "x-gl",
				...e
			}));
		}
		let h = this.#E(e);
		this.log(`[hostx] Xwayland ${h.join(" ")}`), this.emit({ kind: "ready" });
		let b = this.#e.callMain(h);
		if (b instanceof Promise) {
			b.then(() => this.log("[hostx] the X server returned, which it should not"), (e) => this.log(`[hostx] the X server failed: ${e?.stack || e}`));
			return;
		}
		this.log("[hostx] the X server returned, which it should not");
	}
	#w(e, t) {
		this.#e.ccall("setenv", "number", [
			"string",
			"string",
			"number"
		], [
			e,
			t,
			1
		]), this.#e.ENV && (this.#e.ENV[e] = t);
	}
	#T(e) {
		return this.#e.ccall("getenv", "string", ["string"], [e]);
	}
	#E(e) {
		let t = (e.listen ? e.listen.map((e) => (this.#P(e), this.#D({
			kind: "listen",
			id: e
		}))) : ["\0/tmp/.X11-unix/X0", "/tmp/.X11-unix/X0"].map((e) => this.#O(e))).filter((e) => e >= 0);
		if (!t.length) throw Error("the X display name is already taken");
		let n = this.#D({ kind: "wl" }), r = e.rootful ? -1 : this.#D({ kind: "wm" });
		this.#w("WAYLAND_SOCKET", String(n)), this.#w("XDG_RUNTIME_DIR", "/tmp"), this.#w("DISPLAY", e.display ?? ":0"), this.log(`[hostx] wayland fd ${n}, wm fd ${r}, listen ${t.join(",")}, WAYLAND_SOCKET=${this.#T("WAYLAND_SOCKET")}`);
		let i = [
			e.display ?? ":0",
			...e.rootful ? [
				"-fullscreen",
				"-geometry",
				`${Math.max(1, this.#_?.w | 0)}x${Math.max(1, this.#_?.h | 0)}`
			] : ["-rootless"],
			"-nolock",
			"-noreset",
			"-ac",
			"-nokeymap",
			"-shm",
			...e.rootful ? [] : ["-wm", String(r)]
		];
		for (let e of t) i.push("-listenfd", String(e));
		return e.verbose && i.push("-verbose", String(e.verbose)), i;
	}
	#D(e) {
		let t = this.#e.FS.open("/dev/null", "r+");
		return this.#s.set(t.fd, e), t.fd;
	}
	#O(e) {
		let t = this.#I(e);
		return t < 0 ? (this.log(`[hostx] cannot bind ${JSON.stringify(e)}: errno ${-t}`), -1) : (this.#P(t), this.#D({
			kind: "listen",
			id: t
		}));
	}
	#k = -1;
	#A = 0;
	#j = 0;
	#M() {
		let e = this.#a;
		if (this.#k = e.k_ws_alloc(), this.#k < 0) throw Error("the host X server found no free wait slot");
		this.#A = e.k_wq_new(), e.k_wq_add(this.#A, this.#k), this.#j = e.k_ws_seq(this.#k);
	}
	#N(e, t) {
		let n = this.#C.get(e);
		if (!n) return;
		let r = new Uint8Array(n.buf.length + t.length);
		r.set(n.buf), r.set(t, n.buf.length);
		let i = new DataView(r.buffer), a = 0;
		for (;;) {
			let e = r.length - a;
			if (n.setup) {
				if (e < 12) break;
				n.le = r[a] === 108;
				let t = i.getUint16(a + 6, n.le), o = i.getUint16(a + 8, n.le), s = 12 + (t + 3 & -4) + (o + 3 & -4);
				if (e < s) break;
				a += s, n.setup = !1;
				continue;
			}
			if (e < 4) break;
			let t = i.getUint16(a + 2, n.le), o = 4;
			if (t === 0) {
				if (e < 8) break;
				t = i.getUint32(a + 4, n.le), o = 8;
			}
			let s = t * 4;
			if (s < o || e < s) break;
			let c = r[a];
			if (c === 18 && s >= o + 20) {
				let e = i.getUint32(a + o, n.le), t = i.getUint32(a + o + 4, n.le), c = i.getUint32(a + o + 16, n.le), l = r[a + o + 12];
				if (t === 67 && l === 8) {
					let t = r.subarray(a + o + 20, Math.min(a + s, a + o + 20 + c)), i = t.indexOf(0);
					n.named.set(e, new TextDecoder().decode(i < 0 ? t : t.subarray(0, i)));
				}
			} else if (c === 8 && s >= o + 4) {
				let e = i.getUint32(a + o, n.le);
				n.named.has(e) && !n.mapped.has(e) && (n.mapped.add(e), this.emit({
					kind: "win",
					text: `map 0x${e.toString(16)} "${n.named.get(e)}"`
				}));
			}
			a += s;
		}
		n.buf = r.slice(a);
	}
	#P(e) {
		this.#a.k_wq_add(this.#a.k_sock_queue(e), this.#k);
	}
	#F(e) {
		this.#a.k_wq_del(this.#a.k_sock_queue(e), this.#k);
	}
	#I(e) {
		let t = new TextEncoder().encode(e), n = this.#e._malloc(t.length);
		this.#e.HEAPU8.set(t, n);
		let r = this.#a.k_sock_bind(BigInt(n), t.length);
		return this.#e._free(n), r;
	}
	#L() {
		return (!this.#r || this.#r.buffer !== this.#n.buffer) && (this.#r = new Uint8Array(this.#n.buffer), this.#i = new Int32Array(this.#n.buffer)), this.#r;
	}
	#R(e, t) {
		return new TextDecoder().decode(this.#L().subarray(e, e + t));
	}
	#z(e, t) {
		let n = this.#f.get(e);
		this.#L();
		let r = this.#i;
		return n ? (r[t >> 2] = n.addr, r[(t >> 2) + 1] = n.size, 1) : (this.#H(`pool:${e}`, `[hostx] descriptor ${e} is not a pool (held: ${this.#f.size})`), r[t >> 2] = 0, r[(t >> 2) + 1] = 0, 0);
	}
	#B(e) {
		--e.refs > 0 || (this.#l.get(e.addr) === e && this.#l.delete(e.addr), this.#u.push({
			pool: e,
			gen: this.#h?.ok ? this.#h.generation : -1
		}));
	}
	#V() {
		if (!this.#u.length) return;
		let e = this.#h?.ok ? this.#h.drawnGeneration : Infinity, t = [];
		for (let n of this.#u) e > n.gen ? (this.#e._free(n.pool.addr), this.#d--, this.#S && this.#G("freed", n.pool.size)) : t.push(n);
		this.#u = t;
	}
	#H(e, t) {
		this.#y.has(e) || (this.#y.add(e), this.log(t));
	}
	#U() {
		let e = this, t = {
			socket: () => e.#D({ kind: "idle" }),
			bind(t, n, r) {
				let i = new TextDecoder().decode(e.#e.HEAPU8.subarray(n, n + r)), a = e.#I(i);
				return a < 0 ? a : (e.#P(a), e.#s.set(t, {
					kind: "listen",
					id: a
				}), 0);
			},
			connect(t, n, r) {
				let i = e.#a.k_sock_connect(BigInt(n), r);
				return i < 0 ? i : (e.#P(i), e.#s.set(t, {
					kind: "kernel",
					id: i
				}), 0);
			},
			accept(t) {
				let n = e.#s.get(t);
				if (!n || n.kind !== "listen") return -9;
				let r = e.#a.k_sock_accept(n.id);
				if (r < 0) return r;
				e.#P(r);
				let i = e.#D({
					kind: "kernel",
					id: r
				});
				return e.log(`[hostx] a guest connected to the X display (fd ${i})`), e.#C?.set(i, {
					setup: !0,
					big: !1,
					buf: /* @__PURE__ */ new Uint8Array(),
					named: /* @__PURE__ */ new Map(),
					mapped: /* @__PURE__ */ new Set()
				}), i;
			},
			close(t) {
				let n = e.#s.get(t);
				if (!n) return 0;
				(n.kind === "kernel" || n.kind === "listen") && (e.#F(n.id), e.#a.k_sock_close(n.id)), e.#s.delete(t), e.#C?.delete(t);
				let r = e.#c.get(t);
				r && (e.#c.delete(t), e.#B(r));
				try {
					e.#e.FS.close(e.#e.FS.getStream(t));
				} catch {}
				return 0;
			},
			readable(t) {
				let n = e.#s.get(t);
				if (e.#b && e.#H(`poll:${t}`, `[hostx] the server polls fd ${t} (${n?.kind ?? "unknown"})`), !n) return -1;
				switch (n.kind) {
					case "listen": return +!!e.#a.k_sock_pending(n.id);
					case "kernel": return +!!e.#a.k_sock_readable(n.id);
					case "wl": return +(e.#t.hw_wayland_pending() > 0);
					case "wm": return +(e.#t.hw_x_pending() > 0);
					default: return 0;
				}
			},
			writable(t) {
				let n = e.#s.get(t);
				return n ? n.kind === "kernel" ? +!!e.#a.k_sock_writable(n.id) : 1 : -1;
			},
			send(t, n, r, i, a) {
				let o = e.#s.get(t);
				if (!o) return -9;
				if (o.kind === "kernel") {
					let i = e.#a.k_sock_write(o.id, BigInt(n), r);
					return e.#S && i > 0 && e.#G(`out${t}`, i), i;
				}
				if (e.#S && e.#G(o.kind, r), o.kind === "wl" || o.kind === "wm") {
					let t = r + 3 & -4, s = e.#t.hw_scratch(t + a * 4);
					e.#L().set(e.#e.HEAPU8.subarray(n, n + r), s);
					for (let n = 0; n < a; n++) {
						let r = e.#e.HEAP32[(i >> 2) + n], a = o.kind === "wl" ? e.#c.get(r) : null, c = r;
						a && (c = e.#p++, e.#f.set(c, a), a.refs++), e.#i[(s + t >> 2) + n] = c;
					}
					if (a && e.#b) {
						let n = [];
						for (let r = 0; r < a; r++) n.push(e.#i[(s + t >> 2) + r]);
						e.#H(`fds:${n.join(",")}`, `[hostx] the server sent descriptor(s) ${n.join(",")} with ${r} bytes`);
					}
					return o.kind === "wl" ? e.#t.hw_wayland_receive(s, r, s + t, a) : e.#t.hw_x_receive(s, r), r;
				}
				return e.#H(`send:${o.kind}`, `[hostx] a write to a ${o.kind} descriptor went nowhere`), r;
			},
			recv(t, n, r, i, a, o) {
				let s = e.#s.get(t);
				if (!s) return -9;
				if (o && (e.#e.HEAP32[o >> 2] = 0), s.kind === "kernel") {
					let i = e.#a.k_sock_read(s.id, BigInt(n), r);
					return e.#S && i > 0 && e.#G(`in${t}`, i), e.#C && i > 0 && e.#N(t, e.#e.HEAPU8.subarray(n, n + i)), i;
				}
				if (s.kind === "wl" || s.kind === "wm") {
					let t = e.#t.hw_scratch(r), c = s.kind === "wl" ? e.#t.hw_wayland_take(t, r) : e.#t.hw_x_take(t, r);
					if (!c) return -11;
					if (e.#e.HEAPU8.set(e.#L().subarray(t, t + c), n), s.kind === "wl" && e.#m.length && o && a > 0) {
						let t = e.#m.splice(0, a);
						for (let n = 0; n < t.length; n++) e.#e.HEAP32[(i >> 2) + n] = t[n];
						e.#e.HEAP32[o >> 2] = t.length;
					}
					return c;
				}
				return -11;
			},
			shm(t, n) {
				let r = e.#D({ kind: "pool" });
				return e.#c.set(r, {
					addr: t,
					size: n,
					refs: 1,
					maps: 0
				}), e.#d++, r;
			},
			shmAddr(t) {
				let n = e.#c.get(t);
				return n ? (n.refs++, n.maps++, e.#l.set(n.addr, n), n.addr) : 0;
			},
			shmUnmap(t) {
				let n = e.#l.get(t);
				return !n || !n.maps ? 0 : (--n.maps === 0 && e.#l.delete(t), e.#B(n), 0);
			},
			tick() {
				try {
					e.#J();
				} catch (t) {
					e.#H("tick", `[hostx] the compositor turn failed: ${t?.stack || t}`);
				}
			},
			wait(t) {
				let n = e.#a, r = e.#k, i = e.#j, a = BigInt(Math.max(1, t)) * 1000000n;
				return n.k_ws_park(r, i, a), e.#j = n.k_ws_seq(r), 0;
			}
		};
		if (!this.#b) return t;
		let n = {}, r = this.#b;
		for (let [e, i] of Object.entries(t)) {
			if (e === "tick" || e === "wait" || e === "readable" || e === "writable") {
				n[e] = i;
				continue;
			}
			n[e] = (...t) => {
				let n = i(...t);
				return r-- > 0 && this.log(`[hostx] ${e}(${t.join(", ")}) = ${n}`), n;
			};
		}
		return n;
	}
	#W() {
		let e = 65536, t = this.#t.hw_scratch(e), n = this.#t.hw_keymap_take(t, e);
		if (!n) return;
		let r = this.#e._malloc(n);
		this.#e.HEAPU8.set(this.#L().subarray(t, t + n), r);
		let i = this.#D({ kind: "pool" });
		this.#c.set(i, {
			addr: r,
			size: n,
			refs: Infinity,
			maps: 0
		}), this.#m.push(i), this.log(`[hostx] keymap event: ${n} bytes as fd ${i}`);
	}
	#G(e, t) {
		let n = this.#S.n;
		n.set(e, (n.get(e) ?? 0) + t);
	}
	#K = 0;
	#q() {
		let e = this.#t, t = this.#h;
		if (!e.hw_clip_take || !t) return;
		let n = e.hw_scratch(h), r = e.hw_clip_take(n, h);
		r >= 0 && (this.#K = t.clipSet(this.#n, n, r));
		let i = t.clipSerial();
		if (i && i !== this.#K) {
			this.#K = i, n = e.hw_scratch(h);
			let r = t.clipGet(this.#n, n, h);
			e.hw_clip_set(n, Math.min(r, h));
		}
	}
	#J() {
		if (this.#S) {
			let e = this.#S;
			if (e.polls++, Date.now() - e.at >= 1e3) {
				let t = [...e.n].map(([e, t]) => `${e}=${t}`).join(" ");
				this.log(`[hostx-count] turns=${e.polls} pub=${this.#x} pools=${this.#d} ${t}`), e.n.clear(), e.polls = 0, e.at = Date.now();
			}
		}
		globalThis.GEX_HOSTX_TICK?.();
		let e = this.#t;
		this.#V(), e.hw_tick(), this.#W();
		let t = s(this.#g);
		if ((t.w !== this.#_.w || t.h !== this.#_.h) && (this.#_ = {
			w: t.w,
			h: t.h
		}, e.hw_set_output(t.w, t.h)), this.#q(), e.hw_wants_input()) {
			let t = e.hw_scratch(m * 8 * 4), n = this.#h.pollInput(this.#n, t, m);
			n && e.hw_input(t, n);
		}
		if (e.hw_dirty()) {
			let t = e.hw_scratch(40960), n = e.hw_scene(t, 64);
			this.#h.publish(this.#n, t, n, this.#e.wasmMemory);
			let r = this.#x++;
			(r < 5 || r >= 10 && /^10*$/.test(String(r))) && this.log(`[hostx] published ${n} surface(s) as token ${this.#h.token}${this.#h.ok ? "" : " (no block in the arena!)"}`);
		}
		let n = e.hw_failed(e.hw_scratch(256), 256);
		n && this.#H("failed", `[hostx] the compositor dropped the X server: ${this.#R(e.hw_scratch(256), n)}`);
	}
};
//#endregion
export { b as HostX };
