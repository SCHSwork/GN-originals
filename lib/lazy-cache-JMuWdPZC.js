import { n as e } from "./rolldown-runtime-B0aSnxlc.js";
//#region ../../hosts/browser/js/lazy-cache.mjs
var t = /* @__PURE__ */ e({
	ASKED: () => 1,
	CHUNK: () => n,
	DONE: () => 3,
	FAILED_HOLD_MS: () => p,
	FREE: () => 0,
	FailedFrames: () => m,
	GIVEN_UP: () => 4,
	HEAD: () => 64,
	OWNER_FAILED: () => -2,
	RETRY_MS: () => f,
	SLOT: () => r,
	SLOTS: () => 32,
	TAKEN: () => 5,
	URL_MAX: () => i,
	WRITING: () => 2,
	cachedRead: () => d,
	lazyCacheOn: () => l,
	lazyOwnerOnly: () => u,
	lazyVersion: () => a,
	makeControl: () => o,
	retrySync: () => g
}), n = 1 << 20, r = 1056, i = 1024;
function a(e, t) {
	return t === void 0 ? `${e}` : `${e}.${t}`;
}
function o() {
	return new SharedArrayBuffer(33856);
}
var s = null, c = !1;
function l() {
	return s !== null;
}
function u() {
	return c;
}
function d(e, t, n, r) {
	return -1;
}
var f = Object.freeze([
	250,
	1e3,
	4e3
]), p = 3e4, m = class {
	#e = /* @__PURE__ */ new Map();
	held(e, t = Date.now()) {
		let n = this.#e.get(e);
		return n === void 0 ? !1 : t < n || (this.#e.delete(e), !1);
	}
	failed(e, t = Date.now()) {
		this.#e.set(e, t + p);
	}
	ok(e) {
		this.#e.delete(e);
	}
}, h = null;
function g(e, t = f) {
	for (let n = 0;; n++) {
		let r = null;
		try {
			r = e();
		} catch {
			r = null;
		}
		if (r) return r;
		if (n >= t.length) return null;
		Atomics.wait(h ??= new Int32Array(new SharedArrayBuffer(4)), 0, 0, t[n]);
	}
}
//#endregion
export { u as a, o as c, l as i, g as l, m as n, a as o, d as r, t as s, n as t };
