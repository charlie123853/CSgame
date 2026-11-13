// Checks of the iPhone and iPad app in ios-app/ that don't need a Mac: its settings agree with each
// other, its artwork is what the App Store accepts, and its offline screen is there.
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const APP = path.join(__dirname, "..", "ios-app");
const read = file => fs.readFileSync(path.join(APP, file), "utf8");
const config = JSON.parse(read("capacitor.config.json"));
const plist = read("ios/App/App/Info.plist");
const png = file => {
  const b = fs.readFileSync(path.join(APP, file));
  assert.equal(b.readUInt32BE(0), 0x89504e47, `${file} is a PNG`);
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20), alpha: b[25] === 6 || b[25] === 4 };
};
const plistArray = key => {
  const m = plist.match(new RegExp(`<key>${key}</key>\\s*<array>([\\s\\S]*?)</array>`));
  return m ? [...m[1].matchAll(/<string>([^<]*)<\/string>/g)].map(x => x[1]) : null;
};

test("the app opens csgame.co.uk over HTTPS, with an offline screen that exists", () => {
  assert.equal(config.appId, "uk.co.csgame.app");
  assert.equal(config.appName, "CSGame");
  assert.equal(config.server.url, "https://csgame.co.uk");
  assert.ok(fs.existsSync(path.join(APP, config.webDir, config.server.errorPath)), "the offline screen is in www/");
  const offline = read(path.join(config.webDir, config.server.errorPath));
  assert.match(offline, /href="https:\/\/csgame\.co\.uk\/"/);
  assert.doesNotMatch(offline, /<script src=|<link rel="stylesheet"/, "it needs nothing from the network");
  assert.equal(config.ios.appendUserAgent, "CSGameApp");
});

test("the app-bound domains cover the site and the offline screen, so the service worker runs", () => {
  assert.equal(config.ios.limitsNavigationsToAppBoundDomains, true);
  const domains = plistArray("WKAppBoundDomains");
  assert.ok(domains, "Info.plist lists WKAppBoundDomains");
  assert.ok(domains.includes(new URL(config.server.url).hostname), "the site");
  assert.ok(domains.includes(config.server.hostname || "localhost"), "the app's own pages (the offline screen)");
  assert.match(plist, /<key>ITSAppUsesNonExemptEncryption<\/key>\s*<false\/>/);
  assert.match(plist, /<key>CFBundleDisplayName<\/key>\s*<string>CSGame<\/string>/);
});

test("the icon is 1024 x 1024 with no transparency, and the launch screen has light and dark", () => {
  const icons = JSON.parse(read("ios/App/App/Assets.xcassets/AppIcon.appiconset/Contents.json")).images;
  for (const img of icons) {
    const { width, height, alpha } = png(`ios/App/App/Assets.xcassets/AppIcon.appiconset/${img.filename}`);
    assert.equal(`${width}x${height}`, "1024x1024");
    assert.equal(alpha, false, "the App Store rejects icons with an alpha channel");
  }
  const splash = JSON.parse(read("ios/App/App/Assets.xcassets/Splash.imageset/Contents.json")).images;
  assert.ok(splash.some(i => !i.appearances), "a light launch screen");
  assert.ok(splash.some(i => i.appearances?.some(a => a.value === "dark")), "a dark launch screen");
  for (const img of splash) assert.equal(png(`ios/App/App/Assets.xcassets/Splash.imageset/${img.filename}`).width, 2732);
});

test("the Capacitor packages are pinned, and match the Swift packages and the lockfile", () => {
  const pkg = JSON.parse(read("package.json"));
  const lock = JSON.parse(read("package-lock.json"));
  const all = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const [name, version] of Object.entries(all)) {
    assert.match(version, /^\d+\.\d+\.\d+$/, `${name} is pinned`);
    assert.equal(lock.packages[`node_modules/${name}`]?.version, version, `${name} in the lockfile`);
  }
  const swift = read("ios/App/CapApp-SPM/Package.swift");
  assert.match(swift, new RegExp(`capacitor-swift-pm\\.git", exact: "${all["@capacitor/ios"].replace(/\./g, "\\.")}"`));
  for (const name of ["app", "haptics", "splash-screen", "status-bar"]) {
    assert.ok(all[`@capacitor/${name}`], `@capacitor/${name} is a dependency`);
    assert.match(swift, new RegExp(`path: "\\.\\./\\.\\./\\.\\./node_modules/@capacitor/${name}"`));
  }
});

test("the web app's haptics use the plugins the iPhone app includes", () => {
  const pwa = fs.readFileSync(path.join(__dirname, "..", "public", "js", "pwa.js"), "utf8");
  const pkg = JSON.parse(read("package.json"));
  for (const [plugin, name] of [["Haptics", "haptics"], ["StatusBar", "status-bar"], ["SplashScreen", "splash-screen"]]) {
    assert.match(pwa, new RegExp(`\\b${plugin}\\b`));
    assert.ok(pkg.dependencies[`@capacitor/${name}`], `${plugin} is built into the app`);
  }
});
