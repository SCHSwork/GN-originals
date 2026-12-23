import { n as e } from "./rolldown-runtime-B0aSnxlc.js";
//#region ../src/host/tar.js
var t = /* @__PURE__ */ e({
	TarStream: () => u,
	tarEntries: () => a,
	untar: () => l
}), n = 512;
function r(e, t, n) {
	let r = t, i = t + n;
	for (; r < i && e[r] !== 0;) r++;
	return new TextDecoder().decode(e.slice(t, r));
}
function i(e, t, n) {
	let i = r(e, t, n).trim();
	if (!i) return 0;
	if (e[t] & 128) {
		let r = 0n;
		for (let i = t + 1; i < t + n; i++) r = r << 8n | BigInt(e[i]);
		return Number(r);
	}
	return parseInt(i, 8) || 0;
}
function a(e, t) {
	let a = e instanceof Uint8Array ? e : new Uint8Array(e), o = 0, s = null, c = null, l = null;
	for (; o + n <= a.length;) {
		if (a[o] === 0) {
			o += n;
			continue;
		}
		let e = i(a, o + 124, 12), u = String.fromCharCode(a[o + 156] || 48), f = o + n, p = f + Math.ceil(e / n) * n;
		if (u === "x") l = d(a.subarray(f, f + e));
		else if (u === "K") c = r(a, f, e);
		else if (u === "L") s = r(a, f, e);
		else if (u !== "g") {
			let n = r(a, o, 100), i = r(a, o + 345, 155);
			i && (n = `${i}/${n}`), s !== null && (n = s);
			let d = c ?? r(a, o + 157, 100);
			s = c = null;
			let p = l;
			if (l = null, p?.path !== void 0 && (n = p.path), p?.linkpath !== void 0 && (d = p.linkpath), t({
				name: n,
				type: u,
				size: e,
				body: f,
				off: o,
				link: d,
				ext: p
			})) return;
		}
		o = p;
	}
}
function o() {
	return {
		files: Object.create(null),
		dirs: [],
		links: Object.create(null),
		hard: Object.create(null),
		modes: Object.create(null),
		mtimes: Object.create(null),
		xattrs: Object.create(null)
	};
}
function s(e, t) {
	let n = t.replace(/^\.\//, "").replace(/\/+$/, "");
	return n ? `${e}/${n}`.replace(/\/{2,}/g, "/") : null;
}
function c(e, t, { name: n, type: r, link: a, ext: o }, c, l, u) {
	let d = (t) => {
		t && o && o.xattrs && (e.xattrs[t] = o.xattrs);
	};
	if (r === "5") {
		let r = s(t, n);
		r ? e.dirs.push(r) : /^(\.\/?)?$/.test(n) && (e.mtimes[t || "/"] = i(c, l + 136, 12)), r && (e.mtimes[r] = i(c, l + 136, 12)), d(r);
		let a = i(c, l + 100, 8) & 4095;
		r && a && a !== 493 && (e.modes[r] = a);
	} else if (r === "2") {
		let r = s(t, n);
		r && (e.links[r] = a);
	} else if (r === "1") {
		let r = s(t, n);
		r && a && (e.hard[r] = `/${a.replace(/^\.\//, "")}`);
	} else if (r === "0" || r === "\0" || r === "7") {
		let r = s(t, n);
		if (r) {
			e.files[r] = u;
			let t = i(c, l + 100, 8) & 4095;
			t & 73 && (e.modes[r] = t), e.mtimes[r] = i(c, l + 136, 12), d(r);
		}
	}
}
function l(e, t = "") {
	let n = new Uint8Array(e), r = o();
	return a(n, (e) => c(r, t, e, n, e.off, n.subarray(e.body, e.body + e.size))), r;
}
var u = class {
	#e;
	#t = o();
	#n = new Uint8Array(n);
	#r = 0;
	#i = null;
	#a = null;
	#o = 0;
	#s = 0;
	#c = null;
	#l = null;
	#u = null;
	#d = 0;
	#f = 0;
	#p = !1;
	constructor(e = "") {
		this.#e = e;
	}
	skipLinks = !1;
	get pending() {
		return this.#d;
	}
	get files() {
		return this.#f;
	}
	push(e) {
		if (this.#p) throw Error("tar: a piece after the end");
		let t = 0;
		for (; t < e.length;) {
			if (this.#s) {
				let n = Math.min(this.#s, e.length - t);
				this.#s -= n, t += n;
				continue;
			}
			if (this.#a) {
				let n = Math.min(this.#a.length - this.#o, e.length - t);
				this.#a.set(e.subarray(t, t + n), this.#o), this.#o += n, t += n, this.#o === this.#a.length && this.#h();
				continue;
			}
			let r = Math.min(n - this.#r, e.length - t);
			this.#n.set(e.subarray(t, t + r), this.#r), this.#r += r, t += r, this.#r === n && (this.#r = 0, this.#m());
		}
	}
	end() {
		if (this.#a || this.#r) throw Error("tar: the archive ends inside an entry");
		this.#p = !0;
	}
	take() {
		let e = this.#t;
		return this.#t = o(), this.#d = 0, e;
	}
	#m() {
		let e = this.#n;
		if (e[0] === 0) return;
		let t = i(e, 124, 12), r = String.fromCharCode(e[156] || 48), a = Math.ceil(t / n) * n - t;
		if (this.skipLinks && (r === "1" || r === "2" || r === "5")) {
			this.#c = this.#l = this.#u = null, this.#s = t + a;
			return;
		}
		let o = {
			size: t,
			type: r,
			pad: a,
			hdr: e.slice()
		};
		if (r === "x" || r === "K" || r === "L" || r === "g" || r === "0" || r === "\0" || r === "7") {
			this.#i = o, this.#a = new Uint8Array(t), this.#o = 0, t || this.#h();
			return;
		}
		this.#i = o, this.#h(!0), this.#s = t + a;
	}
	#h(e = !1) {
		let t = this.#i, n = e ? null : this.#a;
		this.#i = null, this.#a = null, e || (this.#s = t.pad);
		let { type: i } = t;
		if (i === "x") this.#u = d(n);
		else if (i === "K") this.#l = r(n, 0, n.length);
		else if (i === "L") this.#c = r(n, 0, n.length);
		else if (i !== "g") {
			let e = t.hdr, a = r(e, 0, 100), o = r(e, 345, 155);
			o && (a = `${o}/${a}`), this.#c !== null && (a = this.#c);
			let s = this.#l ?? r(e, 157, 100);
			this.#c = this.#l = null;
			let l = this.#u;
			this.#u = null, l?.path !== void 0 && (a = l.path), l?.linkpath !== void 0 && (s = l.linkpath), c(this.#t, this.#e, {
				name: a,
				type: i,
				link: s,
				ext: l
			}, e, 0, n), n && (this.#d += n.length, this.#f++);
		}
	}
};
function d(e) {
	let t = {}, n = 0;
	for (; n < e.length;) {
		let r = n;
		for (; r < e.length && e[r] !== 32;) r++;
		let i = parseInt(new TextDecoder().decode(e.slice(n, r)), 10);
		if (!(i > 0) || n + i > e.length) break;
		let a = n + i - 1, o = r + 1;
		for (; o < a && e[o] !== 61;) o++;
		let s = new TextDecoder().decode(e.slice(r + 1, o)), c = e.slice(o + 1, a);
		if (s === "path") t.path = new TextDecoder().decode(c);
		else if (s === "linkpath") t.linkpath = new TextDecoder().decode(c);
		else if (s.startsWith("SCHILY.xattr.user.")) (t.xattrs ??= {})[s.slice(13)] = c;
		else if (s.startsWith("LIBARCHIVE.xattr.user.")) {
			let e = atob(new TextDecoder().decode(c));
			(t.xattrs ??= {})[decodeURIComponent(s.slice(17))] = Uint8Array.from(e, (e) => e.charCodeAt(0));
		}
		n += i;
	}
	return t;
}
//#endregion
export { t as n, l as r, u as t };
