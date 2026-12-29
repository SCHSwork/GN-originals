EmulatorJS 4.2.3 (https://github.com/EmulatorJS/EmulatorJS, GPL-3.0, see LICENSE), from npm @emulatorjs/emulatorjs,
with the cores gambatte (GPL-2.0, https://github.com/libretro/gambatte-libretro), mgba (MPL-2.0, https://github.com/libretro/mgba)
and fceumm (GPL-2.0, https://github.com/libretro/libretro-fceumm), unchanged from npm @emulatorjs/core-*.
Changed for GN 2.0 (Dec 29, 2026): it never contacts another site. The update check, the core download from
cdn.emulatorjs.org and the default netplay server are taken out of src/emulator.js; the scripts are joined and minified.
