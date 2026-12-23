import { n as e, r as t, t as n } from "./page-env-D1b6oneQ.js";
import { n as r } from "./mesa-source-BplcIrPt.js";
import { P as i } from "./wl-bridge-BE1dTdml.js";
import { i as a, n as o, r as s } from "./input-map-BK4KGvcn.js";
//#region ../src/host/compositor.js
var c = class c {
	#e;
	#t;
	#n;
	#r = [];
	#i = /* @__PURE__ */ new Map();
	#a = 1;
	#o;
	#s = 0;
	#c = 0;
	static async create(e, t, n = e, { makeWorker: r = null, scale: i = 1, background: a = null } = {}) {
		let o = new c();
		return await o.#l(e, t, n, r, {
			scale: i,
			background: a
		}), o;
	}
	async hostGl(i, a = {}) {
		let { source: o, ...s } = a, c = typeof o == "function" ? await r(o) : null;
		return a = c ? {
			...s,
			sources: c
		} : s, new Promise((r, o) => {
			let s = ({ data: e }) => {
				(e.kind === "gl-ready" || e.kind === "gl-failed") && (this.#e.removeEventListener("message", s), e.kind === "gl-ready" ? r(e.describe) : o(Error(e.error)));
			};
			this.#e.addEventListener("message", s);
			let c = t(), l = c?.get("mesaenv"), u = c?.get("glcapture"), d = c?.get("wgslcache"), f = c?.get("wgpustats") === "1", p = c?.get("gltrace") === "1";
			this.#e.postMessage({
				kind: "gl",
				channel: i,
				url: e("/gex/gex-wgpu-replay.js"),
				files: n("/gex/"),
				...a,
				...l ? { mesaEnv: l } : {},
				...u ? { glCapture: u } : {},
				...d ? { wgslCache: d } : {},
				...f ? { wgpuStats: f } : {},
				...p ? { glTrace: p } : {}
			});
		});
	}
	async #l(e, n, r, i, { scale: a = 1, background: o = null } = {}) {
		this.#t = n;
		let s = r === e, c;
		try {
			c = e.transferControlToOffscreen();
		} catch {
			e = l(e), s && (r = e), c = e.transferControlToOffscreen();
		}
		this.#n = e, this.#s = e.width, this.#c = e.height, this.#o = typeof SharedArrayBuffer == "function" ? new SharedArrayBuffer(16) : /* @__PURE__ */ new ArrayBuffer(16);
		let u = i ? i() : new Worker(new URL(
			/* @vite-ignore */
			"" + new URL("assets/compositor-worker-DWfIzSJB.js", import.meta.url).href,
			"" + import.meta.url
		), {
			type: "module",
			name: "compositor"
		});
		this.#e = u;
		let d = new Promise((e, t) => {
			let n = ({ data: r }) => {
				r.kind === "ready" ? (u.removeEventListener("message", n), e()) : r.kind === "error" && (u.removeEventListener("message", n), t(Error(r.error)));
			};
			u.addEventListener("message", n);
		});
		u.addEventListener("message", ({ data: e }) => {
			if (e.kind === "direct") this.#g(e.w ? {
				w: e.w,
				h: e.h
			} : null);
			else if (e.kind === "lock-wanted") {
				if (e.late && navigator.userActivation && !navigator.userActivation.isActive) return;
				this.pointerLock && document.pointerLockElement !== this.#n && this.#n.requestPointerLock?.()?.catch?.(() => {});
			} else if (e.kind === "lock-release") this.#h && document.exitPointerLock?.();
			else if (e.kind === "cursor") this.#n.style.cursor = e.css, this.#f = e.css;
			else if (e.kind === "describe" || e.kind === "wgsl-cache" || e.kind === "readout" || e.kind === "window-at") this.#i.get(e.id)?.(e.kind === "wgsl-cache" ? {
				blob: e.blob,
				stats: e.stats
			} : e.state), this.#i.delete(e.id);
			else if (e.kind === "gl-capture") {
				let t = globalThis.__gexGlCaptureSink;
				t ? t(e.bytes) : fetch("/__gex_capture", {
					method: "POST",
					body: e.bytes
				}).catch(() => {});
			} else e.kind === "error" && console.error("[compositor]", e.error);
		});
		let f = t(), p = f?.get("present") ?? null, m = f?.get("direct") === "1";
		this.#p = f?.get("pointerlock") === "1";
		let h = f?.has("gllimits") ? Number(f.get("gllimits")) || 0 : null, g = /^[0-9a-fA-F]{6}$/.test(f?.get("desktopbg") ?? "") ? f.get("desktopbg") : null, _ = o ? o.desktop ?? null : g ? [
			0,
			2,
			4
		].map((e) => parseInt(g.slice(e, e + 2), 16) / 255) : null;
		u.postMessage({
			kind: "init",
			canvas: c,
			width: e.width,
			height: e.height,
			scale: a,
			channel: n,
			stats: this.#o,
			present: p,
			direct: m,
			glLimits: h,
			desktop: _
		}, [c]), (o ? o.wallpaper : globalThis.GEX_WALLPAPER)?.then((e) => {
			e && u.postMessage({
				kind: "wallpaper",
				bitmap: e.bitmap,
				anchor: e.anchor
			}, [e.bitmap]);
		}), await d, this.#v(r);
	}
	#u = null;
	#d = null;
	#f = "none";
	#p = !1;
	#m = null;
	pointerLock = !1;
	onpointerlock = null;
	#h = !1;
	#g(e) {
		let t = this.#n;
		e && !this.#u ? (this.#d = t.getAttribute("style"), Object.assign(t.style, {
			width: "100vw",
			height: "100vh",
			objectFit: "contain",
			background: "#000",
			position: "fixed",
			left: "0",
			top: "0",
			cursor: this.#f
		})) : !e && this.#u && (this.#d === null ? t.removeAttribute("style") : t.setAttribute("style", this.#d), document.pointerLockElement === t && document.exitPointerLock?.()), this.#u = e;
	}
	#_(e) {
		if (this.#u) {
			let t = this.#u;
			if (this.#m && document.pointerLockElement === this.#n) return this.#m.x = Math.max(0, Math.min(t.w - 1, this.#m.x + (e.movementX || 0))), this.#m.y = Math.max(0, Math.min(t.h - 1, this.#m.y + (e.movementY || 0))), {
				x: Math.round(this.#m.x),
				y: Math.round(this.#m.y)
			};
			let n = this.#n.getBoundingClientRect(), r = Math.min(n.width / t.w, n.height / t.h) || 1, i = n.left + (n.width - t.w * r) / 2, a = n.top + (n.height - t.h * r) / 2, o = {
				x: Math.round((e.clientX - i) / r),
				y: Math.round((e.clientY - a) / r)
			};
			return this.#m = o, o;
		}
		let t = this.#n.getBoundingClientRect(), n = this.#s / Math.max(1, t.width), r = this.#c / Math.max(1, t.height);
		return {
			x: Math.round((e.clientX - t.left) * n),
			y: Math.round((e.clientY - t.top) * r)
		};
	}
	#v(e) {
		let t = (e) => this.#e.postMessage(e), n = () => performance.now() | 0, r = /* @__PURE__ */ new Set(), i = () => {
			let e = this.pointerLock && document.pointerLockElement === this.#n;
			e !== this.#h && (this.#h = e, t({
				kind: "pointer-lock",
				on: e,
				time: n()
			}), this.onpointerlock?.(e));
		};
		document.addEventListener("pointerlockchange", i), this.#r.push(() => document.removeEventListener("pointerlockchange", i));
		let c = (e) => {
			if (this.#h) {
				let r = this.#n.getBoundingClientRect(), i = this.#s / Math.max(1, r.width), a = Math.round(e.movementX * i * 256), o = Math.round(e.movementY * i * 256);
				(a || o) && t({
					kind: "pointer-relative",
					dx: a,
					dy: o,
					time: n()
				});
				return;
			}
			let { x: r, y: i } = this.#_(e);
			t({
				kind: "pointer-move",
				x: r,
				y: i,
				time: n()
			});
		}, l = (i) => {
			e.focus?.({ preventScroll: !0 }), this.#u && this.#p && document.pointerLockElement !== e && e.requestPointerLock?.();
			let a = o[i.button];
			if (a !== void 0) {
				if (i.button >= 3 && r.add(i.button), !this.#h) {
					let { x: e, y: r } = this.#_(i);
					t({
						kind: "pointer-move",
						x: e,
						y: r,
						time: n()
					});
				}
				t({
					kind: "pointer-button",
					button: a,
					pressed: !0,
					time: n()
				}), i.preventDefault();
			}
		}, u = (e) => {
			let i = o[e.button];
			i !== void 0 && (r.delete(e.button) && e.preventDefault(), t({
				kind: "pointer-button",
				button: i,
				pressed: !1,
				time: n()
			}));
		}, d = (r) => {
			let i = 256 * (r.deltaMode === 1 ? 100 / 3 : r.deltaMode === 2 ? e.clientHeight || 600 : 1), a = Math.round(r.deltaY * i), o = Math.round(r.deltaX * i);
			a && t({
				kind: "pointer-axis",
				axis: 0,
				value: a,
				time: n()
			}), o && t({
				kind: "pointer-axis",
				axis: 1,
				value: o,
				time: n()
			}), r.preventDefault();
		}, f = (r) => (i) => {
			if (r && this.#u && i.altKey && i.code === "Enter") {
				document.fullscreenElement ? document.exitFullscreen?.() : e.requestFullscreen?.(), i.preventDefault();
				return;
			}
			let o = s[i.code];
			o !== void 0 && (t({
				kind: "key",
				code: o,
				pressed: r,
				mods: a(i),
				time: n()
			}), i.preventDefault());
		}, p = (e) => e.preventDefault(), m = f(!0), h = f(!1);
		e.hasAttribute?.("tabindex") || e.setAttribute?.("tabindex", "0"), e.addEventListener("mousemove", c), e.addEventListener("mousedown", l), window.addEventListener("mouseup", u), e.addEventListener("wheel", d, { passive: !1 }), e.addEventListener("contextmenu", p), e.addEventListener("keydown", m), e.addEventListener("keyup", h), this.#r.push(() => {
			e.removeEventListener("mousemove", c), e.removeEventListener("mousedown", l), window.removeEventListener("mouseup", u), e.removeEventListener("wheel", d), e.removeEventListener("contextmenu", p), e.removeEventListener("keydown", m), e.removeEventListener("keyup", h);
		});
	}
	addMemory(e, t, n) {
		n && this.#t?.pixels && (i(this.#t, n), n = void 0), (t || n) && this.#e.postMessage({
			kind: "memory",
			token: e,
			memory: t,
			kernel: n
		});
	}
	addXGl(e, t) {
		this.#e.postMessage({
			kind: "x-gl",
			ctl: e,
			pix: t
		});
	}
	addPixels(e, t, n, r) {
		this.#e.postMessage({
			kind: "pixels",
			token: e,
			id: t,
			buffer: n,
			replaces: r
		});
	}
	dropMemory(e) {
		this.#e.postMessage({
			kind: "drop-memory",
			token: e
		});
	}
	resize(e, t) {
		this.#s = Math.max(1, e | 0), this.#c = Math.max(1, t | 0), this.#e.postMessage({
			kind: "resize",
			width: e,
			height: t
		});
	}
	setScale(e) {
		this.#e.postMessage({
			kind: "scale",
			scale: e
		});
	}
	counters() {
		let e = new Int32Array(this.#o);
		return {
			frames: Atomics.load(e, 0),
			windows: Atomics.load(e, 1)
		};
	}
	wgslCache() {
		let e = this.#a++;
		return new Promise((t) => {
			this.#i.set(e, t), this.#e.postMessage({
				kind: "wgsl-cache",
				id: e
			});
		});
	}
	readout() {
		let e = this.#a++;
		return new Promise((t) => {
			this.#i.set(e, t), this.#e.postMessage({
				kind: "readout",
				id: e
			}), setTimeout(() => {
				this.#i.delete(e) && t(null);
			}, 5e3);
		});
	}
	async readoutBase64() {
		let e = await this.readout();
		if (!e) return null;
		let t = "", n = e.px;
		for (let e = 0; e < n.length; e += 32768) t += String.fromCharCode.apply(null, n.subarray(e, e + 32768));
		return {
			w: e.w,
			h: e.h,
			b64: btoa(t)
		};
	}
	windowAt(e, t) {
		let n = this.#n.getBoundingClientRect(), r = Math.round((e - n.left) * (this.#s / Math.max(1, n.width))), i = Math.round((t - n.top) * (this.#c / Math.max(1, n.height))), a = this.#a++;
		return new Promise((e) => {
			this.#i.set(a, e), this.#e.postMessage({
				kind: "window-at",
				id: a,
				x: r,
				y: i
			}), setTimeout(() => {
				this.#i.delete(a) && e(null);
			}, 2e3);
		});
	}
	describe({ pixels: e = !0 } = {}) {
		let t = this.#a++;
		return new Promise((n) => {
			this.#i.set(t, n), this.#e.postMessage({
				kind: "describe",
				id: t,
				pixels: e
			}), setTimeout(() => {
				this.#i.delete(t) && n(null);
			}, 2e3);
		});
	}
	stop() {
		for (let e of this.#r) e();
		this.#r = [];
		try {
			this.#e.postMessage({ kind: "stop" }), this.#e.terminate();
		} catch {}
		globalThis.__gexCompositor === this && delete globalThis.__gexCompositor;
	}
};
function l(e) {
	let t = document.createElement("canvas");
	return t.width = e.width, t.height = e.height, t.id = e.id, t.className = e.className, e.hasAttribute("style") && t.setAttribute("style", e.getAttribute("style")), e.hasAttribute("tabindex") && t.setAttribute("tabindex", e.getAttribute("tabindex")), e.parentNode && e.replaceWith(t), t;
}
//#endregion
export { c as Compositor };
