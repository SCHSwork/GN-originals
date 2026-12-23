import { n as e } from "./rolldown-runtime-B0aSnxlc.js";
import "./single-DQLSmT-y.js";
//#region ../../hosts/browser/js/wl-bridge.mjs
var t = /* @__PURE__ */ e({
	DRAG_ACCEPTS: () => 1,
	DRAG_ANSWERED: () => 2,
	DRAG_FINISHED: () => 8,
	DRAG_TAKEN: () => 4,
	EV: () => 8,
	EV_AXIS: () => 2,
	EV_BUTTON: () => 1,
	EV_CLOSE: () => 8,
	EV_CONFIGURE: () => 7,
	EV_DISMISS_POPUP: () => 9,
	EV_DRAG_ENTER: () => 11,
	EV_DRAG_LEAVE: () => 14,
	EV_DRAG_MOTION: () => 12,
	EV_DROP: () => 13,
	EV_KEY: () => 3,
	EV_KEYBOARD_FOCUS: () => 6,
	EV_MODS: () => 4,
	EV_MOTION: () => 0,
	EV_MOVED: () => 10,
	EV_POINTER_CLEAR: () => 5,
	EV_POINTER_LOCK: () => 15,
	EV_RELATIVE: () => 16,
	F_CONFIGURE_PENDING: () => 4,
	F_EXTERNAL: () => 2,
	F_FULLSCREEN: () => 1,
	F_INPUT_REGION: () => 128,
	F_POINTER_LOCK: () => m,
	GLASS_FRAME_ACTIVE: () => 2,
	GLASS_FRAME_MAXIMIZED: () => 4,
	GLASS_FRAME_ON: () => 1,
	GLASS_FRAME_TOOL: () => 8,
	GLASS_RECTS: () => 4,
	ICON_BYTES: () => c,
	P_GRAB: () => 4,
	P_PLACED: () => 1,
	P_UNMANAGED: () => 2,
	REC: () => 160,
	ROLE_CURSOR: () => 4,
	ROLE_POPUP: () => 2,
	ROLE_SUBSURFACE: () => 3,
	ROLE_TOPLEVEL: () => 1,
	R_ACTIVATE: () => 32,
	R_ADDR: () => 8,
	R_ADDR_HI: () => 37,
	R_APP_ID: () => 102,
	R_APP_ID_WORDS: () => 16,
	R_CLIENT: () => 0,
	R_DAMAGE_H: () => 15,
	R_DAMAGE_W: () => 14,
	R_DAMAGE_X: () => 12,
	R_DAMAGE_Y: () => 13,
	R_FLAGS: () => 16,
	R_FORMAT: () => 10,
	R_GLASS: () => 119,
	R_GLASS_AFTERGLOW: () => 154,
	R_GLASS_ARGB: () => 120,
	R_GLASS_BALANCE: () => 121,
	R_GLASS_CLIENT: () => 155,
	R_GLASS_FRAME: () => 138,
	R_GLASS_ICON: () => 159,
	R_GLASS_RECTS: () => 122,
	R_GL_ORIGIN: () => 26,
	R_GL_SIZE: () => 27,
	R_HEIGHT: () => 7,
	R_INPUT_H: () => 36,
	R_INPUT_W: () => 35,
	R_INPUT_X: () => 33,
	R_INPUT_Y: () => 34,
	R_PARENT: () => 3,
	R_PID: () => 118,
	R_PLACE: () => 28,
	R_REL_X: () => 4,
	R_REL_Y: () => 5,
	R_RESTACK: () => 31,
	R_ROLE: () => 2,
	R_SCALE120: () => 18,
	R_SERIAL: () => 11,
	R_STACK_BELOW: () => 30,
	R_STACK_ID: () => 29,
	R_STRIDE: () => 9,
	R_SURFACE: () => 1,
	R_TITLE: () => 38,
	R_TITLE_WORDS: () => 64,
	R_VIEW: () => 19,
	R_WIDTH: () => 6,
	R_XID: () => 17,
	SLOTS: () => 64,
	WlProxy: () => Je,
	ackBlock: () => Re,
	clipboardSerial: () => he,
	dragState: () => Ve,
	getClipboard: () => me,
	makeWlChannel: () => xe,
	mergeDamage: () => Ye,
	mirrorApply: () => et,
	mirrorCall: () => Ze,
	mirrorChannel: () => Xe,
	mirrorState: () => Qe,
	mirrorTake: () => $e,
	notifyQueue: () => Q,
	outputSize: () => Te,
	readScene: () => ke,
	recordAddr: () => s,
	releaseToken: () => Me,
	scale120: () => we,
	sceneMark: () => Ie,
	sceneMarks: () => Ne,
	sceneStill: () => Le,
	sendEvent: () => We,
	setClipboard: () => ge,
	setDragData: () => Be,
	setKernelMemory: () => ze,
	setOutputSize: () => Se,
	startWakeRelay: () => Ke,
	takesPointer: () => je,
	waitDrag: () => Ue,
	waitPublish: () => Ce,
	wakeProcess: () => Ge
}), n = 32, r = 64, i = 160, a = 8, o = 64, s = (e, t) => (e[t + 8] >>> 0) + (e[t + 37] >>> 0) * 4294967296, c = 1024, l = 1, u = 2, d = 3, f = 4, p = 1, m = 1 << 31, h = 0, g = 1, _ = 2, v = 3, y = 4, b = 5, x = 6, S = 7, C = 8, w = 9, T = 10, E = 15, ee = 16, D = 0, O = 1, k = 2, te = 3, ne = 4, A = 5, re = 6, ie = 7, j = 8, M = 0, N = 1, P = 2, F = 3, I = 4, L = 5, ae = 6, R = 7, z = 8, oe = 10248, B = 0, se = 1, ce = 2, le = 514, ue = 65536, V = 1 << 20, H = 622925, de = 344392, fe = 360777;
function U(e) {
	for (; Atomics.compareExchange(e, 360777, 0, 1) !== 0;) typeof Atomics.wait == "function" && !globalThis.document && Atomics.wait(e, 360777, 1, 1);
}
function W(e) {
	Atomics.store(e, 360777, 0), Atomics.notify(e, 360777);
}
function pe(e, t, n) {
	let r = Math.min(t.length, V);
	U(e), new Uint8Array(e.buffer, 1443124, r).set(t.subarray(0, r)), Atomics.store(e, 360780, r), Atomics.store(e, 360779, n);
	let i = Atomics.add(e, 360778, 1) + 1 >>> 0;
	return W(e), i;
}
function me(e) {
	let t = new Int32Array(e.arena);
	U(t);
	let n = Atomics.load(t, 360778) >>> 0, r = Atomics.load(t, 360779) ? "guest" : "page", i = Math.min(Atomics.load(t, 360780) >>> 0, V), a = new Uint8Array(i);
	return a.set(new Uint8Array(t.buffer, 1443124, i)), W(t), {
		serial: n,
		from: r,
		text: new TextDecoder().decode(a)
	};
}
function he(e) {
	return Atomics.load(new Int32Array(e.arena), 360778) >>> 0;
}
function ge(e, t) {
	e.mirror?.("setClipboard", [t]);
	let r = new Int32Array(e.arena), i = pe(r, new TextEncoder().encode(String(t)), 0);
	for (let t = 0; t < n; t++) Atomics.load(r, G(t) + M) && Z(e, r, t);
	return i;
}
var G = (e) => j + e * oe, _e = (e) => 327944 + e * le, ve = 0, K = 1, q = 4, J = 5, Y = 2048, ye = 64 << 20, be = 1 << 20, X = (e) => typeof SharedArrayBuffer == "function" && e instanceof SharedArrayBuffer;
function xe() {
	return typeof SharedArrayBuffer == "function" ? {
		arena: new SharedArrayBuffer(H * 4),
		pixels: !0
	} : { arena: /* @__PURE__ */ new ArrayBuffer(H * 4) };
}
function Se(e, t, r, i) {
	e.mirror?.("setOutputSize", [
		t,
		r,
		i
	]);
	let a = new Int32Array(e.arena), o = [Atomics.load(a, D), Atomics.load(a, O)];
	if (Atomics.store(a, D, t | 0), Atomics.store(a, O, r | 0), i && Atomics.store(a, te, we(i)), !(!o[0] || o[0] === (t | 0) && o[1] === (r | 0))) for (let t = 0; t < n; t++) Atomics.load(a, G(t) + M) && Z(e, a, t);
}
async function Ce(e, t) {
	if (typeof Atomics.waitAsync != "function" || !X(e.arena)) return null;
	let n = new Int32Array(e.arena), r = t ?? Atomics.load(n, k), i = Atomics.waitAsync(n, k, r);
	return i.async && await i.value, Atomics.load(n, k);
}
var we = (e) => Math.min(960, Math.max(120, Math.round((Number(e) || 1) * 120)));
function Te(e) {
	let t = new Int32Array(e.arena), n = Atomics.load(t, te) || 120;
	return {
		w: Atomics.load(t, D) || 640,
		h: Atomics.load(t, O) || 480,
		scale: Math.ceil(n / 120),
		scale120: n
	};
}
var Ee = new TextDecoder(), De = /* @__PURE__ */ new Uint8Array(256);
function Oe(e, t, n) {
	let r = De, i = n * 4;
	for (let a = 0; a < n; a++) {
		let n = e[t + a];
		if (n === 0) {
			i = a * 4;
			break;
		}
		r[a * 4] = n & 255, r[a * 4 + 1] = n >>> 8 & 255, r[a * 4 + 2] = n >>> 16 & 255, r[a * 4 + 3] = n >>> 24 & 255;
	}
	let a = r.subarray(0, i).indexOf(0);
	return a >= 0 && (i = a), i ? Ee.decode(r.subarray(0, i)) : "";
}
function ke(e, { onlyChanged: t = !1 } = {}) {
	let r = new Int32Array(e.arena), i = !!e.pixels, a = [], o = [], c = Date.now();
	for (let e = 0; e < n; e++) {
		let n = G(e), l = Atomics.load(r, n + M);
		if (!l) continue;
		let u = Atomics.load(r, n + F), d = Atomics.load(r, n + I), f = Atomics.load(r, n + N);
		if (o.push({
			block: e,
			token: l,
			gen: u,
			ack: d,
			beat: f,
			stale: c - f > 5e3
		}), t && u === d) continue;
		let p = Math.min(Atomics.load(r, n + P), 64);
		for (let t = 0; t < p; t++) {
			let o = n + z + t * 160;
			a.push({
				token: l,
				block: e,
				client: r[o + 0],
				surface: r[o + 1],
				role: r[o + 2],
				parent: r[o + 3],
				relX: r[o + 4],
				relY: r[o + 5],
				width: r[o + 6],
				height: r[o + 7],
				addr: i ? r[o + 8] >>> 0 : s(r, o),
				pix: i ? r[o + 37] >>> 0 : 0,
				stride: r[o + 9],
				format: r[o + 10],
				serial: r[o + 11] >>> 0,
				damage: {
					x: r[o + 12],
					y: r[o + 13],
					w: r[o + 14],
					h: r[o + 15]
				},
				flags: r[o + 16],
				xid: r[o + 17] >>> 0,
				scale120: r[o + 18],
				view: r[o + 19] ? {
					w: r[o + 19] & 65535,
					h: r[o + 19] >>> 16
				} : null,
				external: !!(r[o + 16] & 2),
				glRect: r[o + 16] & 2 && r[o + 27] ? {
					x: r[o + 26] << 16 >> 16,
					y: r[o + 26] >> 16,
					w: r[o + 27] & 65535,
					h: r[o + 27] >>> 16
				} : null,
				title: Oe(r, o + 38, 64),
				appId: Oe(r, o + 102, 16),
				pid: r[o + 118] >>> 0,
				placed: !!(r[o + 28] & 1),
				unmanaged: !!(r[o + 28] & 2),
				grab: !!(r[o + 28] & 4),
				layer: r[o + 28] >> 8 & 255,
				stackId: r[o + 29] >>> 0,
				below: r[o + 30] >>> 0,
				restack: r[o + 31] >>> 0,
				activate: r[o + 32] >>> 0,
				input: r[o + 16] & 128 ? {
					x: r[o + 33],
					y: r[o + 34],
					w: r[o + 35],
					h: r[o + 36]
				} : null,
				glass: Ae(r, o)
			});
		}
	}
	return {
		surfaces: a,
		blocks: o
	};
}
function Ae(e, t) {
	let n = Math.min(e[t + 119], 4);
	if (n <= 0) return null;
	let r = [];
	for (let i = 0; i < n; i++) {
		let n = t + 122 + 4 * i;
		r.push({
			x: e[n],
			y: e[n + 1],
			w: e[n + 2],
			h: e[n + 3]
		});
	}
	let i = [];
	for (let n = 0; n < 3; n++) {
		let r = t + 138 + 1 + 5 * n;
		i.push({
			x: e[r],
			y: e[r + 1],
			w: e[r + 2],
			h: e[r + 3],
			state: e[r + 4]
		});
	}
	return {
		rects: r,
		frame: e[t + 138] >>> 0,
		close: i[0],
		max: i[1],
		min: i[2],
		argb: e[t + 120] >>> 0,
		balance: e[t + 121] & 255,
		blurBalance: e[t + 121] >> 8 & 255,
		afterglow: e[t + 154] >>> 0,
		afterglowBalance: e[t + 121] >> 16 & 255,
		client: {
			x: e[t + 155],
			y: e[t + 155 + 1],
			w: e[t + 155 + 2],
			h: e[t + 155 + 3]
		},
		icon: e[t + 159] >>> 0
	};
}
function je(e) {
	let t = e.input;
	return !t || t.w > 0 && t.h > 0;
}
function Me(e, t) {
	e.mirror?.("releaseToken", [t]);
	let r = new Int32Array(e.arena), i = 0;
	for (let e = 0; e < n; e++) {
		let n = G(e);
		!t || Atomics.load(r, n + M) !== t || (Atomics.store(r, n + P, 0), Atomics.compareExchange(r, n + M, t, 0) === t && i++);
	}
	return i;
}
function Ne() {
	return /* @__PURE__ */ new Int32Array(64);
}
var Pe = /* @__PURE__ */ new WeakMap();
function Fe(e) {
	let t = Pe.get(e.arena);
	return t || Pe.set(e.arena, t = new Int32Array(e.arena)), t;
}
function Ie(e, t) {
	e.fill(0);
	for (let n of t) e[2 * n.block] = n.token, e[2 * n.block + 1] = n.gen;
}
function Le(e, t) {
	let r = Fe(e);
	for (let e = 0; e < n; e++) {
		let n = G(e), i = Atomics.load(r, n + M);
		if (i !== t[2 * e]) return !1;
		if (!i) continue;
		let a = Atomics.load(r, n + F);
		if (a !== t[2 * e + 1] || a !== Atomics.load(r, n + I)) return !1;
	}
	return !0;
}
function Re(e, t, n) {
	e.mirror?.("ackBlock", [t, n]);
	let r = new Int32Array(e.arena);
	Atomics.store(r, G(t) + I, n);
}
function ze(e, t) {
	t && !e.kernelMemory && (e.kernelMemory = t);
}
function Be(e, t) {
	e.mirror?.("setDragData", [t]);
	let n = new TextEncoder().encode(t);
	if (n.length > ue) return !1;
	let r = new Int32Array(e.arena);
	return new Uint8Array(e.arena, 1377572, ue).set(n), Atomics.store(r, de, n.length), !0;
}
function Ve(e, t) {
	let n = Atomics.load(new Int32Array(e.arena), G(t) + R) >>> 0;
	return {
		serial: n >>> 4,
		flags: n & 15
	};
}
var He = globalThis.performance;
async function Ue(e, t, n, r, i) {
	let a = new Int32Array(e.arena), o = G(t) + R, s = He.now() + i;
	for (;;) {
		let t = Atomics.load(a, o);
		if (t >>> 4 == n >>> 0 && r(t & 15)) return t & 15;
		let i = s - He.now();
		if (i <= 0) return null;
		if (typeof Atomics.waitAsync == "function" && X(e.arena)) {
			let e = Atomics.waitAsync(a, o, t, Math.min(i, 100));
			e.async && await e.value;
		} else await new Promise((e) => setTimeout(e, Math.min(i, 20)));
	}
}
function We(e, t, n, r = 0, i = 0, a = 0, s = 0, c = 0, l = 0) {
	e.mirror?.("sendEvent", [
		t,
		n,
		r,
		i,
		a,
		s,
		c,
		l
	]);
	let u = new Int32Array(e.arena), d = _e(t), f = Atomics.load(u, d + B), p = d + ce + f % o * 8;
	u[p] = n | 0, u[p + 1] = r | 0, u[p + 2] = i | 0, u[p + 3] = a | 0, u[p + 4] = s | 0, u[p + 5] = c | 0, u[p + 6] = l | 0, u[p + 7] = 0, Atomics.store(u, d + B, f + 1), globalThis.__gexEvLog?.push([
		n,
		r,
		i,
		performance.now()
	]), console.timeStamp(`gex:ev ${n} b${t}`), Z(e, u, t);
}
function Ge(e, t) {
	Z(e, new Int32Array(e.arena), t);
}
function Z(e, t, n) {
	let r = Atomics.load(t, G(n) + L), i = Atomics.load(t, G(n) + ae), a = e.kernelMemory;
	r && i && a ? Q(new Int32Array(a.buffer), r >>> 0, i >>> 0) : r && i && X(e.arena) && (Atomics.or(t, re, 1 << n), Atomics.add(t, A, 1), Atomics.notify(t, A));
}
function Ke(e, t) {
	if (!t || e.relay || typeof Atomics.waitAsync != "function" || !X(e.arena)) return;
	e.relay = t;
	let n = new Int32Array(e.arena);
	(async () => {
		for (;;) {
			let e = Atomics.load(n, A), r = Atomics.exchange(n, re, 0) >>> 0;
			if (r) {
				let e = new Int32Array(t.buffer);
				for (; r;) {
					let t = 31 - Math.clz32(r & -r);
					r &= r - 1;
					let i = Atomics.load(n, G(t) + L), a = Atomics.load(n, G(t) + ae);
					i && a && Q(e, i >>> 0, a >>> 0);
				}
			}
			let i = Atomics.waitAsync(n, A, e);
			i.async && await i.value;
		}
	})();
}
var qe = 64;
function Q(e, t, n) {
	for (let r = 0; r < qe; r++) {
		let i = Atomics.load(e, (t >>> 2) + r) >>> 0;
		for (; i;) {
			let t = 31 - Math.clz32(i & -i);
			i &= i - 1;
			let a = (n >>> 2) + r * 32 + t;
			Atomics.add(e, a, 1), X(e.buffer) && Atomics.notify(e, a);
		}
	}
}
var Je = class {
	#e;
	#t = -1;
	#n = 0;
	#r = 0;
	#i;
	#a = /* @__PURE__ */ new Int32Array(384);
	#o = 0;
	#s = /* @__PURE__ */ new Int32Array(64);
	#c = /* @__PURE__ */ new Uint32Array(64);
	#l = /* @__PURE__ */ new Int32Array(256);
	#u = null;
	constructor(e, t, n) {
		this.#e = new Int32Array(e.arena), this.#d = !!e.pixels, this.#C = n, this.#T = t;
	}
	#d;
	#f = null;
	#p = 0;
	#m = !1;
	onPixels = null;
	#h(e) {
		let t = Math.ceil(e / be) * be;
		if (t > ye) return !1;
		let n = this.#p;
		this.#f = new SharedArrayBuffer(t);
		let r = Atomics.add(this.#e, ie, 1) + 1 >>> 0;
		return r ||= Atomics.add(this.#e, ie, 1) + 1 >>> 0, this.#p = r, this.onPixels?.({
			token: this.#i,
			id: this.#p,
			buffer: this.#f,
			replaces: n
		}), !0;
	}
	firstForKernel() {
		return Atomics.compareExchange(this.#e, ne, 0, 1) === 0;
	}
	#g(e, t, n = e) {
		if (!this.#d) return;
		let r = this.#e, i = (e) => r[e + 6] * r[e + 7] * 4 + (r[e + 159] ? c : 0);
		{
			let e = this.#f && this.#b(), n = 0, a = 0;
			for (let o = 0; o < t; o++) {
				let t = this.#s[o], s = i(t) + 255 & -256;
				if (a += s, !e) continue;
				let c = -1;
				for (let n = 0; n < 64 && c < 0; n++) {
					let i = q + n * J;
					e[i + 2] && e[i] === r[t + 0] && e[i + 1] === r[t + 1] && (c = i);
				}
				(c < 0 || e[c + 3] < s) && (n += s);
			}
			let o = e ? Math.max(e[K], Y) : Y;
			if (!e || o + n > this.#f.byteLength && Y + a > this.#f.byteLength) {
				let e = Y + a, n = Math.max(e + (e >> 2), this.#f ? this.#f.byteLength * 2 : 0);
				if (!this.#h(Math.min(n, ye)) && !this.#f) {
					for (let e = 0; e < t; e++) {
						let t = this.#s[e];
						r[t + 8] = 0, r[t + 37] = 0, r[t + 159] = 0;
					}
					return;
				}
			}
		}
		let a = this.#f, o = this.#b(), l = (e, t) => {
			for (let n = 0; n < 64; n++) {
				let r = q + n * J;
				if (o[r + 2] && o[r] === e && o[r + 1] === t) return r;
			}
			return -1;
		};
		for (; Atomics.compareExchange(o, ve, 0, 1) !== 0;);
		try {
			o[K] < Y && (o[K] = Y);
			let u = 0;
			for (let e = 0; e < t; e++) {
				let t = this.#s[e], n = l(r[t + 0], r[t + 1]), a = i(t);
				(n < 0 || o[n + 3] < a) && (u += a + 255 & -256);
			}
			if (o[K] + u > a.byteLength) {
				for (let e = 0; e < 320; e++) o[q + e] = 0;
				o[K] = Y;
			}
			let d = this.#S(e);
			for (let u = 0; u < t; u++) {
				let t = this.#s[u], f = this.#c[u] === this.#p, p = this.#l[u * 4], m = this.#l[u * 4 + 1], h = this.#l[u * 4 + 2], g = this.#l[u * 4 + 3], _ = r[t + 6], v = r[t + 7], y = i(t), b = s(r, t), x = r[t + 9], S = l(r[t + 0], r[t + 1]), C = !f;
				if (S < 0 || o[S + 3] < y) {
					if (S < 0) {
						for (let e = 0; e < 64 && S < 0; e++) o[q + e * J + 2] || (S = q + e * J);
						S < 0 && (S = q);
					}
					let e = o[K];
					if (e + y > a.byteLength) {
						this.#m || console.warn(`[wl] a ${_}x${v} surface does not fit its block's ${a.byteLength >> 20} MiB of pixels`), this.#m = !0, r[t + 8] = 0, r[t + 37] = 0, r[t + 159] = 0;
						continue;
					}
					o[S] = r[t + 0], o[S + 1] = r[t + 1], o[S + 2] = e, o[S + 3] = y, o[K] = e + (y + 255 & -256), C = !0;
				}
				let w = o[S + 2], T = r[t + 11];
				if (C || o[S + 4] !== T) {
					let t = 0, n = 0, r = _, i = v;
					!C && h > 0 && g > 0 && (t = Math.max(0, Math.min(p, _)), n = Math.max(0, Math.min(m, v)), r = Math.max(0, Math.min(h, _ - t)), i = Math.max(0, Math.min(g, v - n)));
					let a = this.#v;
					if (b + (n + i - 1) * x + (t + r) * 4 <= d.length || i === 0) {
						if (r === _ && x === _ * 4) {
							let e = b + n * x;
							a.set(d.subarray(e, e + i * x), w + n * _ * 4);
						} else {
							let o = !((b | x) & 3), s = o ? this.#O(e) : null, c = this.#y;
							for (let e = 0; e < i; e++) {
								let i = b + (n + e) * x + t * 4, l = w + (n + e) * _ * 4 + t * 4;
								if (r >= 64 || !o) a.set(d.subarray(i, i + r * 4), l);
								else for (let e = 0, t = i >> 2, n = l >> 2; e < r; e++) c[n + e] = s[t + e];
							}
						}
					}
					o[S + 4] = T;
				}
				let E = r[t + 159] >>> 0;
				if (E) {
					let i = n === e ? d : this.#S(n), a = w + _ * v * 4;
					E + 1024 <= i.length ? (this.#v.set(i.subarray(E, E + c), a), r[t + 159] = a) : r[t + 159] = 0;
				}
				r[t + 8] = w, r[t + 37] = this.#p, r[t + 9] = _ * 4;
			}
		} finally {
			Atomics.store(o, ve, 0);
		}
	}
	#_ = null;
	#v = null;
	#y = null;
	#b() {
		return this.#_?.buffer !== this.#f && (this.#_ = new Int32Array(this.#f, 0, 512), this.#v = new Uint8Array(this.#f), this.#y = new Int32Array(this.#f)), this.#_;
	}
	#x = null;
	#S(e) {
		let t = this.#x;
		return t && t.buffer === e.buffer ? t : this.#x = new Uint8Array(e.buffer);
	}
	#C;
	onToken = null;
	wakeAddr = null;
	#w() {
		if (this.#t >= 0) return !0;
		let e = this.#C?.() | 0;
		return e ? (this.#i = e, this.#E(), this.#t >= 0 && this.onToken?.(e), this.#t >= 0) : !1;
	}
	#T;
	#E() {
		let e = Date.now();
		for (let e = 0; e < n; e++) {
			let t = G(e);
			if (Atomics.load(this.#e, t + M) === this.#i) {
				this.#t = e, this.#n = t, this.#r = _e(e), this.#D();
				return;
			}
		}
		for (let t = 0; t < 2; t++) for (let r = 0; r < n; r++) {
			let n = G(r), i = Atomics.load(this.#e, n + M), a = t === 1 && i && e - Atomics.load(this.#e, n + N) > 5e3;
			if (!(i && !a) && Atomics.compareExchange(this.#e, n + M, i, this.#i) === i) {
				this.#t = r, this.#n = n, this.#r = _e(r), Atomics.store(this.#e, n + P, 0), Atomics.store(this.#e, n + F, 0), Atomics.store(this.#e, n + I, 0), Atomics.store(this.#e, n + R, 0), Atomics.store(this.#e, n + N, e), this.#f && new Int32Array(this.#f, 0, 512).fill(0), this.#D();
				return;
			}
		}
	}
	#D() {
		let e = this.wakeAddr?.();
		e?.addr && e?.slots && (Atomics.store(this.#e, this.#n + ae, e.slots | 0), Atomics.store(this.#e, this.#n + L, e.addr | 0));
	}
	get token() {
		return this.#i;
	}
	get block() {
		return this.#t;
	}
	get ok() {
		return this.#t >= 0;
	}
	get generation() {
		return Atomics.load(this.#e, this.#n + F);
	}
	get drawnGeneration() {
		return Atomics.load(this.#e, this.#n + I);
	}
	publish(e, t, n, r = e) {
		if (this.#t >= 0 && Atomics.load(this.#e, this.#n + M) !== this.#i && (this.#t = -1, this.#o = 0), !this.#w()) return;
		let i = this.#e, a = Math.min(n, 64), o = this.#O(e), c = Atomics.load(i, this.#n + F);
		Atomics.load(i, this.#n + I) === c && (this.#o = 0);
		let l = this.#a, u = 0;
		for (let e = 0; e < a; e++) {
			let n = (t >>> 2) + e * 160, r = this.#n + z + e * 160, a = o[n + 0], c = o[n + 1], d = i[r + 0] === a && i[r + 1] === c && this.#d ? i[r + 37] >>> 0 : 0;
			for (let e = 0; e < 160; e++) i[r + e] = o[n + e];
			let f = o[n + 12], p = o[n + 13], m = o[n + 14], h = o[n + 15];
			this.#d && s(i, r) && o[n + 6] > 0 && o[n + 7] > 0 && (this.#s[u] = r, this.#c[u] = d, this.#l[u * 4] = f, this.#l[u * 4 + 1] = p, this.#l[u * 4 + 2] = m, this.#l[u * 4 + 3] = h, u++);
			let g = 0;
			for (; g < this.#o && (l[g * 6] !== a || l[g * 6 + 1] !== c);) g++;
			if (g < this.#o) {
				let e = g * 6;
				if (l[e + 4] <= 0 || l[e + 5] <= 0 || m <= 0 || h <= 0) f = 0, p = 0, m = 0, h = 0;
				else {
					let t = Math.max(l[e + 2] + l[e + 4], f + m), n = Math.max(l[e + 3] + l[e + 5], p + h);
					f = Math.min(l[e + 2], f), p = Math.min(l[e + 3], p), m = t - f, h = n - p;
				}
			} else g < 64 ? this.#o++ : (g = -1, f = 0, p = 0, m = 0, h = 0);
			if (g >= 0) {
				let e = g * 6;
				l[e] = a, l[e + 1] = c, l[e + 2] = f, l[e + 3] = p, l[e + 4] = m, l[e + 5] = h;
			}
			i[r + 12] = f, i[r + 13] = p, i[r + 14] = m, i[r + 15] = h;
		}
		u && this.#g(r, u, e), Atomics.store(this.#e, this.#n + P, a), Atomics.store(this.#e, this.#n + N, Date.now()), Atomics.add(this.#e, this.#n + F, 1), Atomics.add(this.#e, k, 1), Atomics.notify(this.#e, k), this.#T?.();
	}
	pollInput(e, t, n) {
		if (!this.#w()) return 0;
		let r = this.#e, i = this.#r, a = Atomics.load(r, i + B), s = Atomics.load(r, i + se);
		if (a - s > o && (s = a - o), s === a) return 0;
		let c = this.#O(e), l = t >>> 2, u = 0;
		for (; s < a && u < n;) {
			let e = i + ce + s % o * 8;
			for (let t = 0; t < 8; t++) c[l + u * 8 + t] = r[e + t];
			s++, u++;
		}
		return Atomics.store(r, i + se, s), u;
	}
	#O(e) {
		let t = this.#u;
		return t && t.buffer === e.buffer ? t : this.#u = new Int32Array(e.buffer);
	}
	#k = 0;
	clipSerial() {
		return this.#k = Atomics.load(this.#e, 360778) >>> 0;
	}
	clipGet(e, t, n) {
		let r = this.#e;
		U(r);
		let i = Math.min(Atomics.load(r, 360780) >>> 0, V), a = Math.min(i, n);
		return new Uint8Array(e.buffer, t, a).set(new Uint8Array(r.buffer, 1443124, a)), W(r), i;
	}
	clipSet(e, t, n, r = 1) {
		return this.#k = pe(this.#e, new Uint8Array(e.buffer, t, n), r === 2 ? 2 : 1);
	}
	clipFrom() {
		return Atomics.load(this.#e, 360779) >>> 0;
	}
	dragData(e, t, n) {
		let r = this.#e, i = Math.min(Atomics.load(r, de) >>> 0, ue);
		return new Uint8Array(e.buffer, t, Math.min(i, n)).set(new Uint8Array(r.buffer, 1377572, Math.min(i, n))), i;
	}
	dragStatus(e, t) {
		if (this.#t < 0) return;
		let n = this.#n + R;
		Atomics.store(this.#e, n, e << 4 | t & 15 | 0), Atomics.notify(this.#e, n);
	}
	inputPending() {
		if (this.#A !== this.#j() || this.#k !== Atomics.load(this.#e, 360778) >>> 0) return !0;
		if (this.#t < 0) return !1;
		let e = this.#e;
		return Atomics.load(e, this.#r + B) !== Atomics.load(e, this.#r + se);
	}
	outputSize() {
		return this.#A = this.#j(), this.#A;
	}
	#A = 0;
	#j() {
		let e = this.#e;
		return ((Atomics.load(e, D) & 65535) << 16 | Atomics.load(e, O) & 65535) >>> 0;
	}
	release() {
		this.#t < 0 || (Atomics.store(this.#e, this.#n + P, 0), Atomics.store(this.#e, this.#n + M, 0), this.#t = -1);
	}
};
function Ye(e, t) {
	if (e.w <= 0 || e.h <= 0 || t.w <= 0 || t.h <= 0) return {
		x: 0,
		y: 0,
		w: 0,
		h: 0
	};
	let n = Math.min(e.x, t.x), r = Math.min(e.y, t.y), i = Math.max(e.x + e.w, t.x + t.w), a = Math.max(e.y + e.h, t.y + t.h);
	return {
		x: n,
		y: r,
		w: i - n,
		h: a - r
	};
}
var $ = 64;
function Xe(e) {
	return {
		arena: /* @__PURE__ */ new ArrayBuffer(H * 4),
		pixels: !0,
		mirror: e,
		buffers: /* @__PURE__ */ new Map()
	};
}
function Ze(e, t, n) {
	let r = {
		setClipboard: ge,
		setOutputSize: Se,
		releaseToken: Me,
		ackBlock: Re,
		setDragData: Be,
		sendEvent: We
	}[t];
	r && r(e, ...n);
}
function Qe() {
	return {
		gens: /* @__PURE__ */ new Int32Array(96),
		surfaces: /* @__PURE__ */ new Map(),
		nextId: 1,
		clip: -1,
		sent: 0
	};
}
function $e(e, t, r, i = !1) {
	let a = new Int32Array(e.arena), o = i, l = /* @__PURE__ */ new Int32Array(264);
	l.set(a.subarray(0, j));
	let u = [], d = [], f = [], p = /* @__PURE__ */ new Set();
	for (let e = 0; e < n; e++) {
		let n = G(e);
		l.set(a.subarray(n, n + z), j + e * z);
		let i = a[n + M], m = a[n + F], h = i ? Math.min(a[n + P], 64) : 0, g = e * 3;
		if (t.gens[g] === i && t.gens[g + 1] === m && t.gens[g + 2] === h) {
			if (i) for (let [n] of t.surfaces) n.startsWith(`${e}:${i}:`) && p.add(n);
			continue;
		}
		if (t.gens[g] = i, t.gens[g + 1] = m, t.gens[g + 2] = h, o = !0, !i) continue;
		let _ = a.slice(n + z, n + z + h * 160), v = r(i), y = !1;
		for (let n = 0; n < h; n++) {
			let r = n * 160, a = `${e}:${i}:${_[r + 0]}:${_[r + 1]}`;
			p.add(a);
			let o = _[r + 9], l = _[r + 7], u = Math.max(0, o * l), m = _[r + 159] >>> 0;
			_[r + 159] = 0;
			let h = u + (m ? c : 0), g = t.surfaces.get(a);
			(!g || g.size !== h) && (g = {
				id: t.nextId++,
				size: h,
				serial: -1,
				icon: null
			}, t.surfaces.set(a, g));
			let b = s(_, r);
			if (!b || !u) {
				_[r + 8] = 0, _[r + 37] = 0;
				continue;
			}
			if (_[r + 8] = $, _[r + 37] = g.id, !v || b + u > v.length) {
				y = !0;
				continue;
			}
			if (m && m + 1024 <= v.length) {
				_[r + 159] = $ + u;
				let e = v.subarray(m, m + c);
				if (!g.icon || g.icon.some((t, n) => t !== e[n])) {
					g.icon = e.slice();
					let t = e.slice();
					d.push([
						g.id,
						i,
						$ + h,
						$ + u,
						t
					]), f.push(t.buffer);
				}
			}
			let x = _[r + 11] >>> 0;
			if (x === g.serial) continue;
			let S = g.serial === -1 || x !== g.serial + 1 || _[r + 14] <= 0 || _[r + 15] <= 0;
			g.serial = x;
			let C = S ? 0 : Math.max(0, Math.min(l, _[r + 13])), w = S ? l : Math.max(C, Math.min(l, _[r + 13] + _[r + 15]));
			if (w <= C) continue;
			let T = v.slice(b + C * o, b + w * o);
			d.push([
				g.id,
				i,
				$ + h,
				$ + C * o,
				T
			]), f.push(T.buffer);
		}
		y && (t.gens[g + 1] = m - 1), u.push([e, _]), f.push(_.buffer);
	}
	let m = [];
	for (let [e, n] of t.surfaces) p.has(e) || (t.surfaces.delete(e), m.push(n.id));
	m.length && (o = !0);
	let h = null, g = a[360778];
	g !== t.clip && (t.clip = g, h = a.slice(fe, 360781 + Math.ceil(Math.min(a[360780] >>> 0, V) / 4)), f.push(h.buffer), o = !0);
	let _ = Date.now();
	return !o && _ - t.sent < 1e3 ? null : (t.sent = _, f.push(l.buffer), {
		update: {
			heads: l,
			blocks: u,
			pixels: d,
			gone: m,
			clip: h
		},
		transfer: f
	});
}
function et(e, { heads: t, blocks: r, pixels: i, gone: a, clip: o }, s) {
	let c = new Int32Array(e.arena);
	c.set(t.subarray(0, j), 0);
	for (let e = 0; e < n; e++) c.set(t.subarray(j + e * z, j + (e + 1) * z), G(e));
	for (let [e, t] of r) c.set(t, G(e) + z);
	for (let t of a) {
		let n = e.buffers.get(t);
		e.buffers.delete(t), n && s(n.token, 0, null, t);
	}
	for (let [t, n, r, a, o] of i) {
		let i = e.buffers.get(t);
		i || (i = {
			token: n,
			view: new Uint8Array(r)
		}, e.buffers.set(t, i), s(n, t, i.view.buffer, 0)), i.view.set(o.subarray(0, Math.max(0, r - a)), a);
	}
	o && c.set(o, fe);
}
//#endregion
export { Le as A, Je as C, Me as D, ke as E, je as F, t as I, ze as M, Se as N, Ie as O, Ke as P, r as S, Te as T, i as _, S as a, d as b, x as c, T as d, b as f, m as g, p as h, C as i, We as j, Ne as k, y as l, ee as m, _ as n, w as o, E as p, g as r, v as s, a as t, h as u, f as v, Re as w, l as x, u as y };
