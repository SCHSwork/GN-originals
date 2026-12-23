//#region ../src/host/zfetch.js
var e = null;
async function t() {
	return e ||= (async () => {
		let { ZSTDDecoder: e } = await import("./zstddec-stream-DsugBgTx.js"), t = new e();
		return await t.init(), t;
	})(), e;
}
function n(e) {
	return e.length > 4 && e[0] === 40 && e[1] === 181 && e[2] === 47 && e[3] === 253;
}
function r() {
	return t();
}
async function i(e) {
	return (await t()).decode(e);
}
//#endregion
export { n as isZstd, i as unzstd, r as zstdDecoder };
