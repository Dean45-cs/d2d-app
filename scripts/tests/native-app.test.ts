import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { isNativeApp, NATIVE_APP_MARK } from "../../src/lib/native-app";

/*
 * Die native iPad-/iPhone-App (ios/, Capacitor) laedt die Live-Adresse. Die
 * steht an drei Stellen, die zusammenpassen muessen - sonst startet die App
 * ohne Offline-Speicher (Service Worker nur auf WKAppBoundDomains) oder
 * "Erneut versuchen" fuehrt ins Leere.
 */

const root = join(import.meta.dirname, "../..");
const read = (path: string) => readFileSync(join(root, path), "utf8");
const config = JSON.parse(read("capacitor.config.json"));

test("Live-Adresse: Konfiguration, Offline-Seite und App-Bound-Domain stimmen ueberein", () => {
  const server = new URL(config.server.url);
  assert.equal(server.protocol, "https:", "Apple verlangt HTTPS");

  const offline = read(`${config.webDir}/${config.server.errorPath}`);
  const dataServer = offline.match(/data-server="([^"]+)"/)?.[1];
  assert.equal(dataServer, server.origin, "native/www/offline.html: data-server");

  const plist = read("ios/App/App/Info.plist");
  const bound = plist.match(/<key>WKAppBoundDomains<\/key>\s*<array>([\s\S]*?)<\/array>/)?.[1] ?? "";
  const domains = [...bound.matchAll(/<string>([^<]+)<\/string>/g)].map((m) => m[1]);
  assert.ok(domains.includes(server.hostname), `Info.plist: WKAppBoundDomains ohne ${server.hostname}`);
  assert.ok(domains.length <= 10, "iOS beachtet hoechstens 10 App-Bound-Domains");
  assert.equal(config.ios.limitsNavigationsToAppBoundDomains, true, "sonst kein Service Worker in der App");
});

test("Ortung: die App erklaert, wofuer sie den Standort braucht", () => {
  const plist = read("ios/App/App/Info.plist");
  assert.match(plist, /<key>NSLocationWhenInUseUsageDescription<\/key>\s*<string>[^<]{20,}<\/string>/);
});

test("Erkennung der nativen App an der Kennung des Browsers", () => {
  assert.equal(config.appendUserAgent, NATIVE_APP_MARK);
  const ipad =
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) CarlssonSales CarlssonSalesApp";
  assert.equal(isNativeApp(ipad), true);
  const safari =
    "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
  assert.equal(isNativeApp(safari), false);
  assert.equal(isNativeApp(""), false);
});

test("native Teile: jede Swift-Datei wird gebaut, jedes Plugin der Seite gibt es und ist angemeldet", async () => {
  const { readdirSync } = await import("node:fs");
  const project = read("ios/App/App.xcodeproj/project.pbxproj");
  const swiftFiles = readdirSync(join(root, "ios/App/App/Native")).filter((name) => name.endsWith(".swift"));
  for (const name of swiftFiles) {
    assert.match(project, new RegExp(`/\\* ${name} in Sources \\*/,`), `${name} fehlt in project.pbxproj (Sources)`);
  }

  const swift = swiftFiles.map((name) => read(`ios/App/App/Native/${name}`)).join("\n");
  const main = read("ios/App/App/Native/MainViewController.swift");
  const plugins = [...swift.matchAll(/class (\w+): CAPPlugin, CAPBridgedPlugin[\s\S]*?jsName = "(\w+)"/g)];
  const jsNames = new Set(plugins.map((match) => match[2]));
  for (const [, className] of plugins) {
    assert.match(main, new RegExp(`registerPluginInstance\\(${className}\\(\\)\\)`), `${className} nicht angemeldet`);
  }

  const sources = ["src/components/map/native-engine.ts", "src/lib/geolocation.ts", "src/lib/native-power.ts", "src/lib/native-outbox.ts"];
  for (const path of sources) {
    for (const [, name] of read(path).matchAll(/nativePlugin<\w+>\("(\w+)"\)/g)) {
      assert.ok(jsNames.has(name), `${path} fragt nach "${name}" - die App bringt es nicht mit`);
    }
  }

  assert.match(read("ios/App/App/SceneDelegate.swift"), /rootViewController = MainViewController\(\)/);
});

test("Nachsenden im Hintergrund: iOS kennt den Auftrag", () => {
  const plist = read("ios/App/App/Info.plist");
  const outbox = read("ios/App/App/Native/Outbox.swift");
  const id = outbox.match(/taskIdentifier = "([^"]+)"/)?.[1];
  assert.ok(id && plist.includes(`<string>${id}</string>`), "BGTaskSchedulerPermittedIdentifiers");
  assert.match(plist, /<key>UIBackgroundModes<\/key>\s*<array>[\s\S]*?<string>processing<\/string>/);
  assert.match(read("ios/App/App/AppDelegate.swift"), /Outbox\.shared\.start\(\)/);
});
