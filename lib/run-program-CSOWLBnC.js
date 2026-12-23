import { r as e } from "./rolldown-runtime-B0aSnxlc.js";
import { n as t, t as n } from "./runtime-BifSHWv_.js";
import { r } from "./page-env-D1b6oneQ.js";
import { i, n as a, r as o } from "./blocks-De1zG1UQ.js";
import { a as s, c, i as l, n as u, o as d, r as f, t as p } from "./internal-DCcnftmK.js";
import { n as m, t as h } from "./page-fs-CTwAhGuB.js";
import { t as g } from "./net-D6vDspxi.js";
//#region ../src/process.js
var _ = new TextEncoder();
function v(e) {
	if (typeof e == "string") return _.encode(e);
	if (e instanceof ArrayBuffer) return new Uint8Array(e.slice(0));
	if (ArrayBuffer.isView(e)) return new Uint8Array(e.buffer, e.byteOffset, e.byteLength).slice();
	throw TypeError("write: a string or bytes");
}
var y = class extends Event {
	constructor(e) {
		super("data"), this.data = e;
	}
}, ee = class extends EventTarget {
	#e;
	constructor(e) {
		super(), this.#e = e;
	}
	write(e) {
		this.#e.write(v(e));
	}
	resize(e, t) {
		this.#e.resize(e | 0, t | 0);
	}
}, te = class extends EventTarget {
	#e;
	#t = null;
	#n = null;
	#r = 0;
	#i = null;
	#a = null;
	#o;
	#s;
	#c;
	#l;
	#u = [];
	#d = null;
	constructor({ argv: e, stdio: t, encoding: n, untilExit: r = !1, read: i, unread: a, write: o, closeStdin: c, resize: l, kill: u, kick: d, release: f, windows: m }) {
		if (super(), this.argv = [...e], this.#e = {
			write: o,
			closeStdin: c,
			resize: l,
			kill: u,
			kick: d,
			release: f,
			windows: m
		}, this.started = new Promise((e, t) => {
			this.#o = e, this.#s = t;
		}), this.exited = new Promise((e, t) => {
			this.#c = e, this.#l = t;
		}), this.started.catch(() => {}), this.exited.catch(() => {}), this.pty = null, this.stdin = this.stdout = this.stderr = null, t === "pty") n && (this.#i = new TextDecoder(n)), this.pty = new ee({
			write: o,
			resize: l
		}), this.#r = 1;
		else if (t === "pipe") {
			this.stdin = new WritableStream({
				write: (e) => o(v(e)),
				close: () => c(),
				abort: () => c()
			});
			let e = r ? () => this.#n !== null : null, t = async (e) => {
				for (; await i(e););
				this.#r--, this.#f();
			}, n = (n) => new ReadableStream({
				pull: async (r) => {
					let a = this.#a ? null : await i(n, e);
					if (a) return r.enqueue(a);
					if (this.#a) return r.error(this.#a);
					if (r.close(), a === void 0) return void t(n);
					this.#r--, this.#f();
				},
				cancel: () => {
					a(n), this.#r--, this.#f();
				}
			}, { highWaterMark: 0 });
			this.stdout = n(1), this.stderr = n(2), this.#r = 2;
		}
		let h = this.#e;
		this[p] = {
			started: (e) => {
				this.#t = e, this.#o(e);
				for (let t of this.#u.splice(0)) h.kill(e, t);
			},
			failed: (e) => {
				let t = typeof e == "number" ? Object.assign(/* @__PURE__ */ Error(`${this.argv[0]}: ${e === 2 ? "no such program" : e === 13 ? "permission denied" : e === 8 ? "not a program gex can run" : `could not start (errno ${e})`}`), { errno: e }) : e;
				this.#a = t, this.#s(t), this.#l(t), this.dispatchEvent(Object.assign(new Event("error"), { error: t }));
			},
			data: (e) => {
				e ? this.pty?.dispatchEvent(new y(this.#i ? this.#i.decode(e, { stream: !0 }) : e)) : (this.#r--, this.#f());
			},
			drained: () => this.#m ? Promise.resolve() : new Promise((e) => {
				let t = this.#d;
				this.#d = () => {
					t?.(), e();
				};
			}),
			exit: ({ code: e, signal: t, shutdown: n }) => {
				this.#n || (this.#n = {
					code: e,
					signal: t ? s(t) : null
				}, n ? this.#r = 0 : r && h.kick?.(), this.#f());
			}
		};
	}
	#f() {
		this.#n && (this.#p || (this.#p = !0, this.#c(this.#n), this.dispatchEvent(Object.assign(new Event("exit"), this.#n))), this.#r <= 0 && !this.#m && (this.#m = !0, this.#d?.(), this.#e.release()));
	}
	#p = !1;
	#m = !1;
	get pid() {
		return this.#t;
	}
	kill(e = "SIGTERM") {
		this.#n || (this.#t === null ? this.#u.push(e) : this.#e.kill(this.#t, e));
	}
	windows() {
		return this.#t === null ? [] : this.#e.windows?.(this.#t) ?? [];
	}
}, b = 2, ne = class {
	#e = null;
	#t = null;
	onActivity = () => {};
	set(e) {
		this.#e = e, "rings" in e && (e.rings = this.#t), e.onActivity = (...e) => this.onActivity(...e);
	}
	get rings() {
		return this.#t;
	}
	set rings(e) {
		this.#t = e, this.#e && "rings" in this.#e && (this.#e.rings = e);
	}
	get pageHosts() {
		return this.#e?.pageHosts;
	}
	open() {
		return this.#e ? this.#e.open() : 0;
	}
	connect(e, t, n) {
		this.#e?.connect(e, t, n);
	}
	status(e) {
		return this.#e ? this.#e.status(e) : b;
	}
	send(e, t) {
		return this.#e ? this.#e.send(e, t) : -1;
	}
	recv(e, t) {
		return this.#e ? this.#e.recv(e, t) : 0;
	}
	peek(e, t) {
		return this.#e ? this.#e.peek(e, t) : 0;
	}
	frame(e, t, n) {
		return this.#e ? this.#e.frame(e, t, n) : 0;
	}
	available(e) {
		return this.#e ? this.#e.available(e) : -1;
	}
	dup(e) {
		return this.#e ? this.#e.dup(e) : 0;
	}
	close(e) {
		this.#e?.close(e);
	}
	refill(e) {
		return this.#e?.refill?.(e) ?? 0;
	}
}, re = {
	1: "EPERM",
	2: "ENOENT",
	9: "EBADF",
	11: "EAGAIN",
	13: "EACCES",
	17: "EEXIST",
	18: "EXDEV",
	20: "ENOTDIR",
	21: "EISDIR",
	22: "EINVAL",
	28: "ENOSPC",
	36: "ENAMETOOLONG",
	39: "ENOTEMPTY",
	40: "ELOOP",
	32: "EPIPE",
	91: "EPROTOTYPE",
	98: "EADDRINUSE",
	104: "ECONNRESET",
	107: "ENOTCONN",
	111: "ECONNREFUSED"
};
function x(e, t) {
	let n = re[-e] ?? `errno ${-e}`;
	return Object.assign(/* @__PURE__ */ Error(`${n}: ${t}`), {
		code: n,
		errno: -e
	});
}
async function S() {
	if (typeof Worker == "function") return new Worker(new URL(
		/* @vite-ignore */
		"" + new URL("assets/kernel-worker-BmOqCWEr.js", import.meta.url).href,
		"" + import.meta.url
	), {
		type: "module",
		name: "gex-kernel"
	});
	let { Worker: t } = await import("./__vite-browser-external-BApYF4Nn.js").then((t) => /* @__PURE__ */ e(t.default, 1));
	return new t(new URL(import.meta.url.replace(/[^/]*$/, "kernel-worker.js")));
}
var ie = class e {
	#e;
	#t = 1;
	#n = /* @__PURE__ */ new Map();
	#r;
	#i = /* @__PURE__ */ new Set();
	#a = null;
	#o = !1;
	#s = -1;
	#c = 0;
	#l = /* @__PURE__ */ new Set();
	#u = [];
	#d = !1;
	#f = !1;
	static async start(t) {
		let n = new e(await S(), t.memory);
		return n.#i = new Set(await n.#m("start", { spec: t })), n;
	}
	static singleWorker() {
		throw Error("this build has no single-thread mode");
	}
	static async startSingle(t, n, r = e.singleWorker()) {
		let i = new e(r, null, n);
		return i.#i = new Set(await i.#m("start", { spec: t })), i;
	}
	post(e, t = []) {
		this.#e.postMessage(e, t);
	}
	ask(e, t = {}) {
		return this.#m(e, t);
	}
	has(e) {
		return this.#i.has(e);
	}
	constructor(e, t, n = null) {
		this.#e = e, this.#r = t, this.#f = !1;
		let r = (e) => {
			let t = this.#n.get(e?.call);
			t && (this.#n.delete(e.call), e.error ? t.reject(Object.assign(Error(e.error.message), { workerStack: e.error.stack })) : t.resolve(e.value));
		}, i = (e) => this.#p(/* @__PURE__ */ Error(`the kernel Worker failed: ${e?.message ?? e}`));
		e.addEventListener ? (e.addEventListener("message", (e) => r(e.data)), e.addEventListener("error", i)) : (e.on("message", r), e.on("error", i));
	}
	#p(e) {
		for (let t of this.#n.values()) t.reject(e);
		this.#n.clear();
	}
	#m(e, t) {
		if (this.#o) return Promise.reject(/* @__PURE__ */ Error("the kernel is stopped"));
		let n = this.#t++;
		return new Promise((r, i) => {
			this.#n.set(n, {
				resolve: r,
				reject: i
			}), this.#e.postMessage({
				call: n,
				op: e,
				...t
			});
		});
	}
	calls(e) {
		for (let t of e) for (let e of t.a ?? []) {
			let t = e?.in ?? e?.ptr;
			t instanceof Uint8Array && t.byteLength !== t.buffer.byteLength && !(t.buffer instanceof SharedArrayBuffer) && (e.in === void 0 ? e.ptr = t.slice() : e.in = t.slice());
		}
		if (!this.#a) {
			let e = this.#a = {
				groups: [],
				done: []
			};
			queueMicrotask(() => {
				this.#a = null, this.#m("calls", { groups: e.groups }).then((t) => e.done.forEach(([e], n) => e(t[n])), (t) => e.done.forEach(([, e]) => e(t)));
			});
		}
		let t = this.#a;
		return t.groups.push(e), new Promise((e, n) => t.done.push([e, n]));
	}
	async call(e, ...t) {
		return (await this.calls([{
			f: e,
			a: t
		}]))[0];
	}
	async r(e, ...t) {
		return (await this.call(e, ...t)).r;
	}
	words() {
		return new Int32Array(this.#r.buffer);
	}
	async watch(e) {
		!e || this.#l.has(e) || (this.#l.add(e), await (this.#h ??= this.#g()), await this.r("k_wq_add", e, this.#s));
	}
	prepareWatch() {
		return this.#h ??= this.#g();
	}
	#h = null;
	async #g() {
		let [{ r: e }, { r: t }] = await this.calls([{ f: "k_ws_alloc" }, {
			f: "k_ws_addr",
			a: [{ ref: 0 }]
		}]);
		if (e < 0) throw Error("the runtime found no free wait slot in the kernel");
		this.#s = e, this.#c = t >>> 0 >>> 2;
	}
	async unwatch(e) {
		!this.#l.delete(e) || this.#o || await this.r("k_wq_del", e, this.#s).catch(() => {});
	}
	seq() {
		return this.#s < 0 ? 0 : Atomics.load(this.words(), this.#c);
	}
	changed(e) {
		return this.#o || this.seq() !== e ? Promise.resolve() : new Promise((t) => {
			this.#u.push([e, t]), this.#_();
		});
	}
	async #_() {
		if (!this.#d) {
			for (this.#d = !0; this.#u.length && !this.#o;) {
				let e = this.seq(), t = this.#u.filter(([t, n]) => t === e || void n());
				if (this.#u = t, !t.length) break;
				let n = Atomics.waitAsync(this.words(), this.#c, e, 3e4);
				n.async && await n.value === "timed-out" && this.#u.splice(0).forEach(([, e]) => e());
			}
			this.#d = !1;
		}
	}
	kick() {
		this.#u.splice(0).forEach(([, e]) => e());
	}
	terminate() {
		this.#o = !0, this.#e.terminate(), this.#p(/* @__PURE__ */ Error("the kernel is stopped")), this.#u.splice(0).forEach(([, e]) => e());
	}
}, ae = class extends EventTarget {
	#e;
	#t = null;
	#n = !1;
	#r = !1;
	#i = !1;
	constructor({ read: e, write: t, closeStdin: n, release: r }) {
		super(), this.#e = {
			write: t,
			closeStdin: n,
			release: r
		}, this.readable = new ReadableStream({
			start: (e) => {
				this.#t = e;
			},
			pull: async (t) => {
				let n;
				try {
					n = this.#n ? null : await e();
				} catch (e) {
					return t.error(e), this.close();
				}
				if (n) return t.enqueue(n);
				try {
					t.close();
				} catch {}
				this.#r = !0, this.#a();
			},
			cancel: () => {
				this.#r = !0, this.#a();
			}
		}, { highWaterMark: 0 }), this.writable = new WritableStream({
			start: (e) => e.signal?.addEventListener("abort", () => this.close()),
			write: async (e) => {
				let n = e instanceof Uint8Array ? e.slice() : typeof e == "string" ? new TextEncoder().encode(e) : new Uint8Array(e), r = this.#n ? -32 : await t(n);
				if (r < 0) throw x(r, "write");
			},
			close: async () => {
				this.#n || await n(), this.#i = !0, this.#a();
			},
			abort: () => this.close()
		}), this[p] = { exit: () => {
			try {
				this.#t?.close();
			} catch {}
			this.#o();
		} };
	}
	#a() {
		this.#r && this.#i && this.#o();
	}
	#o() {
		this.#n || (this.#n = !0, this.#e.release(), this.dispatchEvent(new Event("close")));
	}
	close() {
		if (!this.#n) {
			try {
				this.#t?.close();
			} catch {}
			this.#o();
		}
	}
}, oe = class {
	#e;
	#t;
	#n = !1;
	#r = null;
	constructor(e, { take: t, close: n, ready: r }) {
		this.path = e, this.ready = r, this.ready.catch(() => {}), this.#e = t, this.#t = n;
	}
	async accept() {
		return await this.ready, this.#n ? null : this.#e();
	}
	close() {
		return this.#n || (this.#n = !0, this.#r = this.#t()), this.#r;
	}
	get closed() {
		return this.#n;
	}
	async *[Symbol.asyncIterator]() {
		try {
			for (let e; e = await this.accept();) yield e;
		} finally {
			await this.close();
		}
	}
}, C = {
	STAT: 1,
	LSTAT: 2,
	READDIR: 3,
	OPEN: 4,
	READ: 5,
	WRITE: 6,
	CLOSE: 7,
	MKDIR: 8,
	UNLINK: 9,
	RMDIR: 10,
	RENAME: 11,
	TRUNCATE: 12,
	CHMOD: 13,
	UTIMES: 14,
	READLINK: 15,
	SYMLINK: 16,
	HOSTCALL: 17,
	HOSTREAD: 18,
	HOSTDONE: 19
}, w = {
	ACCMODE: 3,
	WRONLY: 1,
	RDWR: 2,
	CREAT: 64,
	EXCL: 128,
	TRUNC: 512,
	APPEND: 1024
}, T = {
	EPERM: 1,
	ENOENT: 2,
	EIO: 5,
	EBADF: 9,
	EAGAIN: 11,
	ENOMEM: 12,
	EACCES: 13,
	EBUSY: 16,
	EEXIST: 17,
	EXDEV: 18,
	ENODEV: 19,
	ENOTDIR: 20,
	EISDIR: 21,
	EINVAL: 22,
	EFBIG: 27,
	ENOSPC: 28,
	EROFS: 30,
	ENAMETOOLONG: 36,
	ENOSYS: 38,
	ENOTEMPTY: 39,
	ELOOP: 40,
	ENOTSUP: 95,
	EOPNOTSUPP: 95,
	ETIMEDOUT: 110
}, E = {
	file: 1,
	directory: 2,
	symlink: 3
}, D = 32;
function O(e) {
	if (Number.isInteger(e?.errno) && e.errno !== 0) return -Math.abs(e.errno);
	let t = typeof e?.code == "string" ? e.code : null;
	return t && T[t] ? -T[t] : e?.name === "NotFoundError" ? -T.ENOENT : e?.name === "TypeMismatchError" ? -T.ENOTDIR : e?.name === "NoModificationAllowedError" || e?.name === "NotAllowedError" ? -T.EACCES : e?.name === "QuotaExceededError" ? -T.ENOSPC : e?.name === "InvalidModificationError" ? -T.ENOTEMPTY : -T.EIO;
}
var k = (e) => Object.assign(Error(e), { code: e });
function A(e) {
	let t = typeof e?.type == "string" ? e.type : e?.isDirectory?.() ? "directory" : e?.isSymbolicLink?.() ? "symlink" : "file";
	return E[t === "dir" ? "directory" : t] ?? 1;
}
function se(e, t, n) {
	let r = A(n), i = Number.isInteger(n?.mode) ? n.mode & 4095 : r === 2 ? 493 : 420, a = n?.mtime instanceof Date ? n.mtime.getTime() : Number(n?.mtimeMs ?? n?.mtime ?? 0);
	e.setUint32(t, r, !0), e.setUint32(t + 4, i, !0), e.setBigUint64(t + 8, BigInt(Math.max(0, Math.floor(Number(n?.size ?? 0)))), !0), e.setBigInt64(t + 16, BigInt(Math.floor(a / 1e3)), !0);
	let o = Number(n?.ino ?? 0);
	e.setBigUint64(t + 24, BigInt(Number.isFinite(o) && o > 0 ? Math.floor(o) : 0), !0);
}
var ce = class {
	#e;
	#t;
	#n;
	#r = /* @__PURE__ */ new Map();
	#i = /* @__PURE__ */ new Map();
	#a = 1;
	#o = 1;
	#s = 0;
	#c = /* @__PURE__ */ new Map();
	#l = !1;
	#u;
	#d = /* @__PURE__ */ new Map();
	#f = 1;
	constructor(e, { shared: t = !0 } = {}) {
		this.#u = e, t && (this.#e = m(), this.#t = new Int32Array(this.#e), this.#n = new Uint8Array(this.#e), this.#p());
	}
	get control() {
		return { ctl: this.#e };
	}
	async request(e, t) {
		try {
			let [n, r] = await this.#g(e);
			return [n, r ? r.subarray(0, Math.min(r.length, t)) : null];
		} catch (e) {
			return [O(e), null];
		}
	}
	add(e) {
		let t = this.#o++;
		return this.#r.set(t, e), this.#p(), t;
	}
	remove(e) {
		this.#r.delete(e);
		for (let [t, n] of this.#i) n.id === e && this.#i.delete(t);
	}
	#p() {
		if (this.#l || !this.#e) return;
		this.#l = !0;
		let e = () => {
			this.#m();
			let t = Atomics.waitAsync(this.#t, 0, this.#s);
			t.async ? t.value.then(e) : queueMicrotask(e);
		};
		e();
	}
	#m() {
		this.#s = Atomics.load(this.#t, 0);
		for (let e = 0; e < 8; e++) {
			let t = (64 + e * h) / 4;
			Atomics.compareExchange(this.#t, t, 2, 3) === 2 && this.#h(e).catch(() => {});
		}
	}
	async #h(e) {
		let t = (64 + e * h) / 4, n = 64 + e * h + 16, r = this.#t[t + 2], i = this.#n.slice(n, n + r), a, o = null;
		try {
			[a, o] = await this.#g(i);
		} catch (e) {
			a = O(e), o = null;
		}
		let s = o ? Math.min(o.length, h - 16) : 0;
		s && this.#n.set(o.subarray(0, s), n), this.#t[t + 1] = a, this.#t[t + 3] = s, Atomics.store(this.#t, t, 4), Atomics.notify(this.#t, t);
	}
	async #g(e) {
		let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = t.getUint32(0, !0), r = t.getUint32(4, !0), i = t.getUint32(8, !0), a = t.getUint32(12, !0), o = t.getUint32(16, !0), s = t.getUint32(20, !0), c = Number(t.getBigUint64(24, !0)), l = 32, u = () => {
			let n = t.getUint32(l, !0), r = new TextDecoder().decode(e.subarray(l + 4, l + 4 + n));
			return l += 4 + n, r;
		}, d = e.length > l ? u() : "", f = e.length > l ? u() : "", p = e.subarray(l);
		if (n === C.HOSTCALL) return this.#v(p);
		if (n === C.HOSTREAD) {
			let e = this.#d.get(i);
			if (!e) throw k("EBADF");
			let t = e.subarray(c, c + s);
			return [t.length, t];
		}
		if (n === C.HOSTDONE) return this.#d.delete(i), [0, null];
		let m = n === C.READ || n === C.WRITE || n === C.CLOSE ? this.#r.get(this.#i.get(i)?.id) : this.#r.get(r);
		if (!m) throw k("ENODEV");
		let h = (e) => {
			let t = new Uint8Array(D);
			return se(new DataView(t.buffer), 0, e), t;
		};
		switch (n) {
			case C.STAT: return [0, h(await m.stat(d))];
			case C.LSTAT: return [0, h(await (m.lstat ?? m.stat).call(m, d))];
			case C.READDIR: return this.#b(m, r, d, c);
			case C.OPEN: return this.#y(m, r, d, a, o);
			case C.READ: {
				let e = this.#i.get(i), t = await m.read(e.h, c, s), n = t instanceof Uint8Array ? t : new Uint8Array(t ?? []);
				return [Math.min(n.length, s), n];
			}
			case C.WRITE: {
				let e = this.#i.get(i), t = await m.write(e.h, c, p.slice());
				return [Number.isInteger(t) ? t : p.length, null];
			}
			case C.CLOSE: {
				let e = this.#i.get(i);
				return this.#i.delete(i), await m.close?.(e.h), [0, null];
			}
			case C.MKDIR: return await m.mkdir(d, o & 4095), [0, null];
			case C.UNLINK: return await m.unlink(d), [0, null];
			case C.RMDIR: return await (m.rmdir ?? m.unlink).call(m, d), [0, null];
			case C.RENAME: return await m.rename(d, f), [0, null];
			case C.TRUNCATE: {
				if (!m.truncate) throw k("EPERM");
				let e = i === 4294967295 ? void 0 : this.#i.get(i)?.h;
				return await m.truncate(d, c, e), [0, null];
			}
			case C.CHMOD: return await m.chmod?.(d, o & 4095), [0, null];
			case C.UTIMES: return await m.utimes?.(d, /* @__PURE__ */ new Date(c * 1e3)), [0, null];
			case C.READLINK:
				if (!m.readlink) throw k("EINVAL");
				return this.#_(new TextEncoder().encode(await m.readlink(d)));
			case C.SYMLINK:
				if (!m.symlink) throw k("EPERM");
				return await m.symlink(d, f), [0, null];
			default: throw k("ENOSYS");
		}
	}
	#_(e) {
		return [e.length, e];
	}
	async #v(e) {
		let t = e.indexOf(0), n = new TextDecoder().decode(e.subarray(0, t < 0 ? e.length : t)), r = t < 0 ? "" : new TextDecoder().decode(e.subarray(t + 1)), { ok: i, text: a } = await this.#u(n, r), o = new TextEncoder().encode(a), s = new Uint8Array(1 + o.length);
		s[0] = +!i, s.set(o, 1);
		let c = this.#f++, l = s.subarray(0, 131072);
		l.length < s.length && this.#d.set(c, s);
		let u = new Uint8Array(4 + l.length);
		return new DataView(u.buffer).setUint32(0, c, !0), u.set(l, 4), [s.length, u];
	}
	async #y(e, t, n, r, i) {
		let a = null;
		try {
			a = await e.stat(n);
		} catch (e) {
			if (O(e) !== -T.ENOENT || !(r & w.CREAT)) throw e;
		}
		if (a && r & w.CREAT && r & w.EXCL) throw k("EEXIST");
		let o = /* @__PURE__ */ new Uint8Array(36), s = new DataView(o.buffer);
		if (a && A(a) === E.directory) return se(s, 0, a), s.setInt32(D, -1, !0), [0, o];
		let c = r & w.ACCMODE, l = await e.open(n, {
			read: c !== w.WRONLY,
			write: c === w.WRONLY || c === w.RDWR,
			create: !!(r & w.CREAT),
			truncate: !!(r & w.TRUNC),
			exclusive: !!(r & w.EXCL),
			append: !!(r & w.APPEND),
			mode: i & 4095
		});
		if (!a || r & w.TRUNC) try {
			a = await e.stat(n);
		} catch {
			a = {
				type: "file",
				size: 0,
				mode: i & 4095,
				mtime: Date.now()
			};
		}
		let u = this.#a++;
		return this.#i.set(u, {
			id: t,
			h: l
		}), se(s, 0, a), s.setInt32(D, u, !0), [0, o];
	}
	async #b(e, t, n, r) {
		let i = `${t}:${n}`, a = r > 0 ? this.#c.get(i) : null;
		if (!a) {
			let t = await e.readdir(n);
			a = [];
			for (let r of t) if (typeof r == "string") {
				let t = E.file;
				try {
					t = A(await e.lstat?.(`${n.replace(/\/$/, "")}/${r}`) ?? await e.stat(`${n.replace(/\/$/, "")}/${r}`));
				} catch {}
				a.push([r, t]);
			} else a.push([r.name, A(r)]);
			a = a.filter(([e]) => e && e !== "." && e !== ".."), this.#c.set(i, a);
		}
		let o = new Uint8Array(h - 16), s = 0, c = 0, l = new TextEncoder();
		for (let e = r; e < a.length; e++) {
			let t = l.encode(a[e][0]);
			if (s + 3 + t.length > o.length) break;
			o[s] = a[e][1], o[s + 1] = t.length & 255, o[s + 2] = t.length >> 8, o.set(t, s + 3), s += 3 + t.length, c++;
		}
		return c === 0 && this.#c.delete(i), [c, o.subarray(0, s)];
	}
}, j = new TextEncoder(), M = new TextDecoder(), le = -34, ue = 128, de = 512, fe = 1024, pe = 65536, me = 131072, N = 4 << 20, P = 16 << 20, he = 72, ge = 1, _e = [
	"file",
	"directory",
	"symlink",
	"chardev",
	"fifo",
	"socket"
], F = () => BigInt(Math.trunc(Date.now() / 1e3)), ve = 32 << 20;
async function I(e, t, n) {
	let r = [], i = 0, a = async () => {
		if (!r.length) return;
		let t = performance.now(), a = await e.calls(r);
		if (globalThis.__gexBootTrace) {
			let e = {};
			for (let t of r) e[t.f] = (e[t.f] ?? 0) + 1;
			console.warn(`[boot] batch ${r.length} calls, ${(i / 1048576).toFixed(1)} MiB, ${(performance.now() - t).toFixed(0)} ms: ${JSON.stringify(e)}`);
		}
		n && a.forEach((e, t) => n(e.r, r[t])), r = [], i = 0;
	};
	for (let e of t) {
		let t = (e.a ?? []).reduce((e, t) => e + (t?.in?.length ?? 0), 0);
		i + t > ve && await a(), r.push(e), i += t;
	}
	await a();
}
var ye = 4 << 20, L = class {
	#e;
	#t;
	#n = /* @__PURE__ */ new Uint8Array(4259840);
	#r = new DataView(this.#n.buffer);
	#i = 0;
	constructor(e, t) {
		this.#e = e, this.#t = t;
	}
	#a(e) {
		this.#i + e > ye && this.flush(), e > this.#n.length && (this.#n = new Uint8Array(e), this.#r = new DataView(this.#n.buffer));
	}
	#o(e) {
		this.#r.setUint8(this.#i, e), this.#i += 1;
	}
	#s(e) {
		this.#r.setUint32(this.#i, e >>> 0, !0), this.#i += 4;
	}
	#c(e) {
		this.#r.setBigUint64(this.#i, BigInt.asUintN(64, BigInt(e)), !0), this.#i += 8;
	}
	#l(e) {
		this.#s(e.length), this.#n.set(e, this.#i), this.#i += e.length;
	}
	lazy(e, t, n, r) {
		if (!this.#t) {
			this.#e.push({
				f: "k_fs_add_lazy",
				a: [
					{ in: e },
					{ in: t },
					BigInt(n)
				]
			}), r !== void 0 && this.#e.push({
				f: "k_fs_chmod",
				a: [{ in: e }, r]
			});
			return;
		}
		let i = j.encode(e), a = j.encode(t);
		this.#a(25 + i.length + a.length), this.#o(1), this.#s(r ?? 4294967295), this.#c(n), this.#l(i), this.#l(a);
	}
	symlink(e, t) {
		if (!this.#t) return void this.#e.push({
			f: "k_fs_symlink",
			a: [{ in: e }, { in: t }]
		});
		let n = j.encode(e), r = j.encode(t);
		this.#a(9 + n.length + r.length), this.#o(2), this.#l(n), this.#l(r);
	}
	mtime(e, t) {
		if (!this.#t) return void this.#e.push({
			f: "k_fs_set_mtime",
			a: [{ in: e }, BigInt(Math.trunc(t))]
		});
		let n = j.encode(e);
		this.#a(13 + n.length), this.#o(3), this.#c(Math.trunc(t)), this.#l(n);
	}
	chmod(e, t) {
		if (!this.#t) return void this.#e.push({
			f: "k_fs_chmod",
			a: [{ in: e }, t]
		});
		let n = j.encode(e);
		this.#a(9 + n.length), this.#o(4), this.#s(t), this.#l(n);
	}
	flush() {
		this.#i &&= (this.#e.push({
			f: "k_fs_seed",
			a: [{ in: this.#n.slice(0, this.#i) }]
		}), 0);
	}
};
function R(e, t, n, r) {
	let i = typeof n == "string" ? j.encode(n) : n;
	e.push({
		f: "k_fs_add",
		a: [{ in: t }, { in: i.subarray(0, P) }]
	});
	for (let n = P; n < i.length; n += P) e.push({
		f: "k_fs_add_part",
		a: [
			{ in: t },
			BigInt(n),
			{ in: i.subarray(n, n + P) }
		]
	});
	r[t] !== void 0 && e.push({
		f: "k_fs_chmod",
		a: [{ in: t }, r[t]]
	});
}
var z = class {
	#e;
	constructor(e) {
		this.#e = e;
	}
	background = null;
	async real(e, t = !0) {
		let { r: n, out: [r] } = await this.#e.call("k_fs_walk", { in: e }, { in: "" }, +!!t, { out: 4096 });
		if (n < 0) return e;
		let i = M.decode(r.subarray(0, n & (1 << 30) - 1));
		return i.startsWith("/") ? i : `/${i}`;
	}
	async open(e, t = 0, n = 0) {
		let r = await this.#e.r("k_fs_open", { in: await this.real(e, !(t & me)) }, BigInt(t), n);
		if (r < 0) throw x(r, e);
		return r;
	}
	async stat(e, t = !0) {
		let { r: n, out: [r] } = await this.#e.call("k_fs_path_meta", { in: await this.real(e, t) }, { outPtr: he });
		if (n < 0) throw x(n, e);
		return be(r);
	}
	async readFile(e) {
		let t = await this.open(e, 0);
		try {
			let n = [], r = 0;
			for (;;) {
				let { r: i, out: [a] } = await this.#e.call("k_fs_read", t, BigInt(r), { out: N });
				if (i < 0) throw x(i, e);
				if (i === 0) break;
				n.push(a), r += i;
			}
			return B(n, r);
		} finally {
			await this.#e.r("k_fs_close", t);
		}
	}
	async writeFile(e, t, { mode: n = 420, append: r = !1, exclusive: i = !1 } = {}) {
		let a = typeof t == "string" ? j.encode(t) : new Uint8Array(t), o = 65 | (r ? fe : de) | (i ? ue : 0), s = await this.open(e, o, n);
		try {
			let t = r ? (await this.stat(e)).size : 0, n = [];
			for (let e = 0; e < a.length; e += N) {
				let r = a.subarray(e, e + N);
				n.push({
					f: "k_fs_write",
					a: [
						s,
						BigInt(t + e),
						{ in: r }
					]
				});
			}
			n.push({
				f: "k_fs_touch",
				a: [s, BigInt(Math.floor(Date.now() / 1e3))]
			}), await I(this.#e, n, (t, n) => {
				if (n.f === "k_fs_write" && t < 0) throw x(t, e);
			});
		} finally {
			await this.#e.r("k_fs_close", s);
		}
	}
	async readdir(e) {
		let t = await this.open(e, pe);
		try {
			for (let n = 65536;; n *= 4) {
				let { r, out: [i] } = await this.#e.call("k_fs_read_dir", t, { out: n });
				if (r === le) continue;
				if (r < 0) throw x(r, e);
				let a = new DataView(i.buffer, i.byteOffset, i.length), o = [];
				for (let e = 0; e + 16 <= r;) {
					let t = a.getUint32(e, !0), n = M.decode(i.subarray(e + 16, e + 16 + t));
					n !== "." && n !== ".." && o.push({
						name: n,
						type: _e[a.getUint32(e + 4, !0)] ?? "file"
					}), e += 16 + t;
				}
				return o;
			}
		} finally {
			await this.#e.r("k_fs_close", t);
		}
	}
	async mkdir(e, { recursive: t = !1, mode: n = 493 } = {}) {
		let r = F();
		if (!t) {
			let t = await this.#e.r("k_fs_mkdir_now", { in: e }, n, r);
			if (t < 0) throw x(t, e);
			return;
		}
		let i = [], a = "";
		for (let t of e.split("/").filter(Boolean)) a += `/${t}`, i.push({
			f: "k_fs_mkdir_now",
			a: [
				{ in: a },
				n,
				r
			]
		});
		(await this.#e.calls(i)).forEach(({ r: e }, t) => {
			if (e < 0 && e !== -17) throw x(e, i[t].a[0].in);
		});
	}
	async rm(e, { recursive: t = !1, force: n = !1 } = {}) {
		let r;
		try {
			r = await this.stat(e, !1);
		} catch (e) {
			if (n && e.errno === 2) return;
			throw e;
		}
		if (r.type === "directory") {
			if (t) for (let { name: r } of await this.readdir(e)) await this.rm(`${e.replace(/\/+$/, "")}/${r}`, {
				recursive: t,
				force: n
			});
			let r = await this.#e.r("k_fs_rmdir_now", { in: e }, F());
			if (r < 0) throw x(r, e);
			return;
		}
		let i = await this.#e.r("k_fs_unlink_now", { in: e }, F());
		if (i < 0 && !(n && i === -2)) throw x(i, e);
	}
	async rename(e, t) {
		let n = await this.#e.r("k_fs_rename_now", { in: e }, { in: t }, 0, F());
		if (n < 0) throw x(n, `${e} -> ${t}`);
	}
	async symlink(e, t) {
		let n = await this.#e.r("k_fs_symlink", { in: e }, { in: t });
		if (n < 0) throw x(n, t);
	}
	async readlink(e) {
		let { r: t, out: [n] } = await this.#e.call("k_fs_read_link", { in: e }, { out: 4096 });
		if (t < 0) throw x(t, e);
		return M.decode(n);
	}
	async chmod(e, t) {
		let n = await this.#e.r("k_fs_chmod", { in: await this.real(e) }, t);
		if (n < 0) throw x(n, e);
	}
	async lay({ tar: e, at: t = "/", files: n = {}, modes: r = {}, lazy: i = [], xattrs: a }) {
		let o = this.#e, s = 0;
		if (e) {
			let n = await o.r("k_fs_tar_open", { in: t }), r = [];
			for (let t = 0; t < e.length; t += P) r.push({
				f: "k_fs_tar_feed",
				a: [n, { in: e.subarray(t, t + P) }]
			});
			await I(o, r), s += await o.r("k_fs_tar_close", n);
		}
		let c = [], l = BigInt(Math.trunc(Date.now() / 1e3));
		for (let [e, t] of Object.entries(n)) {
			let n = typeof t == "string" ? j.encode(t) : t;
			c.push({
				f: "k_fs_add",
				a: [{ in: e }, { in: n.subarray(0, P) }]
			});
			for (let t = P; t < n.length; t += P) c.push({
				f: "k_fs_add_part",
				a: [
					{ in: e },
					BigInt(t),
					{ in: n.subarray(t, t + P) }
				]
			});
			r[e] !== void 0 && c.push({
				f: "k_fs_chmod",
				a: [{ in: e }, r[e]]
			}), c.push({
				f: "k_fs_set_mtime",
				a: [{ in: e }, l]
			}), s++;
		}
		for (let [e, t, n, r, a] of i) c.push({
			f: "k_fs_unlink",
			a: [{ in: e }]
		}, {
			f: "k_fs_add_lazy",
			a: [
				{ in: e },
				{ in: n },
				BigInt(t)
			]
		}), r !== void 0 && c.push({
			f: "k_fs_chmod",
			a: [{ in: e }, r]
		}), a !== void 0 && c.push({
			f: "k_fs_set_mtime",
			a: [{ in: e }, BigInt(Math.trunc(a))]
		}), s++;
		for (let [e, t] of Object.entries(a ?? {})) for (let [n, r] of Object.entries(t)) {
			let t = r instanceof Uint8Array ? r : j.encode(String(r));
			c.push({
				f: "k_fs_xattr",
				a: [
					-1,
					{ in: e },
					ge,
					{ in: n },
					{ in: t },
					0
				]
			});
		}
		return await I(o, c, (e, t) => {
			if ((t.f === "k_fs_add" || t.f === "k_fs_add_lazy") && e < 0) throw x(e, t.a[0].in);
			if (t.f === "k_fs_xattr" && e < 0) throw x(e, `${t.a[1].in}: ${t.a[3].in}`);
		}), s;
	}
	async layImage(e) {
		if (e.stream) return this.#t(e);
		let { files: t = {}, modes: n = {}, dirs: r = [] } = e, i = [];
		for (let e of r) i.push({
			f: "k_fs_add_dir",
			a: [{ in: e }, 493]
		});
		let a = 0;
		for (let [e, r] of Object.entries(t)) R(i, e, r, n), a++;
		return a + await this.#r(i, {
			...e,
			has: (e) => t[e] !== void 0,
			size: (e) => t[e].length,
			bytes: async (e) => t[e]
		});
	}
	async #t(e) {
		let { stream: t, streamIndex: n, modes: r = {}, mtimes: i, xattrs: a, lazy: o = [], onPart: s } = e, c = this.#e;
		if (n && c.has("k_fs_fill")) {
			let t = await n;
			if (t) return this.#n(e, t);
		}
		let l = /* @__PURE__ */ new Map(), u = [], d = { ...r }, f = {}, p = {}, m = {}, h = { ...a ?? {} }, g = 0;
		for await (let e of t) {
			let t = [];
			for (let n of e.dirs) t.push({
				f: "k_fs_add_dir",
				a: [{ in: n }, 493]
			}), u.push(n);
			for (let [n, r] of Object.entries(e.files)) R(t, n, r, e.modes), l.set(n, r.length), g++;
			Object.assign(d, e.modes), Object.assign(f, e.links), Object.assign(p, e.hard), Object.assign(m, e.mtimes), Object.assign(h, e.xattrs), await I(c, t, (e, t) => {
				if (t.f === "k_fs_add" && e < 0) throw x(e, t.a[0].in);
			}), s?.(e);
		}
		for (let [e, t] of Object.entries(p)) l.has(t) || delete p[e];
		return g + await this.#r([], {
			dirs: u,
			modes: d,
			lazy: o,
			hard: p,
			symlinks: f,
			mtimes: i ? {
				...i,
				...m
			} : void 0,
			xattrs: h,
			has: (e) => l.has(e),
			size: (e) => l.get(e),
			bytes: (e) => this.readFile(e)
		});
	}
	async #n({ stream: e, modes: t = {}, mtimes: n, xattrs: r, lazy: i = [], onPart: a }, o) {
		let s = this.#e, c = await s.r("k_fs_seed", { in: o });
		if (c < 0) throw x(c, "the bundle's index");
		let l = i.filter((e) => e[3]), u = c + await this.#r([], {
			modes: t,
			lazy: i.filter((e) => !e[3]),
			mtimes: n,
			xattrs: r,
			has: () => !1,
			size: () => 0,
			bytes: null
		}), d = async () => {
			for await (let t of e) {
				let e = [];
				for (let [n, r] of Object.entries(t.files)) {
					let t = typeof r == "string" ? j.encode(r) : r;
					e.push({
						f: "k_fs_fill",
						a: [
							{ in: n },
							0n,
							{ in: t.subarray(0, P) }
						]
					});
					for (let r = P; r < t.length; r += P) e.push({
						f: "k_fs_fill",
						a: [
							{ in: n },
							BigInt(r),
							{ in: t.subarray(r, r + P) }
						]
					});
				}
				for (let [n, r] of Object.entries(t.xattrs ?? {})) for (let [t, i] of Object.entries(r)) {
					let r = i instanceof Uint8Array ? i : j.encode(String(i));
					e.push({
						f: "k_fs_xattr",
						a: [
							-1,
							{ in: n },
							ge,
							{ in: t },
							{ in: r },
							0
						]
					});
				}
				await I(s, e, (e, t) => {
					if (t.f === "k_fs_fill" && e < 0) throw x(e, t.a[0].in);
				}), a?.(t);
			}
			let n = await s.r("k_fs_pending_end");
			if (n > 0) throw Error(`the bundle ended with ${n} of the files its index names missing`);
			l.length && await this.#r([], {
				modes: t,
				lazy: l,
				has: () => !0,
				size: (e) => l.find((t) => t[0] === e)?.[3],
				bytes: null
			});
		};
		return this.background = d().catch(async (e) => {
			throw await s.r("k_fs_pending_end").catch(() => {}), e;
		}), this.background.catch(() => {}), u;
	}
	async #r(e, { dirs: t = [], modes: n = {}, lazy: r = [], hard: i = {}, symlinks: a = {}, mtimes: o, xattrs: s, has: c, size: l, bytes: u }) {
		let d = this.#e, f = 0, p = new L(e, d.has("k_fs_seed"));
		for (let e of t) n[e] !== void 0 && p.chmod(e, n[e]);
		for (let [e, t, i, a] of r) c(e) && !(a && l(e) === a) || (p.lazy(e, i, t, n[e]), f++);
		p.flush();
		let m = Object.keys(i).length > 0;
		m && await I(d, e.splice(0), (e, t) => {
			if ((t.f === "k_fs_add" || t.f === "k_fs_add_lazy") && e < 0) throw x(e, t.a[0].in);
			if (t.f === "k_fs_seed" && e < 0) throw x(e, "the image's seeding records");
		});
		let h = [];
		await I(d, Object.entries(i).map(([e, t]) => ({
			f: "k_fs_link",
			a: [{ in: t }, { in: e }],
			p: e,
			target: t
		})), (e, t) => {
			e < 0 && c(t.target) && h.push(t);
		});
		for (let { p: t, target: n } of h) R(e, t, await u(n), {});
		for (let [e, t] of Object.entries(i)) n[t] !== void 0 && p.chmod(e, n[t]);
		for (let [e, t] of Object.entries(a)) p.symlink(t, e);
		for (let [e, t] of Object.entries(o ?? {})) p.mtime(e, t);
		p.flush();
		for (let [t, n] of Object.entries(s ?? {})) for (let [r, i] of Object.entries(n)) {
			let n = i instanceof Uint8Array ? i : j.encode(String(i));
			e.push({
				f: "k_fs_xattr",
				a: [
					-1,
					{ in: t },
					ge,
					{ in: r },
					{ in: n },
					0
				]
			});
		}
		return await I(d, e, (e, t) => {
			if ((t.f === "k_fs_add" || !m && t.f === "k_fs_add_lazy") && e < 0) throw x(e, t.a[0].in);
			if (t.f === "k_fs_seed" && e < 0) throw x(e, "the image's seeding records");
		}), f;
	}
	async mount(e, t) {
		let n = await this.#e.r("k_pagefs_mount", { in: e }, t);
		if (n < 0) throw x(n, `mounting ${e}`);
	}
	async unmount(e) {
		let t = await this.#e.r("k_pagefs_unmount", { in: e });
		if (t < 0) throw x(t, `unmounting ${e}`);
	}
};
function B(e, t) {
	if (e.length === 1 && e[0].length === t) return e[0];
	let n = new Uint8Array(t), r = 0;
	for (let i of e) n.set(i.subarray(0, Math.min(i.length, t - r)), r), r += i.length;
	return n;
}
function be(e) {
	let t = new DataView(e.buffer, e.byteOffset, he), n = t.getUint32(4, !0);
	return {
		type: _e[t.getUint32(0, !0)] ?? "file",
		mode: n & 4095,
		size: Number(t.getBigUint64(8, !0)),
		ino: Number(t.getBigUint64(16, !0)),
		mtime: Number(t.getBigInt64(24, !0)) * 1e3 + Math.floor(t.getUint32(36, !0) / 1e6),
		nlink: t.getUint32(32, !0)
	};
}
//#endregion
//#region ../src/programs.js
var V = new TextEncoder(), xe = new TextDecoder(), H = -11, U = 1, Se = 0, W = 1 << 18, G = {
	MODIFY: 2,
	ATTRIB: 4,
	CLOSE_WRITE: 8,
	MOVED_FROM: 64,
	MOVED_TO: 128,
	CREATE: 256,
	DELETE: 512,
	DELETE_SELF: 1024,
	MOVE_SELF: 2048,
	IGNORED: 32768
}, Ce = G.ATTRIB | G.CLOSE_WRITE | G.MOVED_FROM | G.MOVED_TO | G.CREATE | G.DELETE | G.DELETE_SELF | G.MOVE_SELF, K = () => BigInt(Math.trunc(Date.now() / 1e3)), q = (e, t) => BigInt(t & 65535) << 48n | BigInt(e & 65535) << 32n, we = class {
	#e;
	#t;
	#n;
	#r = /* @__PURE__ */ new Map();
	#i = /* @__PURE__ */ new Map();
	#a = /* @__PURE__ */ new Map();
	#o = 1;
	constructor(e, t, n) {
		this.#e = e, this.#t = t, this.#n = n;
	}
	async start({ init: e }) {
		let t = [];
		e || t.push({
			f: "k_init_virtual",
			a: [1]
		}, {
			f: "k_proc_set_info",
			a: [U, { in: "init\ninit\0" }]
		}), t.push({
			f: "k_proc_queue",
			a: [U]
		});
		let [n] = await Promise.all([this.#e.calls(t), this.#e.prepareWatch()]), r = n[n.length - 1].r;
		await this.#e.watch(r), this.#s(e ? {
			f: "k_wait",
			a: [
				0,
				U,
				0
			]
		} : {
			f: "k_wait",
			a: [
				U,
				-1,
				0
			]
		});
	}
	async #s(e) {
		let t = this.#e;
		for (;;) {
			let n = t.seq(), r;
			try {
				r = await t.calls([
					e,
					e,
					e,
					e
				]);
			} catch {
				return;
			}
			let i = r.filter(({ r: e }) => e);
			for (let { r: e } of i) await this.#c(Number(e >> 32n), Number(e & 4294967295n));
			i.length || await t.changed(n);
		}
	}
	async #c(e, t) {
		let n = this.#i.get(e);
		this.#i.delete(e);
		let r = n === void 0 ? null : await this.#r.get(n);
		if (r?.reading) {
			let e = new Promise((e) => {
				r.flushed = e;
			});
			this.#e.kick(), await e;
		}
		let i = t & 127;
		this.#n.exit({
			pid: e,
			code: i ? 128 + i : t >> 8 & 255,
			signal: i
		});
	}
	spawn(e) {
		let t = this.#l(e);
		return this.#r.set(e.h, t.then((e) => e.ends ?? null, () => null)), t.then(({ ends: e, ...t }) => t);
	}
	async #l({ h: e, argv: t, env: n = [], cwd: r = "", stdio: i = "pipe", cols: a = 80, rows: o = 24, init: s = !1 }) {
		let c = this.#e, l = V.encode([
			i,
			a,
			o,
			+!!s,
			r,
			t.length,
			...t,
			n.length,
			...n
		].map((e) => `${e}\0`).join("")), { r: u, out: [d] } = await c.call("k_page_spawn", { in: l }, { out: l.length + 16384 });
		if (u < 0) return { error: -u };
		let f = new DataView(d.buffer, d.byteOffset, d.length), p = (e) => f.getInt32(e * 4, !0), m = {
			h: e,
			pid: p(0),
			pty: p(1),
			stdin: p(2),
			stdout: p(3),
			stderr: p(4),
			sock: -1
		};
		m.queues = m.pty >= 0 ? [p(5)] : m.stdin >= 0 ? [
			p(5),
			p(6),
			p(7)
		] : [], await Promise.all(m.queues.map((e) => c.watch(e))), this.#i.set(m.pid, e), m.pty >= 0 && this.#u(m);
		let h = p(8) ? [Number(f.getBigUint64(48, !0)), Number(f.getBigUint64(56, !0))] : null, g = d.slice(64, 64 + p(9)), _ = d.slice(64 + p(9), 64 + p(9) + p(10));
		return {
			pid: m.pid,
			exec: g,
			fds: _,
			cwd: r || "/",
			wasmImage: h,
			ends: m
		};
	}
	async abandon(e) {
		let [, , { r: t }] = await this.#e.calls([
			{
				f: "k_pipe_forget",
				a: [e]
			},
			{
				f: "k_pty_forget",
				a: [e]
			},
			{
				f: "k_wait",
				a: [
					U,
					e,
					1
				]
			}
		]);
		t || await this.#e.calls([{
			f: "k_exit",
			a: [e, 127]
		}]);
	}
	async connectGuest(e, t) {
		let n = (async () => {
			let n = await this.#e.r("k_sock_connect", { in: `\0gex-tcp:${t}` });
			if (n < 0) throw x(n === -2 ? -111 : n, `127.0.0.1:${t}`);
			let r = await this.#e.r("k_sock_queue", n);
			return await this.#e.watch(r), {
				h: e,
				pid: 0,
				pty: -1,
				stdin: -1,
				stdout: -1,
				stderr: -1,
				sock: n,
				queues: [r]
			};
		})();
		this.#r.set(e, n.catch(() => null)), await n;
	}
	async listenUnix(e) {
		let t = this.#e, n = !e.startsWith("\0");
		if (n) {
			let n = e.slice(0, e.lastIndexOf("/")) || "/", r = await this.#t.stat(n).catch((e) => e);
			if (r instanceof Error) throw r.errno ? x(-r.errno, e) : r;
			if (r.type !== "directory") throw x(-20, e);
			let i = await this.#t.stat(e, !1).catch(() => null);
			if (i) {
				if (i.type !== "socket" || await t.r("k_sock_exists", { in: e })) throw x(-98, e);
				await t.r("k_fs_unlink_now", { in: e }, K());
			}
		}
		let r = await t.r("k_sock_bind", { in: e }, 0, 0, 0);
		if (r < 0) throw x(r, e);
		let i = 0;
		n && (await t.r("k_fs_mksocket_now", { in: e }, K()), i = (await this.#t.stat(e, !1).catch(() => null))?.ino ?? 0);
		let a = await t.r("k_sock_queue", r);
		return await t.watch(a), {
			id: r,
			queue: a,
			ino: i
		};
	}
	async acceptUnix(e) {
		for (let t = this.#e;;) {
			let n = t.seq();
			if (e.closed) return null;
			let r = await t.r("k_sock_accept", e.id).catch(() => -9);
			if (r >= 0) return r;
			if (r !== H) throw x(r, "accept");
			await t.changed(n);
		}
	}
	async unlistenUnix(e, t) {
		let n = this.#e;
		if (e.closed = !0, n.kick(), await n.unwatch(e.queue), !t.startsWith("\0")) {
			let r = await this.#t.stat(t, !1).catch(() => null);
			r?.type === "socket" && r.ino === e.ino && await n.r("k_sock_rename", { in: t }, { in: "" });
		}
		await n.r("k_sock_close", e.id);
	}
	async adopt(e, t) {
		let n = (async () => {
			let n = await this.#e.r("k_sock_queue", t);
			return await this.#e.watch(n), {
				h: e,
				pid: 0,
				pty: -1,
				stdin: -1,
				stdout: -1,
				stderr: -1,
				sock: t,
				queues: [n]
			};
		})();
		this.#r.set(e, n.catch(() => null)), await n;
	}
	async connectUnix(e, t) {
		let n = await this.#e.r("k_sock_connect", { in: t }, 0, 0, 0, 0, 0);
		if (n < 0) throw x(n === -111 && !t.startsWith("\0") && !await this.#t.stat(t).catch(() => null) ? -2 : n, t);
		await this.adopt(e, n);
	}
	async read(e, t = 1, n = null) {
		let r = await this.#r.get(e), i = r ? r.sock >= 0 ? r.sock : t === 2 ? r.stderr : r.stdout : -1;
		if (i < 0) return null;
		let a = r.sock >= 0 ? "k_sock_read" : "k_pipe_read";
		for (let e = this.#e;;) {
			if (r.sock >= 0 ? r.sock !== i : a === "k_sock_read") return null;
			let o = e.seq(), s = n?.(), { r: c, out: l } = await e.call(a, i, { out: W }).catch(() => ({ r: -9 }));
			if (c > 0) return l[0];
			if (c === H) {
				if (s) return;
				n?.() || await e.changed(o);
				continue;
			}
			if (r.sock < 0) await this.#d(r, t === 2 ? "stderr" : "stdout");
			else if (c < 0 && c !== -9) throw x(c, "read");
			return null;
		}
	}
	kick() {
		this.#e.kick();
	}
	async unread(e, t) {
		let n = await this.#r.get(e);
		n?.sock < 0 && await this.#d(n, t === 2 ? "stderr" : "stdout");
	}
	async write(e, t) {
		let n = await this.#r.get(e);
		if (!n) return;
		let r = this.#e;
		if (n.pty >= 0) {
			await r.r("k_pty_write", n.pty, 1, { in: t }).catch(() => {});
			return;
		}
		let i = n.sock >= 0 ? n.sock : n.stdin, a = n.sock >= 0 ? "k_sock_write" : "k_pipe_write";
		for (let e = t; e.length && i >= 0;) {
			if (n.sock >= 0 ? n.sock !== i : n.stdin !== i) return -9;
			let t = r.seq(), o = await r.r(a, i, { in: e.subarray(0, W) }).catch(() => -9);
			if (o === H || o === 0) await r.changed(t);
			else if (o < 0) return o;
			else e = e.subarray(o);
		}
		return 0;
	}
	async closeStdin(e) {
		let t = await this.#r.get(e);
		t?.sock >= 0 ? await this.#e.r("k_sock_shutdown", t.sock, 1).catch(() => {}) : t && await this.#d(t, "stdin");
	}
	async #u(e) {
		let t = this.#e;
		for (e.reading = !0;;) {
			let n = t.seq(), r = e.flushed, { r: i, out: a } = await t.call("k_pty_read", e.pty, 1, { out: W }).catch(() => ({ r: -9 }));
			if (i > 0) {
				this.#n.data(e.h, a[0]);
				continue;
			}
			if (r && (e.flushed = null, r()), i === H) {
				await t.changed(n);
				continue;
			}
			e.reading = !1, e.flushed?.(), await t.unwatch(e.queues[0]), this.#n.end(e.h);
			return;
		}
	}
	async resize(e, t, n) {
		let r = await this.#r.get(e);
		r?.pty >= 0 && await this.#e.r("k_pty_set_winsize", r.pty, q(t, n));
	}
	async kill(e, t) {
		let n = await this.#e.r("k_kill", U, e, t);
		if (n < 0 && n !== -3) throw x(n, `kill ${e}`);
	}
	async killNamed(e, t) {
		let n = await this.#e.r("k_kill_named", U, { in: e }, t);
		if (n < 0) throw x(n, `kill ${e}`);
		return n;
	}
	async release(e) {
		let t = await this.#r.get(e);
		if (this.#r.delete(e), t) {
			if (t.sock >= 0) {
				let e = t.sock;
				t.sock = -1, await this.#e.unwatch(t.queues[0]), await this.#e.r("k_sock_close", e), this.#e.kick();
			}
			t.pty >= 0 && (t.reading && await this.#e.unwatch(t.queues[0]), await this.#e.r("k_pty_close_end", t.pty, 1, Se), t.pty = -1);
			for (let e of [
				"stdin",
				"stdout",
				"stderr"
			]) await this.#d(t, e);
		}
	}
	async #d(e, t) {
		let n = e[t];
		if (n < 0) return;
		e[t] = -1;
		let r = [
			"stdin",
			"stdout",
			"stderr"
		].indexOf(t);
		await this.#e.unwatch(e.queues[r]), await this.#e.r("k_pipe_close_end", n, +(t === "stdin"), Se).catch(() => {});
	}
	async addWatch(e) {
		let t = this.#e, n = await t.r("k_inotify_create");
		if (n < 0) throw x(n, "inotify");
		let [{ r }, { r: i }] = await t.calls([{
			f: "k_inotify_add_watch",
			a: [
				n,
				{ in: await this.#t.real(e) },
				Ce
			]
		}, {
			f: "k_inotify_queue",
			a: [n]
		}]);
		if (r < 0) throw await t.r("k_inotify_close", n), x(r, e);
		await t.watch(i);
		let a = this.#o++, o = {
			id: n,
			queue: i,
			open: !0
		};
		return this.#a.set(a, o), (async () => {
			for (; o.open;) {
				let e = t.seq(), { r, out: i } = await t.call("k_inotify_read", n, { out: 65536 }).catch(() => ({ r: -9 }));
				if (r > 0) this.#f(a, i[0]) && await this.rmWatch(a);
				else if (r === H || r === 0) await t.changed(e);
				else return;
			}
		})(), a;
	}
	async rmWatch(e) {
		let t = this.#a.get(e);
		t && (this.#a.delete(e), t.open = !1, await this.#e.unwatch(t.queue), await this.#e.r("k_inotify_close", t.id).catch(() => {}));
	}
	#f(e, t) {
		let n = new DataView(t.buffer, t.byteOffset, t.length), r = !1;
		for (let i = 0; i + 16 <= t.length;) {
			let a = n.getUint32(i + 4, !0), o = n.getUint32(i + 8, !0), s = n.getUint32(i + 12, !0), c = t.subarray(i + 16, i + 16 + s), l = c.indexOf(0), u = xe.decode(l < 0 ? c : c.subarray(0, l));
			i += 16 + s;
			let d = a & G.CREATE ? "create" : a & G.CLOSE_WRITE ? "change" : a & G.ATTRIB ? "attrib" : a & G.DELETE ? "delete" : a & G.MOVED_FROM ? "move-out" : a & G.MOVED_TO ? "move-in" : a & (G.DELETE_SELF | G.MOVE_SELF | G.IGNORED) ? "gone" : null;
			!d || r || (this.#n.watch({
				h: e,
				type: d,
				name: u,
				cookie: o
			}), r = d === "gone");
		}
		return r;
	}
	async holdX() {
		let e = this.#e, t = ["\0/tmp/.X11-unix/X0", "/tmp/.X11-unix/X0"].map((e) => ({
			f: "k_sock_bind",
			a: [{ in: e }]
		})), n = (await e.calls(t)).map(({ r: e }, n) => {
			if (e < 0) throw x(e, `X display :0 (${JSON.stringify(t[n].a[0].in)})`);
			return e;
		}), r = (await e.calls(n.map((e) => ({
			f: "k_sock_queue",
			a: [e]
		})))).map((e) => e.r);
		for (let t of r) await e.watch(t);
		return (async () => {
			for (;;) {
				let t = e.seq(), r = await e.calls(n.map((e) => ({
					f: "k_sock_pending",
					a: [e]
				}))).catch(() => null);
				if (!r) return;
				if (r.some(({ r: e }) => e > 0)) break;
				await e.changed(t);
			}
			for (let t of r) await e.unwatch(t);
			this.#n.xWanted();
		})(), n;
	}
};
//#endregion
//#region ../src/system.js
function Te(e, t) {
	if (typeof t != "string" || !(t.startsWith("/") || t.startsWith("\0"))) throw TypeError(`${e}: an absolute path, or an abstract name starting with \\0`);
	let n = t;
	if (t.startsWith("/")) {
		let r = [];
		for (let e of t.split("/")) e === ".." ? r.pop() : e && e !== "." && r.push(e);
		if (n = `/${r.join("/")}`, n === "/") throw TypeError(`${e}: ${t} is the root`);
	}
	if (new TextEncoder().encode(n).length > 107) throw TypeError(`${e}: ${t} is longer than a socket name can be (107 bytes)`);
	return n;
}
var Ee = typeof __GEX_RUNTIME_ASSETS__ > "u" ? "../files/out/" : __GEX_RUNTIME_ASSETS__, De = () => Ee === null ? new URL("/", globalThis.location?.href).href : new URL(Ee, import.meta.url).href, Oe = !1, ke = {
	x86: "x86",
	aarch64: "aarch64"
}, Ae = {
	62: "x86",
	183: "aarch64"
}, je = {
	332: "x86",
	34404: "x86",
	43620: "aarch64"
};
function Me(e, t = 0) {
	return e && e.length >= t + 20 && e[t] === 127 && e[t + 1] === 69 && e[t + 2] === 76 && e[t + 3] === 70 && e[t + 4] === 2 ? Ae[e[t + 18] | e[t + 19] << 8] ?? null : null;
}
function Ne(e, t = 0, n = e?.length ?? 0) {
	if (!e || n < 64 || e.length < t + 64 || e[t] !== 77 || e[t + 1] !== 90) return null;
	let r = e[t + 60] | e[t + 61] << 8 | e[t + 62] << 16 | e[t + 63] << 24;
	return r < 64 || r + 6 > n || e.length < t + r + 6 || e[t + r] !== 80 || e[t + r + 1] !== 69 || e[t + r + 2] || e[t + r + 3] ? null : je[e[t + r + 4] | e[t + r + 5] << 8] ?? null;
}
function Pe(e, t) {
	let n = null, r = null;
	return e(t, ({ type: e, body: i, size: a }) => ((e === "0" || e === "\0" || e === "7") && (n = Me(t, i), !n && !r && (r = Ne(t, i, a))), !!n)), n ?? r;
}
function Fe(e = {}) {
	for (let t of Object.values(e)) if (Me(t)) return Me(t);
	for (let t of Object.values(e)) if (Ne(t)) return Ne(t);
	return null;
}
async function Ie(e) {
	let { tarEntries: t } = await import("./tar-ieSYnnPe.js").then((e) => e.n);
	for (let n of [...e].reverse()) {
		if (n.at && n.at !== "/") continue;
		let e = n.tar ? Pe(t, n.tar) : Fe(n.files);
		if (e) return e;
	}
	return null;
}
function Le(e, t, n = {}) {
	if (!Array.isArray(t) || !t.length || t.some((e) => typeof e != "string")) throw TypeError(`${e}: argv is a non-empty array of strings`);
	if (typeof n != "object" || !n) throw TypeError(`${e}: options is an object`);
	for (let t of Object.keys(n)) if (![
		"pty",
		"env",
		"cwd",
		"uid",
		"gid",
		"detached"
	].includes(t)) throw TypeError(`${e}: no option ${t}`);
	return [t, n];
}
var Re = class extends EventTarget {
	#e;
	#t = {
		phase: "new",
		error: null,
		progress: null,
		console: ""
	};
	#n = !1;
	#r = /* @__PURE__ */ new Map();
	#i = [];
	#a = [];
	#o = null;
	#s = null;
	#c = null;
	#l = null;
	#u = null;
	#d = [];
	#f = /* @__PURE__ */ new Map();
	#p = /* @__PURE__ */ new Map();
	#m = /* @__PURE__ */ new Map();
	#h = !1;
	#g = !1;
	#_ = null;
	#v = null;
	#y = 1;
	#b = null;
	#x = null;
	#S = new ne();
	#C = null;
	#w = null;
	#T = null;
	#E = /* @__PURE__ */ new Map();
	#D = /* @__PURE__ */ new Set();
	#O = !1;
	#k = null;
	#A = null;
	#j = null;
	#M = {
		host: {},
		exec: {},
		onMessage: [],
		loud: !1
	};
	constructor({ baseUrl: e, units: t, xcache: n = !1, arch: r, mem64: i = !1, debug: a = {} } = {}) {
		super();
		for (let e of Object.keys(arguments[0] ?? {})) if (![
			"baseUrl",
			"units",
			"xcache",
			"arch",
			"mem64",
			"debug"
		].includes(e)) throw TypeError(`System: no option ${e}`);
		if (r !== void 0 && !ke[r]) throw TypeError(`System: arch is one of ${Object.keys(ke).join(", ")}`);
		let o = typeof t == "object" && t && !(t instanceof URL) ? t : t ? { url: t } : null;
		if (o) {
			for (let e of Object.keys(o)) if (![
				"url",
				"require",
				"jit",
				"providers",
				"stateful"
			].includes(e)) throw TypeError(`System: units has no option ${e}`);
			if (o.url == null) throw TypeError("System: units needs a url");
			if (o.providers !== void 0 && (!Array.isArray(o.providers) || o.providers.some((e) => typeof e?.name != "string" || !e.name || /[\n\0]/.test(e.name) || typeof e.source != "string" || e.source.includes("\0")))) throw TypeError("System: units.providers is [{ name, source }], each a string (a name without newlines)");
			if (o.stateful !== void 0 && (typeof o.stateful != "object" || Object.entries(o.stateful).some(([e, t]) => !e || /[=,]/.test(e) || typeof t != "string" || !t || t.includes(",")))) throw TypeError("System: units.stateful is { 'library.dll': 'file' }, the file under units' url");
		}
		if (Oe) throw Error("System: a page runs one system; this page already made one");
		Oe = !0, this.#e = {
			baseUrl: String(e ?? De()),
			files: null,
			units: o && {
				url: new URL(String(o.url).replace(/\/*$/, ""), globalThis.location?.href).href,
				require: !!o.require,
				jit: o.jit !== !1,
				providers: o.providers ?? [],
				stateful: o.stateful ?? {}
			},
			mem64: !!i,
			xcache: typeof n == "string" && n ? n : !!n,
			arch: r === void 0 ? void 0 : ke[r],
			debug: { ...a }
		}, this.#k = new ce((e, t) => this.#K(e, t), { shared: !0 });
		let s = this;
		this[p] = {
			system: this,
			attach: (e, t, { once: n = !0, beforeBoot: r = !1 } = {}) => {
				if (r && this.#t.phase !== "new") throw Error(`${e} must be made before the system boots`);
				if (n && this.#r.has(e)) throw Error(`this system already has its ${e}`);
				n ? this.#r.set(e, t) : (this.#r.get(e) ?? this.#r.set(e, []).get(e)).push(t);
			},
			part: (e) => this.#r.get(e) ?? null,
			beforeBoot: (e) => this.#i.push(e),
			devices: (e, t = 0) => this.#d.push({
				fn: e,
				stage: t
			}),
			afterBoot: (e) => {
				if (this.#t.phase === "running") return e(this.#u);
				this.#a.push(e);
			},
			on: (e, t) => (this.#G.get(e) ?? this.#G.set(e, []).get(e)).push(t),
			kernel: () => this.#o,
			kernelSpec: () => this.#s,
			files: () => this.#c,
			programs: () => this.#l,
			sockets: (e) => {
				e.network ??= this.#C, this.#S.set(this.#w = e);
			},
			sys: () => this.#u,
			get phase() {
				return s.#t.phase;
			},
			opts: this.#e,
			say: (e) => this.#N(e),
			pageFs: () => this.#k,
			restBundle: () => this.#h,
			preset: this.#M
		};
	}
	get state() {
		return { ...this.#t };
	}
	#N(e) {
		this.#t.console += e, this.#t.console.length > 65536 && (this.#t.console = this.#t.console.slice(-49152)), this.dispatchEvent(Object.assign(new Event("console"), { text: e })), this.#e.debug.console && console.log(`[gex] ${e.replace(/\n$/, "")}`);
	}
	boot(...e) {
		let t = e.length ? Le("boot", ...e) : null;
		return this.#b ? this.#b : (this.#A = t, this.#b = this.#I().catch((e) => {
			throw this.#T?.terminate(), this.#t.phase = "failed", this.#t.error = String(e?.stack ?? e), e;
		}), this.#b);
	}
	#P(e, t) {
		let n = null, r = !!this.#e.debug.boottrace && e.has("k_fs_pending_trace");
		r && e.r("k_fs_pending_trace", 1).catch(() => {});
		let i = async () => {
			if (!r) return;
			let t = "";
			for (;;) {
				let { r: n, out: [r] } = await e.call("k_fs_pending_waits", { out: 65536 }).catch(() => ({
					r: 0,
					out: []
				}));
				if (n <= 0) break;
				t += new TextDecoder().decode(r.subarray(0, n));
			}
			let n = t.split("\n").filter(Boolean).map((e) => e.split("	")), i = n.reduce((e, [t]) => e + Number(t), 0);
			console.warn(`[boot] ${n.length} waits for files still to come, ${i} ms in all`);
			for (let [e, t, r] of n) console.warn(`[boot] wait ${e} ms at ${(Number(t) / 1048576).toFixed(1)} MiB laid: ${r}`);
		};
		this.#e.debug.boottrace && e.has("k_fs_pending_long") && (n = setInterval(async () => {
			let { r: t, out: [n] } = await e.call("k_fs_pending_long", { out: 4096 }).catch(() => ({
				r: 0,
				out: []
			}));
			t > 0 && console.warn(`[boot] waited 30 s for ${new TextDecoder().decode(n.subarray(0, t))}; ${await e.r("k_fs_pending_count").catch(() => "?")} files still to come`);
		}, 5e3)), t.then(() => (this.#F("files laid"), i()), (e) => {
			this.#t.phase !== "stopped" && this.#t.phase !== "failed" && (console.error(`gex: the bundle failed while the system ran: ${e?.message ?? e}`), this.#t.phase = "failed", this.#t.error = String(e?.stack ?? e), this.#n = !0, this.dispatchEvent(Object.assign(new Event("failed"), { error: e })));
		}).finally(() => clearInterval(n));
	}
	#F(e) {
		this.#e.debug.boottrace && (globalThis.__gexBootTrace = !0), this.#e.debug.boottrace && console.warn(`[boot] ${e} (+${Math.round(performance.now())} ms)`);
	}
	async #I() {
		if (this.#t.phase !== "new") throw Error("this system has already booted");
		if (this.#F("boot"), this.#t.phase = "booting", typeof SharedArrayBuffer != "function") throw Error("the gex runtime needs a cross-origin isolated page (Cross-Origin-Opener-Policy: same-origin, Cross-Origin-Embedder-Policy: require-corp); @gexemu/runtime-single runs without");
		let { arch: e, ...t } = this.#e.debug, n = new URLSearchParams();
		for (let [e, r] of Object.entries(t)) r !== void 0 && r !== !1 && e !== "console" && n.set(e, r === !0 ? "1" : String(r));
		if (this.#M.loud || n.has("log") || globalThis.GEX_LOG !== void 0 || globalThis.process?.env?.GEX_LOG || n.set("log", "quiet"), this.#e.units) {
			n.set("cgen", this.#e.units.require ? "2" : "1"), n.set("cgenurl", this.#e.units.url), this.#e.units.jit || n.set("aot", "1"), this.#e.units.providers.length && (globalThis.GEX_PROVIDER_SOURCES = this.#e.units.providers.map((e) => `${e.name}\n${e.source}`).join("\0"));
			let e = Object.entries(this.#e.units.stateful);
			e.length && (globalThis.GEX_STATEFUL = e.map(([e, t]) => `${e}=${t}`).join(","));
		}
		this.#e.mem64 && n.set("mem64", "1"), this.#e.xcache && n.set("xcache", this.#e.xcache === !0 ? "1" : this.#e.xcache), globalThis.GEX_PAGE_SEARCH = `?${n}`, globalThis.GEX_ASSET_BASE = new URL(this.#e.baseUrl, globalThis.location?.href).href, this.#e.files && (globalThis.GEX_ASSET_FILES = this.#e.files), await import("./page-env-D1b6oneQ.js").then((e) => e.a), this.#F("page-env");
		let r = this.#e.arch ?? e, i = null;
		if (r) {
			let { setGlobals: e } = await import("./app.mjs").then((e) => e.t);
			e((e) => n.get(e), { arch: r });
			let t = await import("./runtime-BifSHWv_.js").then((e) => e.o);
			globalThis.process?.versions?.node && !globalThis.document || (i = t.loadKernel(), i.catch(() => {}));
		}
		let a = { layers: [] };
		for (let e of this.#i) await e(a);
		this.#F("layers");
		let o = r ?? await Ie(a.layers);
		if (!o) throw Error("boot: the tree's programs do not say which architecture to run (no x86-64 or aarch64 program, no Windows program): name it, new System({ arch: 'x86' }) or { arch: 'aarch64' }");
		let { setGlobals: s } = await import("./app.mjs").then((e) => e.t);
		s((e) => n.get(e), { arch: o });
		let c = await import("./runtime-BifSHWv_.js").then((e) => e.o);
		if (globalThis.process?.versions?.node && !globalThis.document) {
			let e = c.runtimeUrls(), t = (e) => u(new URL(e, globalThis.GEX_ASSET_BASE).href);
			c.primeRuntime({
				shimBytes: await t(e.shimBytes),
				seedBytes: await t(e.seedBytes),
				kernelBytes: await t(e.kernelBytes),
				fetchOther: t
			});
		}
		this.#x = o, globalThis.__gexTso = await c.detectTso(), this.#F("tso");
		let l = await (i ?? c.loadKernel());
		if (!l) throw Error("the kernel would not load");
		this.#s = l, this.#F("kernel loaded");
		let d = {
			write: (e) => this.#N(String(e)),
			writeln: (e) => this.#N(`${e}\n`)
		}, f = {
			rt: c,
			kernel: l,
			term: d,
			say: (e) => this.#N(e),
			wlChannel: null,
			compositor: null,
			dom: !1,
			glChannel: null
		};
		for (let { fn: e, stage: t } of this.#d.sort((e, t) => e.stage - t.stage)) await e(f), this.#F(`device ${e.name || "at stage"} ${t}`);
		let { compositor: m } = f, h = await c.openNet(this.#S);
		this.#F("network");
		let g = this.#r.get("filesystem")?.[p]?.lazySource() ?? null;
		this.#h = !g && a.layers.some((e) => e.lazy?.some(([, , e]) => String(e).includes("#")));
		let _ = [], v = g ? await this.#te(l, this.#r.get("filesystem")[p], _) : this.#M.host.lazyCache ?? null;
		this.#F("lazy owner");
		let y = await c.makeProcessHost({
			uid: 0,
			...this.#M.host,
			kernel: l,
			pageFs: this.#k.control,
			restBundle: this.#h,
			lazyCache: v,
			glChannel: f.glChannel,
			wlChannel: f.wlChannel,
			netChannel: h,
			network: this.#S
		}, {
			onOutput: (e, t) => this.#N(t),
			onExit: (e, t) => {
				typeof t == "number" && m?.dropMemory?.(t);
			},
			readStdin: () => new Promise(() => {}),
			onNote: (e, t) => this.#H(e, t),
			onMessage: (e) => {
				e.kind === "wl-memory" ? m?.addMemory(e.token, e.memory, e.kernel) : e.kind === "wl-pixels" && m?.addPixels?.(e.token, e.id, e.buffer, e.replaces);
				for (let t of this.#M.onMessage) t(e);
			}
		});
		this.#F("process host"), this.#u = {
			host: y,
			kernel: l,
			term: d,
			rt: c,
			compositor: m,
			wlChannel: f.wlChannel,
			lazyCache: v,
			spawnExec: ({ uid: e = 0, gid: t = e, ...n }) => y.spawnExec({
				...n,
				opts: {
					...c.execOptions({
						uid: e,
						gid: t
					}),
					...this.#M.exec
				}
			}),
			onStop: (e) => _.push(e),
			stop: () => {
				for (let e of _.splice(0)) try {
					e();
				} catch {}
				y.stop();
			}
		};
		let ee = this.#r.get("filesystem")?.[p], { layers: te } = a;
		a.layers = null;
		try {
			await this.#R(this.#u, te, ee);
		} catch (e) {
			throw this.#u.stop(), e;
		}
		return this.#L();
	}
	async #L() {
		if (this.#F("running"), this.#t.phase = "running", this.#A) {
			let [e, t] = this.#A, n = this.#j = this.#Z(e, {
				env: ["HOME=/", "TERM=linux"],
				...t
			}, !0);
			n.exited.then(async (e) => {
				this.#t.phase === "running" && (this.#t.init = e, await Promise.race([n[p].drained(), new Promise((e) => setTimeout(e, 1e3))]), this.shutdown());
			}, (e) => {
				this.#t.phase === "running" && (this.#t.init = { error: String(e?.message ?? e) }, this.shutdown());
			});
		}
		for (let e of this.#a.splice(0)) await e(this.#u);
		return this.dispatchEvent(new Event("running")), this;
	}
	async #R(e, t, n, r = null) {
		let i = r ?? await ie.start({
			module: e.kernel.module,
			memory: e.kernel.memory,
			pageFs: this.#k.control,
			restBundle: this.#h,
			lazyCache: e.lazyCache ?? null
		});
		this.#F("kernel started"), this.#o = i, this.#c = new z(i), this.#l = new we(i, this.#c, {
			data: (e, t) => this.#f.get(e)?.[p].data(t),
			end: (e) => this.#f.get(e)?.[p].data(null),
			exit: (e) => this.#V(e),
			watch: (e) => this.#W("watch", e),
			xWanted: () => this.#W("x-wanted", {})
		}), await this.#ee(e, i, n?.store?.()), this.#F("store");
		for (let e of t) await (e.image ? this.#c.layImage(e) : this.#c.lay(e));
		let a = this.#c.background;
		a ? (this.#F("index laid"), this.#P(i, a)) : this.#F("files laid"), this.#g && await this.#$(i, n);
		let o = [], s = (e) => {
			e.catch(() => {}), o.push(e);
		};
		s(i.r("k_fs_populate_done")), this.#e.xcache && (await Promise.all(o), await this.#z(e, i));
		for (let [e, t] of n?.mounts?.() ?? []) await this.#c.mount(e, t);
		this.#O = !0, await Promise.all([...this.#D].map((e) => e.bind())), s(i.r("k_host_calls_serve")), s(this.#l.start({ init: !!this.#A })), i.has("k_crash_queue") && s(this.#B(i));
		let c = (e, ...t) => i.has(e) ? [{
			f: e,
			a: t
		}] : [], l = [
			{ f: "k_stack_area" },
			{ f: "k_stack_size" },
			{ f: "k_stack_count" },
			...c("k_snap_word"),
			...c("k_ws_addr", 0),
			...c("k_ws_count"),
			...c("k_mono_held_at"),
			...c("k_snap_extents_at")
		], u = Object.fromEntries((await i.calls(l)).map((e, t) => [l[t].f, e.r >>> 0]));
		await Promise.all(o), this.#F("kernel steps"), e.host.useKernelStacks({
			area: u.k_stack_area,
			size: u.k_stack_size,
			count: u.k_stack_count,
			...i.has("k_snap_word") ? {
				snapWord: u.k_snap_word,
				wsAddr: u.k_ws_addr,
				wsCount: u.k_ws_count
			} : {},
			...i.has("k_mono_held_at") ? { monoHeld: u.k_mono_held_at } : {},
			...i.has("k_snap_extents_at") ? { extents: u.k_snap_extents_at } : {}
		});
	}
	async #z(e, t) {
		let n = e.rt.xcacheName();
		if (!n || !t.has("k_store_restore")) return;
		await t.r("k_xcache_enable");
		let r = await e.rt.xcRead(n);
		if (!r) return void this.#N(`xcache ${n}: nothing saved\n`);
		let i = await t.r("k_store_restore_buf", r.length) >>> 0;
		new Uint8Array(e.kernel.memory.buffer).set(r, i);
		let a = await t.r("k_store_restore");
		this.#N(`xcache ${n}: ${(r.length / 1048576).toFixed(1)} MiB, restored ${a} modules\n`);
	}
	async #B(e) {
		let t = await e.r("k_crash_queue") >>> 0;
		if (!t) return;
		await e.watch(t);
		let n = new TextDecoder();
		(async () => {
			for (;;) {
				let t = e.seq(), { r, out: i } = await e.call("k_crash_take", { out: 16384 }).catch(() => ({ r: -1 }));
				if (r < 0) return;
				if (r === 0) {
					await e.changed(t);
					continue;
				}
				for (let e of n.decode(i[0].subarray(0, r)).split("\n")) {
					if (!e) continue;
					let t;
					try {
						t = JSON.parse(e);
					} catch {
						continue;
					}
					if (t.notice) {
						this.dispatchEvent(Object.assign(new Event("notice"), {
							pid: t.pid,
							name: t.name,
							text: t.reason,
							cmdline: t.cmdline ?? ""
						}));
						continue;
					}
					this.#N(`[gex] pid ${t.pid}${t.name ? ` (${t.name})` : ""} crashed: ${t.reason}\n`), this.dispatchEvent(Object.assign(new Event("crash"), t));
				}
			}
		})();
	}
	#V(e) {
		let t = this.#p.get(e.pid);
		t ? (this.#p.delete(e.pid), t[p].exit(e)) : (this.#m.set(e.pid, e), this.#m.size > 4096 && this.#m.delete(this.#m.keys().next().value));
	}
	#H(e, t) {
		let n = e?.status;
		if (n?.kind === "exec") {
			this.dispatchEvent(Object.assign(new Event("exec"), {
				pid: n.pid ?? t,
				path: n.path
			})), this.#U.delete(n.pid ?? t);
			return;
		}
		if (!n || n.kind !== "module" && n.kind !== "unit" || !n.path) return;
		let r = String(n.path).replace(/^wasm(dll|prog):/, ""), i = t, a = this.#U.get(i) ?? this.#U.set(i, /* @__PURE__ */ new Set()).get(i);
		a.has(r) || (a.add(r), this.#U.size > 4096 && this.#U.delete(this.#U.keys().next().value), this.dispatchEvent(Object.assign(new Event("image"), {
			pid: i,
			path: r,
			program: n.program !== void 0
		})));
	}
	#U = /* @__PURE__ */ new Map();
	#W(e, t) {
		for (let n of this.#G.get(e) ?? []) n(t);
	}
	#G = /* @__PURE__ */ new Map();
	async #K(e, t) {
		try {
			let n = this.#E.get(e);
			if (!n) throw Error(`no host call ${e}`);
			let r;
			try {
				r = t.trim() ? JSON.parse(t) : null;
			} catch {
				throw Error(`${e}: not JSON: ${t.slice(0, 200)}`);
			}
			let i = await n(r);
			return {
				ok: !0,
				text: i === void 0 ? "null" : JSON.stringify(i)
			};
		} catch (e) {
			return {
				ok: !1,
				text: String(e?.message ?? e)
			};
		}
	}
	get hostCalls() {
		let e = this.#E;
		return {
			register(t, n) {
				if (typeof t != "string" || !t || /[\0\s]/.test(t)) throw TypeError("hostCalls.register: a name without spaces");
				if (typeof n != "function") throw TypeError("hostCalls.register: a function");
				return e.set(t, n), () => {
					e.get(t) === n && e.delete(t);
				};
			},
			unregister(t) {
				e.delete(t);
			},
			names: () => [...e.keys()]
		};
	}
	get net() {
		return { connectGuest: (e, { host: t = "127.0.0.1" } = {}) => this.#q(e, t) };
	}
	get network() {
		return this.#C;
	}
	set network(e) {
		if (e != null && typeof e.connect != "function") throw TypeError("network: an object with connect(host, port), or null");
		this.#C = e ?? null, this.#w || this.#S.set(this.#w = new g(null)), this.#w.network = this.#C;
	}
	async #q(e, t) {
		if (this.#X("connectGuest"), ![
			"127.0.0.1",
			"localhost",
			"0.0.0.0"
		].includes(t)) throw Error(`connectGuest: only the guest's own 127.0.0.1, not ${t}`);
		if (!Number.isInteger(e) || e <= 0 || e > 65535) throw TypeError(`connectGuest: no port ${e}`);
		return this.#J((t) => this.#l.connectGuest(t, e));
	}
	async #J(e) {
		let t = this.#y++, n = this.#l, r = new ae({
			read: () => n.read(t),
			write: (e) => n.write(t, e),
			closeStdin: () => n.closeStdin(t),
			release: () => {
				n.release(t).catch(() => {}), this.#f.delete(t);
			}
		});
		this.#f.set(t, r);
		try {
			await e(t);
		} catch (e) {
			throw this.#f.delete(t), e;
		}
		return r;
	}
	listen(e) {
		let t = Te("listen", e);
		if (["stopped", "failed"].includes(this.#t.phase)) throw Error(`listen: the system is ${this.#t.phase}`);
		let n, r, i = new Promise((e, t) => {
			n = e, r = t;
		}), a = {
			path: t,
			l: null,
			binding: null,
			closed: !1
		};
		a.bind = () => a.binding ??= this.#l.listenUnix(t).then((e) => {
			a.l = e, n();
		}, (e) => {
			this.#D.delete(a), r(e);
		}), this.#D.add(a);
		let o = new oe(t, {
			ready: i,
			take: () => this.#Y(a),
			close: async () => {
				a.closed = !0, this.#D.delete(a), await a.binding?.catch(() => {}), a.l && this.#t.phase !== "stopped" && await this.#l.unlistenUnix(a.l, t).catch(() => {}), n();
			}
		});
		return this.#O && a.bind(), o;
	}
	async #Y(e) {
		let t = this.#l, n = await t.acceptUnix(e.l);
		return n === null ? null : e.closed || this.#t.phase === "stopped" ? (await this.#o.r("k_sock_close", n).catch(() => {}), null) : this.#J((e) => t.adopt(e, n));
	}
	async connect(e) {
		let t = Te("connect", e);
		return this.#X("connect"), this.#J((e) => this.#l.connectUnix(e, t));
	}
	#X(e) {
		if (this.#t.phase !== "running") throw Error(`${e}: the system is ${this.#t.phase}, not running`);
	}
	spawn(e, t = {}) {
		if (this.#X("spawn"), this.#A) throw Error(`spawn: this system has an init (${this.#A[0][0]}), which owns the processes; the page reaches programs through what it starts`);
		return this.#Z(e, t, !1, !1);
	}
	async signal(e, t) {
		if (typeof e != "string" || !e) throw TypeError("signal(name, sig): name is a process name");
		return this.#l ? this.#l.killNamed(e, d(t)) : 0;
	}
	get init() {
		return this.#j;
	}
	#Z(e, t, n, r) {
		[e, t] = Le(n ? "boot" : "spawn", e, t);
		let i = this.#y++, a = t.pty ? "pty" : t.detached ? "null" : "pipe", o = this.#l, s = (e) => e.catch((e) => this.#N(`gex: ${e?.message ?? e}\n`)), c = new te({
			argv: e,
			stdio: a,
			encoding: t.pty?.encoding,
			untilExit: r,
			read: (e, t) => o.read(i, e, t),
			unread: (e) => s(o.unread(i, e)),
			kick: () => o.kick(),
			write: (e) => o.write(i, e),
			closeStdin: () => o.closeStdin(i),
			resize: (e, t) => s(o.resize(i, e, t)),
			kill: (e, t) => s(o.kill(e, d(t))),
			release: () => {
				this.#f.delete(i), s(o.release(i));
			},
			windows: (e) => this.#r.get("windows")?.[p]?.of?.(e) ?? []
		});
		return this.#f.set(i, c), o.spawn({
			h: i,
			argv: e,
			env: f(t.env),
			cwd: t.cwd ?? "",
			stdio: a,
			cols: t.pty?.cols ?? 80,
			rows: t.pty?.rows ?? 24,
			init: n
		}).then((n) => {
			if (n.error) {
				this.#f.delete(i), c[p].failed(n.error);
				return;
			}
			this.#p.set(n.pid, c), c[p].started(n.pid);
			let r = this.#m.get(n.pid);
			r && (this.#m.delete(n.pid), this.#p.delete(n.pid), c[p].exit(r));
			let a = t.uid ?? 0;
			this.#u.spawnExec({
				pid: n.pid,
				exec: n.exec,
				fds: n.fds,
				cwd: n.cwd,
				wasmImage: n.wasmImage,
				uid: a,
				gid: t.gid ?? t.uid ?? 0
			}).catch((t) => {
				this.#N(`gex: ${e[0]} (pid ${n.pid}) did not start: ${t?.message ?? t}\n`), s(o.abandon(n.pid));
			});
		}, (e) => {
			this.#f.delete(i), c[p].failed(e);
		}), c;
	}
	#Q() {
		this.#v?.terminate(), this.#v = null, this.#_?.release(), this.#_ = null;
	}
	async #$(e, t) {
		let n = t.exclude().join("\n"), r = await e.r("k_fs_restore", { in: n });
		if (r === 2) {
			let t = await e.r("k_fs_restored_gen");
			console.error(`[gex] the filesystem's store: its last generation was torn or failed its checks; booted the one before it (${t >>> 0})`);
		} else r === 3 && console.error("[gex] the filesystem's store: nothing it kept could be read back; booted the sources alone");
	}
	async #ee(e, t, n) {
		let r = () => navigator.storage?.persist?.().catch(() => {});
		if (!n) return;
		if (n.kind === "memory") {
			n.max && await t.r("k_fs_limit", n.max % 4294967296, Math.floor(n.max / 4294967296));
			return;
		}
		let s = !!this.#e.debug.blockscheck;
		if (n.kind !== "page") {
			let e = await a(n.name);
			if (!e && n.wait) {
				let t = n.wait === !0 ? void 0 : n.wait;
				t?.throwIfAborted(), e = await a(n.name, {
					wait: !0,
					signal: t
				});
			}
			if (!e) throw i(n.name);
			this.#u.onStop(() => e.release()), this.#_ = e;
		}
		let c = await t.r("k_blocks_config", 0, 0, 0, 0);
		if (n.kind === "page") {
			try {
				await n.fs.open();
			} catch (e) {
				throw Error(`${n.fs.constructor.name}: the store would not open: ${e?.message ?? e}`);
			}
			this.#u.onStop(o(e.kernel.memory, c >>> 0, n.fs));
		} else {
			r();
			let t = new Worker(new URL(
				/* @vite-ignore */
				"" + new URL("assets/blocks-worker-CJg-JUIN.js", import.meta.url).href,
				"" + import.meta.url
			), {
				type: "module",
				name: "gex-blocks"
			}), i = await new Promise((r) => {
				t.onmessage = ({ data: e }) => {
					e.kind === "ready" && r(e);
				}, t.onerror = (e) => r({
					ok: !1,
					why: e.message ?? String(e)
				}), t.postMessage({
					memory: e.kernel.memory,
					ctl: c >>> 0,
					name: n.name,
					verify: s
				});
			});
			if (!i.ok) throw t.terminate(), Error(`OPFSFilesystem: the store ${n.name} would not open: ${i.why}`);
			this.#u.onStop(() => t.terminate()), this.#v = t;
		}
		await t.r("k_blocks_config", n.block, n.cache, n.inline, +!!s), this.#g = !0;
		let l = Math.min(1e3, n.writeback), u = Math.max(1, Math.round(n.writeback / l)), d = !1, f = 0, p = setInterval(() => {
			d || this.#t.phase !== "running" || (d = !0, t.r("k_blocks_tick", u).then((e) => {
				e < 0 && e !== f && console.error(`[gex] the filesystem's store failed a write-back: ${x(e, "").code}; written data is kept in memory and tried again`), f = e < 0 ? e : 0;
			}, () => {}).finally(() => {
				d = !1;
			}));
		}, l), m = () => {
			document.visibilityState === "hidden" && this.sync().catch(() => {});
		}, h = (e) => {
			let t = this.sync().catch(() => {});
			e?.persisted || t.finally(() => this.#Q());
		};
		typeof document == "object" && (document.addEventListener("visibilitychange", m), addEventListener("pagehide", h)), this.#u.onStop(() => {
			clearInterval(p), typeof document == "object" && (document.removeEventListener("visibilitychange", m), removeEventListener("pagehide", h));
		});
	}
	async #te(e, t, n) {
		if (typeof SharedArrayBuffer != "function" || !(e.memory?.buffer instanceof SharedArrayBuffer)) throw Error("setLazySource: the lazy source needs shared memory (a cross-origin isolated page, the default build)");
		let { makeControl: r } = await import("./lazy-cache-JMuWdPZC.js").then((e) => e.s), i = r(), { module: a, data: o } = t.lazySource(), s = new MessageChannel(), c = new Worker(new URL(
			/* @vite-ignore */
			"" + new URL("assets/lazy-source-worker-VkQ7X5Cc.js", import.meta.url).href,
			"" + import.meta.url
		), {
			type: "module",
			name: "lazy-source"
		}), l = await new Promise((t) => {
			c.onmessage = ({ data: e }) => {
				e.kind === "ready" && t(e);
			}, c.onerror = (e) => t({
				ok: !1,
				why: e.message ?? String(e)
			}), c.postMessage({
				ctl: i,
				memory: e.memory,
				module: a,
				data: o,
				port: s.port2
			}, [s.port2]);
		});
		if (!l.ok) throw c.terminate(), Error(`setLazySource: ${a}: ${l.why}`);
		return t.setLazyPort(s.port1), n.push(() => {
			c.terminate(), s.port1.close();
		}), {
			ctl: i,
			only: !0
		};
	}
	async run(e, { input: t, encoding: n = "utf-8", ...r } = {}) {
		if (this.#X("spawn"), this.#A) throw Error(`run: this system has an init (${this.#A[0][0]}), which owns the processes; the page reaches programs through what it starts`);
		let i = this.#Z(e, {
			...r,
			detached: !1,
			pty: void 0
		}, !1, !0), a = async (e) => {
			let t = [];
			for (let n = e.getReader();;) {
				let { value: e, done: r } = await n.read();
				if (r) break;
				t.push(e);
			}
			let r = t.reduce((e, t) => e + t.length, 0), i = new Uint8Array(r), a = 0;
			for (let e of t) i.set(e, a), a += e.length;
			return n ? new TextDecoder(n).decode(i) : i;
		}, o = a(i.stdout), s = a(i.stderr), c = i.stdin.getWriter();
		t !== void 0 && await c.write(typeof t == "string" ? new TextEncoder().encode(t) : await u(t, "input")), await c.close();
		let { code: l, signal: d } = await i.exited;
		return {
			code: l,
			signal: d,
			stdout: await o,
			stderr: await s
		};
	}
	async sync() {
		if (this.#t.phase !== "running" && !this.#n) throw Error(`sync: the system is ${this.#t.phase}, not running`);
		if (!this.#g) return;
		let e = await this.#o.r("k_fs_sync_all");
		if (e < 0) throw x(e, "/");
	}
	async shutdown() {
		if (this.#t.phase !== "stopped") {
			(this.#t.phase === "running" || this.#n) && this.#g && await this.sync().catch((e) => console.error(`[gex] shutdown: the filesystem's store could not take what was written: ${e.code ?? e.message}`)), this.#t.phase = "stopped";
			for (let e of this.#D) e.closed = !0, e.l && (e.l.closed = !0);
			this.#D.clear(), this.#l?.kick();
			for (let e of this.#f.values()) e[p].exit({
				code: 137,
				signal: 9,
				shutdown: !0
			});
			this.#f.clear(), this.#p.clear();
			for (let e of this.#r.values()) for (let t of [e].flat()) await t?.[p]?.shutdown?.();
			this.#u?.stop(), this.#o?.terminate(), this.dispatchEvent(new Event("stopped"));
		}
	}
	describe() {
		let e = this.#u?.host;
		return {
			phase: this.#t.phase,
			arch: this.#x,
			processes: [...this.#f.values()].map((e) => ({
				pid: e.pid,
				argv: e.argv
			})),
			pids: e?.pids ?? [],
			threads: e?.threads ?? 0,
			memory: { kernel: this.#u?.kernel?.memory?.buffer?.byteLength ?? 0 }
		};
	}
}, J = (e) => {
	if (typeof e != "string" || !e.startsWith("/")) throw TypeError(`not an absolute guest path: ${e}`);
	let t = [];
	for (let n of e.split("/")) !n || n === "." || (n === ".." ? t.pop() : t.push(n));
	return `/${t.join("/")}`;
}, ze = (e, t) => J(`${e}/${t}`), Be = (e) => e.length > 4 && e[0] === 40 && e[1] === 181 && e[2] === 47 && e[3] === 253;
async function Ve(e) {
	let t = await u(e, "tar");
	if (Be(t)) {
		let { unzstd: e } = await import("./zfetch-Cj5_OuvH.js");
		t = await e(t);
	}
	let n = new TextDecoder().decode(t.subarray(257, 262));
	if (t.length < 512 || n !== "ustar" && t.subarray(0, 512).some((e) => e !== 0)) {
		let n = new TextDecoder().decode(t.subarray(0, 40)).replace(/\s+/g, " ").trim();
		throw Error(`tar ${typeof e == "string" || e instanceof URL ? e : "(bytes)"}: not a tar or a zstd tar (it starts ${JSON.stringify(n)})`);
	}
	return t;
}
function He(e, t) {
	let n = String(e);
	if (!n.startsWith("/") || n.startsWith("//") || !t) return new URL(n, t);
	let r = new URL(t), i = r.pathname.replace(/[^/]*$/, ""), a = n.replace(/\/*$/, "").split("/").slice(1);
	for (let e = a.length; e > 0; e--) {
		let t = `/${a.slice(0, e).join("/")}/`;
		if (i.endsWith(t)) return new URL(`${i.slice(0, i.length - t.length)}${n.replace(/\/*$/, "/")}`, r);
	}
	return new URL(n, r);
}
async function Ue(e) {
	let t = e, n = globalThis.location?.href;
	if ((typeof e == "string" || e instanceof URL) && (n = new URL(e, globalThis.location?.href).href, t = JSON.parse(new TextDecoder().decode(await u(n, "lazy list")))), !Array.isArray(t)) {
		if (Array.isArray(t?.files)) {
			let e = He(t.base ?? "./", n);
			return t.files.map(([t, n, r, i, a]) => [
				t,
				n,
				new URL(r, e).href,
				a ?? void 0,
				i ?? void 0
			]);
		}
		throw TypeError("lazy: a list of [path, size, url] or its URL");
	}
	return t.map(([e, t, r, i, a]) => [
		e,
		t,
		new URL(r, n).href,
		i,
		a
	]);
}
async function We(e) {
	let t = typeof e == "string" || e instanceof URL ? JSON.parse(new TextDecoder().decode(await u(new URL(e, globalThis.location?.href).href, "lazy list"))) : e;
	if (!Array.isArray(t)) throw TypeError("lazy: a list of [path, size, key] or its URL");
	let n = new TextEncoder();
	for (let [e, r, i] of t) {
		if (typeof i != "string" || !i || n.encode(i).length > Ge) throw TypeError(`lazy ${e}: a lazy source's key is a string of 1 to ${Ge} bytes`);
		if (!Number.isSafeInteger(r) || r < 0) throw TypeError(`lazy ${e}: size ${r}`);
	}
	return t;
}
var Ge = 1e3;
function Ke(e) {
	let t = new URL(e, globalThis.location?.href);
	if (t.protocol === "file:") return decodeURIComponent(t.pathname);
	if (globalThis.location && t.origin !== globalThis.location.origin) throw Error(`lazy file ${e}: only the page's own origin can be read lazily`);
	return t.pathname + t.search + t.hash;
}
var qe = class extends EventTarget {
	#e;
	constructor(e, t, n) {
		super(), this.#e = e, this.path = t, this.provider = n;
	}
	unmount() {
		return this.#e.unmount(this.path);
	}
}, Je = 65536, Ye = 16384, Y = Symbol("fast store"), Xe = [
	"read",
	"write",
	"size",
	"truncate",
	"flush"
];
function Ze(e, t) {
	if (e ??= 256, !Number.isInteger(e) || e < 16 || e > 4096) throw TypeError(`${t}: cache is MiB, 16 to 4096`);
	return e;
}
function Qe(e, t) {
	if (e ??= 5e3, !Number.isInteger(e) || e < 100 || e > 6e5) throw TypeError(`${t}: writeback is ms, 100 to 600000`);
	return e;
}
var $e = Object.freeze([
	"/tmp",
	"/run",
	"/proc",
	"/sys",
	"/dev"
]), et = class e extends EventTarget {
	#e;
	#t;
	#n;
	#r = [];
	#i = /* @__PURE__ */ new Map();
	#a;
	#o = null;
	#s = null;
	#c = !1;
	constructor(t, { cache: n, writeback: r, exclude: i = [] } = {}) {
		if (new.target === e) throw TypeError("Filesystem is abstract: make a MemoryFilesystem(sys), an OPFSFilesystem(sys, { name }), or a subclass that implements its store");
		if (super(), !this[Y]) {
			let t = Xe.filter((t) => this[t] === e.prototype[t]);
			if (t.length) throw TypeError(`${new.target.name}: a Filesystem's store implements ${t.join(", ")}`);
		}
		if (this.#t = Ze(n, new.target.name), this.#n = Qe(r, new.target.name), !Array.isArray(i) || i.some((e) => typeof e != "string" || !e.startsWith("/"))) throw TypeError(`${new.target.name}: exclude is a list of absolute paths`);
		this.#a = i;
		let a = l(t, "Filesystem");
		a.attach("filesystem", this, { beforeBoot: !0 }), this.#e = a, a.beforeBoot((e) => this.#d(e)), this[p] = {
			sources: () => this.#r,
			cache: () => this.#t,
			writeback: () => this.#n,
			store: () => this[Y]?.() ?? {
				kind: "page",
				cache: this.#t,
				writeback: this.#n,
				block: Je,
				inline: Ye,
				fs: this
			},
			mounts: () => [...this.#i].map(([e, t]) => [e, t.id]),
			phase: () => this.#e.phase,
			exclude: () => [
				...$e,
				...this.#a,
				...this.#i.keys()
			],
			addImage: (e) => this.#u(Promise.resolve({
				image: !0,
				...e
			})),
			lazySource: () => this.#o,
			setLazyPort: (e) => {
				this.#s = e;
			}
		};
	}
	async open() {}
	async read(e, t) {
		throw X("read");
	}
	async write(e, t) {
		throw X("write");
	}
	async size() {
		throw X("size");
	}
	async truncate(e) {
		throw X("truncate");
	}
	async flush() {
		throw X("flush");
	}
	#l(e) {
		if (this.#e.phase !== "running") throw Error(`${e}: the system is ${this.#e.phase}, not running`);
		return this.#e.files();
	}
	setLazySource(e, { data: t } = {}) {
		if (this.#e.phase !== "new") throw Error(`setLazySource: before boot (the system is ${this.#e.phase})`);
		if (this.#o) throw Error("setLazySource: this filesystem has its lazy source already");
		if (this.#r.length) throw Error("setLazySource: before the first addTar or addFiles");
		let n;
		try {
			n = new URL(e, globalThis.location?.href).href;
		} catch {
			throw TypeError(`setLazySource: ${e} is not a module's URL`);
		}
		this.#o = {
			module: n,
			data: t
		};
	}
	get lazyPort() {
		return this.#s;
	}
	addTar(e, { at: t = "/", lazy: n, early: r = !1, xattrs: i } = {}) {
		if (r) {
			if (J(t) !== "/" || n || i) throw TypeError("addTar early: at the root, without lazy or xattrs (add those in an addTar of its own)");
			if (this.#e.phase !== "new") throw Error(`addTar early: before boot (the system is ${this.#e.phase})`);
			if (this.#c) throw Error("addTar early: one per filesystem");
			return this.#c = !0, this.#u(import("./early-tar-B8MEIskD.js").then(({ earlyLayer: t }) => t(e)));
		}
		let a = !!this.#o, o = i && Object.fromEntries(Object.entries(i).map(([e, n]) => [ze(t, e), n])), s = (async () => {
			if (a && n) {
				let r = await We(n);
				return {
					tar: e == null ? null : await Ve(e),
					at: J(t),
					lazy: r.map(([e, n, r, i, a]) => [
						ze(t, e),
						n,
						`=${r}`,
						i,
						a
					]),
					xattrs: o
				};
			}
			let r = n ? await Ue(n) : [];
			return {
				tar: e == null ? null : await Ve(e),
				at: J(t),
				lazy: r.map(([e, n, r, i, a]) => [
					ze(t, e),
					n,
					Ke(r),
					i,
					a
				]),
				xattrs: o
			};
		})();
		return this.#u(s);
	}
	addFiles(e, { mode: t } = {}) {
		let n = (async () => {
			let n = {}, r = {};
			for (let [i, a] of Object.entries(e)) n[J(i)] = typeof a == "string" ? new TextEncoder().encode(a) : await u(a, i), t !== void 0 && (r[J(i)] = t);
			return {
				files: n,
				modes: r
			};
		})();
		return this.#u(n);
	}
	#u(e) {
		return this.#e.phase === "new" || this.#e.phase === "booting" ? (this.#r.push(e), e.catch(() => {}), e.then(() => {})) : e.then((e) => {
			if (!this.#o && e.lazy?.some(([, , e]) => e.includes("#")) && !this.#e.restBundle()) throw Error("addTar: a rest bundle's lazy files (BUNDLE#OFFSET) after boot, in a system that booted with none: add the bundle's list before boot");
			return e.image ? this.#l("addTar").layImage(e) : this.#l("addTar").lay(e);
		}).then(() => {});
	}
	async #d(e) {
		e.layers = await Promise.all(this.#r), this.#r.length = 0;
	}
	#f() {
		let e = this.#e.pageFs();
		if (!e) throw Error("mount: this system serves no page directories");
		return e;
	}
	mount(e, t) {
		let n = J(e);
		if (n === "/") throw Error("mount: the root is the system's own");
		for (let e of [
			"stat",
			"readdir",
			"open",
			"read",
			"close"
		]) if (typeof t?.[e] != "function") throw TypeError(`mount: the provider has no ${e}()`);
		if (this.#i.has(n)) throw Error(`mount: ${n} is mounted already`);
		if (![
			"new",
			"booting",
			"running"
		].includes(this.#e.phase)) throw Error(`mount: the system is ${this.#e.phase}`);
		let r = this.#f().add(t), i = new qe(this, n, t);
		return this.#i.set(n, {
			mount: i,
			id: r
		}), i.ready = this.#e.phase === "running" ? this.#e.files().mount(n, r).then(() => i) : Promise.resolve(i), i;
	}
	async unmount(e) {
		let t = J(e), n = this.#i.get(t);
		if (!n) throw Object.assign(/* @__PURE__ */ Error(`unmount: nothing mounted at ${t}`), { code: "EINVAL" });
		this.#i.delete(t), this.#e.phase === "running" && await this.#e.files().unmount(t), this.#f().remove(n.id), n.mount.dispatchEvent(new Event("unmounted"));
	}
	mounts() {
		return [...this.#i.values()].map((e) => e.mount);
	}
	async readFile(e, { encoding: t } = {}) {
		let n = await this.#l("readFile").readFile(J(e));
		return t ? new TextDecoder(t).decode(n) : n;
	}
	async writeFile(e, t, { mode: n, append: r, exclusive: i } = {}) {
		let a = typeof t == "string" ? new TextEncoder().encode(t) : await u(t, e);
		return this.#l("writeFile").writeFile(J(e), a, {
			mode: n,
			append: r,
			exclusive: i
		});
	}
	async usedFiles() {
		this.#l("usedFiles");
		let e = this.#e.kernelSpec();
		if (!e?.module || !e?.memory) throw Error("usedFiles: the default build only (a shared kernel)");
		let { openedFiles: t } = await import("./app.mjs").then((e) => e.n);
		return t(e);
	}
	stat(e, { follow: t = !0 } = {}) {
		return this.#l("stat").stat(J(e), t);
	}
	readdir(e) {
		return this.#l("readdir").readdir(J(e));
	}
	mkdir(e, { recursive: t = !1, mode: n = 493 } = {}) {
		return this.#l("mkdir").mkdir(J(e), {
			recursive: t,
			mode: n
		});
	}
	rm(e, { recursive: t = !1, force: n = !1 } = {}) {
		return this.#l("rm").rm(J(e), {
			recursive: t,
			force: n
		});
	}
	rename(e, t) {
		return this.#l("rename").rename(J(e), J(t));
	}
	symlink(e, t) {
		return this.#l("symlink").symlink(e, J(t));
	}
	readlink(e) {
		return this.#l("readlink").readlink(J(e));
	}
	chmod(e, t) {
		return this.#l("chmod").chmod(J(e), t);
	}
	watch(e, t) {
		let n = J(e), r = this.#e;
		this.#p || (this.#p = /* @__PURE__ */ new Map(), r.on("watch", (e) => {
			let t = this.#p.get(e.h);
			t && (e.type === "gone" && this.#p.delete(e.h), t({
				type: e.type,
				path: e.name ? J(`${t.at}/${e.name}`) : t.at,
				...e.cookie ? { cookie: e.cookie } : {}
			}));
		}));
		let i = null, a = !1, o = Object.assign((e) => t(e), { at: n });
		return this.#l("watch"), r.programs().addWatch(n).then((e) => {
			if (i = e, a) return r.programs().rmWatch(i).catch(() => {});
			this.#p.set(i, o);
		}, (e) => t({
			type: "error",
			path: n,
			error: e
		})), () => {
			a || (a = !0, i !== null && this.#p.delete(i) && r.programs()?.rmWatch(i).catch(() => {}));
		};
	}
	#p = null;
}, X = (e) => /* @__PURE__ */ TypeError(`Filesystem.${e}: a subclass's store implements it`), tt = class extends et {
	#e;
	#t = [];
	#n = 0;
	constructor(e, { max: t } = {}) {
		if (t ??= 0, !Number.isSafeInteger(t) || t < 0) throw TypeError("MemoryFilesystem: max is a number of bytes");
		super(e), this.#e = t;
	}
	[Y]() {
		return {
			kind: "memory",
			max: this.#e
		};
	}
	async read(e, t) {
		let n = Math.max(0, Math.min(t, this.#n - e)), r = new Uint8Array(n);
		for (let t = 0; t < n;) {
			let i = e + t, a = this.#t[Math.floor(i / Z)], o = i % Z, s = Math.min(n - t, Z - o);
			a && r.set(a.subarray(o, o + s), t), t += s;
		}
		return r;
	}
	async write(e, t) {
		let n = e + t.length;
		n > this.#n && await this.truncate(n);
		for (let n = 0; n < t.length;) {
			let r = e + n, i = Math.floor(r / Z), a = r % Z, o = Math.min(t.length - n, Z - a);
			(this.#t[i] ??= new Uint8Array(Z)).set(t.subarray(n, n + o), a), n += o;
		}
	}
	async size() {
		return this.#n;
	}
	async truncate(e) {
		if (this.#e && e > this.#e) throw Object.assign(/* @__PURE__ */ Error("MemoryFilesystem: past its max"), { code: "ENOSPC" });
		if (e < this.#n) {
			this.#t.length = Math.ceil(e / Z);
			let t = this.#t[this.#t.length - 1];
			t && e % Z && t.fill(0, e % Z);
		}
		this.#n = e;
	}
	async flush() {}
}, Z = 1 << 20, nt = class e extends et {
	#e;
	#t;
	constructor(e, { name: t, cache: n, writeback: r, wait: i = !1 } = {}) {
		if (t = String(t ?? ""), !/^[A-Za-z0-9._-]{1,64}$/.test(t)) throw TypeError("OPFSFilesystem: name the store ({ name }: letters, digits, . _ -)");
		if (i !== !0 && i !== !1 && !(typeof AbortSignal == "function" && i instanceof AbortSignal)) throw TypeError("OPFSFilesystem: wait is true, false or an AbortSignal");
		super(e, {
			cache: n,
			writeback: r
		}), this.#e = t, this.#t = i;
	}
	[Y]() {
		return {
			kind: "opfs",
			name: this.#e,
			cache: this[p].cache(),
			writeback: this[p].writeback(),
			block: Je,
			inline: Ye,
			wait: this.#t
		};
	}
	static async busy(e) {
		let t = await a(String(e));
		return !t || (t.release(), !1);
	}
	async #n() {
		return (await (await navigator.storage.getDirectory()).getDirectoryHandle(`gex-fs-${this.#e}`, { create: !0 })).getFileHandle("blocks", { create: !0 });
	}
	async read(e, t) {
		let n = await (await this.#n()).getFile();
		return new Uint8Array(await n.slice(e, e + t).arrayBuffer());
	}
	async write(e, t) {
		let n = await (await this.#n()).createWritable({ keepExistingData: !0 });
		try {
			await n.write({
				type: "write",
				position: e,
				data: t
			}), await n.close();
		} catch (e) {
			throw await n.abort().catch(() => {}), rt(e);
		}
	}
	async size() {
		return (await (await this.#n()).getFile()).size;
	}
	async truncate(e) {
		let t = await (await this.#n()).createWritable({ keepExistingData: !0 });
		try {
			await t.truncate(e), await t.close();
		} catch (e) {
			throw await t.abort().catch(() => {}), rt(e);
		}
	}
	async flush() {}
	static async erase(e) {
		let t = await navigator.storage.getDirectory();
		for (let n = 0;; n++) try {
			return await t.removeEntry(`gex-fs-${e}`, { recursive: !0 });
		} catch (e) {
			if (e?.name === "NotFoundError") return;
			if (e?.name !== "NoModificationAllowedError" || n >= 100) throw e;
			await new Promise((e) => setTimeout(e, 100));
		}
	}
	async erase() {
		let t = this[p].phase();
		if (t !== "new" && t !== "stopped" && t !== "failed") throw Error(`OPFSFilesystem: erase() while the system is ${t}`);
		await e.erase(this.#e);
	}
}, rt = (e) => Object.assign(e instanceof Error ? e : Error(String(e)), { code: e?.name === "QuotaExceededError" ? "ENOSPC" : "EIO" });
//#endregion
//#region ../src/windows/x11.js
function it(e) {
	return e ? {
		XDG_RUNTIME_DIR: "/tmp",
		WAYLAND_DISPLAY: "wayland-0",
		DISPLAY: ":0"
	} : {
		XDG_RUNTIME_DIR: "/tmp",
		WAYLAND_DISPLAY: "wayland-0"
	};
}
function at(e, t = {}) {
	e.afterBoot(async (n) => {
		if (!n.wlChannel && !n.startX) return;
		let r = await e.programs().holdX(), i = null;
		e.on("x-wanted", () => {
			i ??= n.startX ? n.startX({
				listen: r,
				rootful: !!t.rootful
			}) : n.rt.startXServer({
				kernel: n.kernel,
				wlChannel: n.wlChannel,
				compositor: () => n.compositor,
				term: n.term,
				listen: r,
				rootful: !!t.rootful
			}), i.catch((t) => e.say(`gex: the X server would not start: ${t?.message ?? t}\n`));
		}), n.onStop(() => i?.then((e) => e?.terminate?.(), () => {}));
	});
}
//#endregion
//#region ../src/windows/compositor.js
async function ot(e, t, n, r, i) {
	let { Compositor: a } = await import("./compositor-Dgcheh4I.js"), o = /* @__PURE__ */ new Set(), s = null;
	r.add((e) => {
		if (e.ev === "comp-out") for (let t of [...o]) t({ data: e.m });
		else e.ev === "comp-stats" && s && s.set(e.stats.subarray(0, s.length));
	});
	let c = {
		postMessage(e, t = []) {
			e?.kind === "init" && e.stats && (s = new Int32Array(e.stats)), n.post({ comp: e }, t);
		},
		addEventListener(e, t) {
			e === "message" && o.add(t);
		},
		removeEventListener(e, t) {
			o.delete(t);
		},
		terminate() {}
	};
	return a.create(e, null, e, {
		makeWorker: () => c,
		scale: t,
		background: i
	});
}
function st(e) {
	if (e == null) return null;
	let { color: t = null, image: n = null, anchor: r = "center" } = typeof e == "string" ? { color: e } : e;
	if (t !== null && !/^#[0-9a-fA-F]{6}$/.test(t)) throw TypeError(`CompositorWindows: background colour ${t} (#rrggbb)`);
	if (![
		"top",
		"center",
		"bottom"
	].includes(r)) throw TypeError(`CompositorWindows: background anchor ${r} (top, center or bottom)`);
	return {
		desktop: t ? [
			1,
			3,
			5
		].map((e) => parseInt(t.slice(e, e + 2), 16) / 255) : null,
		wallpaper: n ? (async () => {
			try {
				let e = typeof Blob == "function" && n instanceof Blob ? n : await (await fetch(new URL(n, globalThis.location?.href))).blob();
				return {
					bitmap: await createImageBitmap(e),
					anchor: r
				};
			} catch (e) {
				return console.warn("gex: the background image did not load:", e), null;
			}
		})() : null
	};
}
var Q = () => Math.max(1, Number(globalThis.devicePixelRatio) || 1);
function ct(e) {
	if (typeof e.getBoundingClientRect != "function" || !e.isConnected) return;
	let t = e.getBoundingClientRect();
	if (!t.width || !t.height) return;
	let n = e.width, r = e.height;
	e.width = n + 1, e.height = r + 1;
	let i = e.getBoundingClientRect();
	e.width = n, e.height = r, i.width !== t.width && (e.style.width = `${t.width}px`), i.height !== t.height && (e.style.height = `${t.height}px`);
	let a = Q(), o = getComputedStyle(e), s = (e) => parseFloat(e) || 0, c = t.width - s(o.borderLeftWidth) - s(o.borderRightWidth) - s(o.paddingLeft) - s(o.paddingRight), l = t.height - s(o.borderTopWidth) - s(o.borderBottomWidth) - s(o.paddingTop) - s(o.paddingBottom);
	e.width = Math.max(1, Math.round(c * a)), e.height = Math.max(1, Math.round(l * a));
}
var lt = class extends EventTarget {
	#e = null;
	#t;
	constructor(e, { canvas: t, scale: n, x11: r = null, background: i = null } = {}) {
		if (super(), typeof t?.getContext != "function") throw TypeError("CompositorWindows: a canvas");
		if (r !== null && r !== "rootless" && r !== "rootful") throw TypeError("CompositorWindows: x11 is 'rootless', 'rootful' or null");
		let a = st(i), o = l(e, "CompositorWindows");
		o.attach("windows", this, { beforeBoot: !0 });
		let s = n == null || n === "auto";
		s && ct(t), this.#n = s ? Q() : Math.max(1, Number(n) || 1), o.devices(async (e) => {
			let n = this.#n;
			if (e.single) {
				e.single.wl = {
					width: t.width,
					height: t.height,
					scale: n,
					attach: async (e, r) => (this.#e = await ot(t, n, e, r, a), s && this.#i(t), { compositor: this.#e })
				};
				return;
			}
			Object.assign(e, await e.rt.openWayland({
				wl: t,
				wlScale: n,
				background: a,
				say: (t) => e.say(`${t}\n`)
			})), this.#e = e.compositor, s && this.#i(t);
		});
		let c = { rootful: r === "rootful" };
		r && at(o, c), this.#t = !!r, this[p] = {
			x: c,
			of: () => [],
			shutdown: () => {
				this.#r?.(), this.#e?.stop();
			},
			windowAt: (e, t) => this.#e?.windowAt?.(e, t) ?? null
		};
	}
	#n = 1;
	#r = null;
	#i(e) {
		if (typeof ResizeObserver != "function") return;
		let t = e.width, n = e.height, r = null, i = () => {
			let e = Q();
			e !== this.#n && (this.#n = e, this.#e?.setScale?.(e));
		}, a = () => {
			r?.removeEventListener("change", o), r = globalThis.matchMedia?.(`(resolution: ${Q()}dppx)`) ?? null, r?.addEventListener("change", o);
		}, o = () => {
			l(), a();
		}, s = (e, r) => {
			let a = Q(), o = (e, t) => e && Math.abs(e - t * a) < 2 ? e : Math.round(t * a), s = o(e?.inlineSize, r?.inlineSize ?? 0), c = o(e?.blockSize, r?.blockSize ?? 0);
			i(), !(!s || !c || s === t && c === n) && (t = s, n = c, this.#e?.resize(t, n));
		}, c = new ResizeObserver(([e]) => {
			s((Number(globalThis.devicePixelRatio) || 1) >= 1 ? e.devicePixelContentBoxSize?.[0] : null, e.contentBoxSize?.[0]);
		}), l = () => {
			let t = e.getBoundingClientRect();
			s(null, {
				inlineSize: e.clientWidth || t.width,
				blockSize: e.clientHeight || t.height
			});
		};
		globalThis.addEventListener?.("resize", l);
		try {
			c.observe(e, { box: "device-pixel-content-box" });
		} catch {
			c.observe(e);
		}
		a(), this.#r = () => {
			c.disconnect(), r?.removeEventListener("change", o), globalThis.removeEventListener?.("resize", l);
		};
	}
	get env() {
		return it(this.#t);
	}
	resize(e, t) {
		this.#e?.resize(e, t);
	}
	describe({ pixels: e = !0 } = {}) {
		return this.#e?.describe({ pixels: e }) ?? Promise.resolve(null);
	}
};
//#endregion
//#region ../src/windows/mirrored.js
function ut(e, t, n, r) {
	e.single.wl = {
		dom: !0,
		...n,
		attach: async (n, i) => {
			let a = await e.rt.openWaylandMirror({
				wl: t,
				post: (e, t) => n.post({ wl: {
					fn: e,
					args: t
				} }),
				onDesktop: r,
				say: (t) => e.say(`${t}\n`)
			});
			return i.add((e) => {
				e.ev === "wl-mirror" ? a.apply(e.update) : e.ev === "wl-drop" && a.compositor.dropMemory(e.token);
			}), a;
		}
	};
}
//#endregion
//#region ../src/windows/single.js
var dt = class extends EventTarget {
	#e = null;
	#t;
	#n;
	constructor(e, { container: t, x11: n = null } = {}) {
		if (super(), !t || t.nodeType !== 1) throw TypeError("SingleCanvas: a container element");
		if (n !== null && n !== "rootless") throw TypeError("SingleCanvas: x11 is 'rootless' or null");
		this.#n = !!n;
		let r = l(e, "SingleCanvas");
		this.#t = t, r.attach("windows", this, { beforeBoot: !0 });
		let i = {};
		r.devices(async (e) => {
			let { bareDesktop: n } = await import("./bare-desktop-BammE5CD.js"), r = (e) => {
				this.#e = n(e, t), i.onDesktop?.(e, this.#e), e.onwindowgone = () => this.dispatchEvent(new Event("change"));
				let r = e.onwindow;
				e.onwindow = (e) => {
					r(e), this.dispatchEvent(new Event("change"));
				};
			};
			if (e.single) {
				ut(e, t, {
					width: t.clientWidth,
					height: t.clientHeight,
					scale: 1
				}, r);
				return;
			}
			Object.assign(e, await e.rt.openWayland({
				wl: t,
				onDesktop: r,
				say: (t) => e.say(`${t}\n`)
			}));
		}), n && at(r, i), this[p] = {
			x: i,
			of: () => [],
			shutdown: () => this.#e?.stop()
		};
	}
	get env() {
		return it(this.#n);
	}
	resized() {
		this.#e?.resizeOutput(this.#t.clientWidth, this.#t.clientHeight);
	}
	describe() {
		return this.#e?.describe?.() ?? null;
	}
}, ft = class extends EventTarget {
	#e = null;
	#t = null;
	constructor(e, { eager: t = !1, d3d: n = !1, source: r = null } = {}) {
		super();
		let i = l(e, "MesaGl");
		i.attach("gl", this, { beforeBoot: !0 }), i.devices(async (e) => {
			if (e.single) {
				if (!e.single.wl) throw Error("MesaGl draws into the windows: make HostWindows, CompositorWindows or SingleCanvas too");
				let i = e.single.wl.dom;
				e.single.gl = {
					d3d: n,
					attach: (e, n, a) => {
						this.#e = async () => {
							let { assetUrl: t, assetFiles: o } = await import("./page-env-D1b6oneQ.js").then((e) => e.a), s = {
								api: "core",
								url: t("/gex/st/gex-wgpu-replay.js"),
								files: o("/gex/st/")
							};
							return i ? e.hostGl(null, { device: (await import("./gl-relay-Bs_qI55M.js")).relayedGl(a, n, s) }) : e.hostGl(null, r ? {
								...s,
								source: r
							} : s);
						}, t || n.add((e) => {
							e.ev === "gl-wanted" && this.start().catch(() => {});
						});
					}
				};
				return;
			}
			if (!e.compositor) throw Error("MesaGl draws into the windows: make HostWindows, CompositorWindows or SingleCanvas too");
			e.glChannel = await e.rt.openGlChannel(n), this.#e = e.rt.glStarter(e.compositor, e.glChannel, {
				dom: e.dom,
				source: r,
				...i.preset.glBackend ? { backend: i.preset.glBackend } : {}
			}, e.term), t || e.rt.glOnFirstRequest(e.glChannel, this.#e);
		}, 1), i.afterBoot(() => {
			t && this.start();
		});
	}
	start() {
		return this.#e ? (this.#t ??= Promise.resolve(this.#e()).then((e) => {
			if (e == null) throw Error(globalThis.__gexGlError ?? "Mesa did not start");
			return this.dispatchEvent(Object.assign(new Event("started"), { description: e })), e;
		}, (e) => {
			throw e;
		}), this.#t.catch((e) => this.dispatchEvent(Object.assign(new Event("failed"), { error: e }))), this.#t) : Promise.reject(/* @__PURE__ */ Error("MesaGl: the system is not running"));
	}
}, pt = 16, mt = 4, $ = 0, ht = 1, gt = 2, _t = 3, vt = 4, yt = 5, bt = 6, xt = 14, St = 30, Ct = 62, wt = 32, Tt = 16, Et = 128;
function Dt(e) {
	let t = /Vendor: ([0-9a-f]{4}) Product: ([0-9a-f]{4})/i.exec(e) ?? /^([0-9a-f]{1,4})-([0-9a-f]{1,4})-/i.exec(e);
	return t ? [parseInt(t[1], 16), parseInt(t[2], 16)] : [0, 0];
}
function Ot(e) {
	return String(e).replace(/\s*\((?:[^()]*(?:Vendor|STANDARD GAMEPAD)[^()]*)\)\s*$/i, "").replace(/^[0-9a-f]{1,4}-[0-9a-f]{1,4}-/i, "").trim() || "Gamepad";
}
var kt = class extends EventTarget {
	#e;
	#t;
	#n = null;
	#r = 0;
	#i = [];
	#a = 0;
	#o = 0;
	#s = !1;
	#c = null;
	#l = null;
	constructor(e, { source: t } = {}) {
		super(), this.#t = t ?? (() => globalThis.navigator?.getGamepads?.() ?? []);
		let n = l(e, "Gamepads");
		this.#e = n, n.attach("gamepads", this), n.afterBoot(async (e) => {
			this.#c = n.kernel();
			let t, r = e.kernel.memory;
			if (e.joy) {
				let n = await e.joy.table();
				t = n.at, t && (this.#l = {
					at: t,
					write: e.joy.write
				}, r = { buffer: n.words.buffer });
			} else t = await this.#c.r("k_joy_table") >>> 0;
			if (this.#s) return;
			if (!t) {
				n.say("gex: Gamepads: this kernel has no game controller table\n");
				return;
			}
			this.#n = r, this.#r = this.#l ? 0 : t;
			let i = this.#u()[(this.#r >>> 2) + 2];
			this.#i = Array.from({ length: i }, () => null), this.#d();
		});
	}
	get env() {
		return { SDL_JOYSTICK_DISABLE_UDEV: "1" };
	}
	get pads() {
		return this.#i.flatMap((e, t) => e ? [{
			slot: t,
			id: e.id,
			mapping: e.mapping
		}] : []);
	}
	#u() {
		return new Int32Array(this.#n.buffer);
	}
	#d() {
		let e = () => {
			if (!this.#s) {
				try {
					this.poll();
				} catch (e) {
					this.#e.say(`gex: Gamepads: ${e?.message ?? e}\n`);
				}
				globalThis.requestAnimationFrame && globalThis.document?.visibilityState === "visible" ? this.#o = requestAnimationFrame(e) : this.#a = setTimeout(e, 16);
			}
		};
		e();
	}
	poll() {
		if (!this.#n || this.#s) return;
		let e = [...this.#t() ?? []], t = /* @__PURE__ */ new Set(), n = !1;
		for (let r of e) !r || !r.connected || r.index >= this.#i.length || (t.add(r.index), n = this.#p(r.index, r) || n);
		for (let e = 0; e < this.#i.length; e++) this.#i[e] && !t.has(e) && (n = this.#m(e) || n);
		n && this.#h();
	}
	#f(e) {
		return (this.#r >>> 2) + pt + e * 64;
	}
	#p(e, t) {
		let n = /* @__PURE__ */ new Int32Array(64), r = this.#i[e], i = !r || r.id !== t.id || r.mapping !== t.mapping, a = Math.min(t.buttons.length, wt), o = Math.min(t.axes.length, Tt);
		n[gt] = t.mapping === "standard" ? 1 : 2;
		let [s, c] = Dt(t.id);
		n[_t] = s << 16 | c, n[vt] = a | o << 8;
		let l = 0;
		for (let e = 0; e < a; e++) {
			let r = t.buttons[e];
			r.pressed && (l |= 1 << e);
			let i = Math.round(Math.max(0, Math.min(1, r.value ?? +!!r.pressed)) * 255);
			n[bt + (e >> 2)] |= i << (e & 3) * 8;
		}
		n[yt] = l;
		for (let e = 0; e < o; e++) n[xt + e] = Math.round(Math.max(-1, Math.min(1, t.axes[e] || 0)) * 32767);
		let u = new TextEncoder().encode(Ot(t.id)).subarray(0, 127), d = new Uint8Array(Et);
		d.set(u);
		let f = new Int32Array(d.buffer);
		if (n.set(f, St), !i && r.words.every((e, t) => t === ht || t === $ || t >= Ct || e === n[t])) return !1;
		let p = this.#u(), m = this.#f(e);
		n[ht] = i ? p[m + ht] + 1 | 0 : p[m + ht];
		let h = Date.now();
		n[Ct] = h % 4294967296 | 0, n[63] = Math.floor(h / 4294967296), Atomics.add(p, m + $, 1);
		for (let e = 1; e < 64; e++) Atomics.store(p, m + e, n[e]);
		return Atomics.add(p, m + $, 1), this.#i[e] = {
			id: t.id,
			mapping: t.mapping,
			words: n
		}, i && (Atomics.store(p, (this.#r >>> 2) + mt, Math.floor(h / 1e3)), this.dispatchEvent(Object.assign(new Event("connect"), {
			slot: e,
			gamepad: t
		}))), !0;
	}
	#m(e) {
		let t = this.#u(), n = this.#f(e);
		Atomics.add(t, n + $, 1), Atomics.store(t, n + gt, 0), Atomics.add(t, n + $, 1), Atomics.store(t, (this.#r >>> 2) + mt, Math.floor(Date.now() / 1e3));
		let r = this.#i[e];
		return this.#i[e] = null, this.dispatchEvent(Object.assign(new Event("disconnect"), {
			slot: e,
			gamepad: {
				id: r.id,
				mapping: r.mapping
			}
		})), !0;
	}
	#h() {
		if (this.#l) return void this.#l.write(this.#l.at, this.#u().slice());
		this.#c?.r("k_joy_notify").catch(() => {});
	}
	close() {
		if (this.#s) return;
		let e = !1;
		if (this.#n) for (let t = 0; t < this.#i.length; t++) this.#i[t] && (e = this.#m(t) || e);
		e && this.#h(), this.#s = !0, clearTimeout(this.#a), this.#o && cancelAnimationFrame(this.#o);
	}
}, At = class extends EventTarget {
	#e;
	#t;
	#n;
	#r;
	#i = "idle";
	#a = () => this.#s();
	#o = !1;
	constructor(e, t, { wine: n, env: r = [] } = {}) {
		if (super(), !(t instanceof kt)) throw TypeError("WineControllers takes a Gamepads as its second argument");
		if (typeof n != "string" || !n) throw TypeError("WineControllers: wine, the Wine loader's path");
		l(e, "WineControllers"), this.#e = e, this.#t = n, this.#n = Array.isArray(r) ? r.map(String) : Object.entries(r).map(([e, t]) => `${e}=${t}`), this.#r = t, t.addEventListener("connect", this.#a), t.pads.length && this.#s();
	}
	get state() {
		return this.#i;
	}
	async #s() {
		if (this.#o || this.#i !== "idle") return;
		this.#i = "starting";
		let e = -1;
		try {
			let t = await this.#e.run([
				this.#t,
				"sc",
				"start",
				"winebus"
			], { env: this.#n });
			e = t.code === 32 ? 0 : t.code;
		} catch {
			e = -1;
		}
		this.#i = e === 0 ? "started" : "idle", this.dispatchEvent(Object.assign(new Event("start"), { code: e }));
	}
	close() {
		this.#o = !0, this.#r.removeEventListener("connect", this.#a);
	}
}, jt = ["PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin", "HOME=/root"], Mt = (e) => Object.fromEntries(Object.entries(e).filter(([, e]) => e != null));
function Nt(e, t, n) {
	let r = /\/wine$/.test(e) ? e : typeof t == "string" && /\/wine$/.test(t) ? t : null;
	return r && n(`${r.replace(/\/[^/]*$/, "")}/libSDL2-2.0.so.0`) ? r : null;
}
async function Pt(e, { elf: i, args: a, files: o = {}, dirs: s = [], modes: l = {}, hard: u = {}, symlinks: d = {}, lazy: f = [], mtimes: m, xattrs: h, stream: g = null, env: _ = [], cwd: v = "/", uid: y, tty: ee = !0, filesystem: te, wl: b = null, wlScale: ne = 1, onDesktop: re = null, hostX: x = !1, gl: S = null, glLazy: ie = !1, glSource: ae = null, glBackend: oe, d3d: C = !1, network: w = null, onNetEvent: T = null, wine: E = null, playAudio: D = !0, onFilesLoaded: O = null, onSystem: k = null, closure: A = null, closureBuildNumbered: se, fill: ce, lazyCache: j, restBundle: M, identities: le, stateful: ue, providerSources: de, preModules: fe, lateUnits: pe, heartbeat: me, recompileObjects: N, link: P, pageFs: he, transfer: ge, wlInput: _e, ...F }) {
	let ve = Object.keys(F);
	if (ve.length) throw TypeError(`runProgram: no option ${ve.join(", ")}`);
	if (!Array.isArray(a) || !a.length) throw TypeError("runProgram: args, the program's argv");
	if (S && S !== "compositor") throw TypeError("runProgram: gl is 'compositor' (the windows' Mesa) or nothing");
	let I = a[0], ye = !!g || o[I] !== void 0 || u[I] !== void 0 || ((e) => {
		let t = "";
		for (let n of e.split("/").filter(Boolean)) if (t += `/${n}`, d[t] !== void 0) return !0;
		return !1;
	})(I);
	if (!i && !ye) throw Error(`runProgram: no ${I} in the files`);
	let L = r(), R = new Re({
		baseUrl: globalThis.GEX_ASSET_BASE ?? (globalThis.location ? new URL("/", globalThis.location.href).href : void 0),
		xcache: !!L.get("xcache") && L.get("xcache") !== "0",
		arch: t(),
		debug: Object.fromEntries(L)
	}), z = R[p];
	z.preset.loud = !0, Object.assign(z.preset.host, Mt({
		closure: A,
		closureBuildNumbered: se,
		fill: ce,
		lazyCache: j,
		restBundle: M,
		identities: le,
		stateful: ue,
		providerSources: de,
		preModules: fe,
		lateUnits: pe,
		heartbeat: me,
		recompileObjects: N,
		link: P,
		uid: y
	})), Object.assign(z.preset.exec, Mt({
		recompileObjects: N,
		heartbeat: me,
		link: P,
		pins: A?.pins
	})), oe && (z.preset.glBackend = oe), D && z.preset.onMessage.push((e) => {
		e.kind === "audio" && n(e);
	}), T && z.preset.onMessage.push((e) => {
		e.kind === "net" && T(e.event);
	});
	let B = c(te);
	if (!B) throw TypeError("runProgram: choose where the files are kept: filesystem is 'memory', { kind: 'memory', max } or { kind: 'opfs', name, cache }");
	let be = B.kind === "opfs" ? new nt(R, B) : new tt(R, B), V = { ...o }, xe = { ...l };
	ye || (V[I] = i, xe[I] ??= 493), be[p].addImage({
		files: V,
		modes: xe,
		dirs: s,
		lazy: f,
		hard: u,
		symlinks: d,
		mtimes: m,
		xattrs: h,
		...g ? {
			stream: g.parts,
			streamIndex: g.index ?? null
		} : {}
	});
	let H = null;
	b && typeof b.getContext == "function" ? H = new lt(R, {
		canvas: b,
		scale: ne,
		x11: x === "rootful" ? "rootful" : "rootless"
	}) : b && (H = new dt(R, {
		container: b,
		x11: "rootless"
	}), H[p].x.onDesktop = (e, t) => {
		globalThis.__gexCompositor = t, re?.(e);
	}), H && (H[p].x.rootful = x === "rootful");
	let U = S && H ? new ft(R, {
		eager: !ie,
		d3d: C,
		source: ae
	}) : null;
	w && z.sockets(w);
	let Se = (e) => o[e] !== void 0 || !!g?.has(e) || f.some(([t]) => t === e);
	await R.boot();
	let W = Nt(I, E, Se);
	for (let e of Object.keys(V)) delete V[e];
	O?.();
	let G = z.sys();
	k?.({
		system: R,
		host: G.host,
		kernel: G.kernel,
		compositor: G.compositor,
		wlChannel: G.wlChannel,
		startGl: U ? () => U.start() : null
	});
	let Ce = ee ? {
		cols: e.cols ?? 80,
		rows: e.rows ?? 24
	} : void 0, K = R.spawn(a, Mt({
		env: _.length ? _ : jt,
		cwd: v,
		uid: y,
		gid: y,
		pty: Ce
	}));
	W && new At(R, new kt(R), {
		wine: W,
		env: _.length ? _ : jt
	}).addEventListener("start", (e) => {
		e.code && z.say(`gex: winebus did not start (sc: ${e.code})\n`);
	});
	let q = [];
	if (K.pty) K.pty.addEventListener("data", (t) => e.write(t.data)), q.push(e.onData((e) => K.pty.write(e))), q.push(e.onResize?.(({ rows: e, cols: t }) => K.pty.resize(t, e)));
	else {
		let t = async (t) => {
			for (let n = t.getReader();;) {
				let { value: t, done: r } = await n.read();
				if (r) return;
				e.write(t);
			}
		};
		t(K.stdout).catch(() => {}), t(K.stderr).catch(() => {});
		let n = K.stdin.getWriter(), r = new TextEncoder();
		q.push(e.onData((e) => {
			n.write(typeof e == "string" ? r.encode(e) : e).catch(() => {});
		}));
	}
	e.focus?.();
	try {
		let { code: e } = await K.exited;
		return await Promise.race([K[p].drained(), new Promise((e) => setTimeout(e, 1e3))]), {
			status: e,
			host: G.host,
			system: R
		};
	} finally {
		for (let e of q) e?.dispose?.();
		await R.shutdown();
	}
}
//#endregion
export { Pt as runPreset };
