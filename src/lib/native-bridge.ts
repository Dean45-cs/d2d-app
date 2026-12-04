/*
 * Zugang zu den nativen Teilen der iPad-/iPhone-App (ios/App/App/Native/).
 *
 * Die App laedt dieselbe Web-App wie Safari; nur in der App haengt Capacitor
 * eine Bruecke an die Seite. Jedes native Stueck heisst hier ein "Plugin" und
 * ist nur vorhanden, wenn die installierte App es mitbringt - eine aeltere
 * Installation kennt neuere Plugins nicht. Darum fragt jede Stelle erst
 * nativePlugin(), und ohne Plugin laeuft alles wie im Browser weiter.
 */

import { Capacitor, registerPlugin, type PluginListenerHandle } from "@capacitor/core";
import { isNativeApp } from "./native-app";

export type { PluginListenerHandle };

const plugins = new Map<string, unknown>();

/** Das Plugin `name`, wenn die App es mitbringt - sonst null (Browser, alte App). */
export function nativePlugin<T>(name: string): T | null {
  if (typeof window === "undefined" || !isNativeApp()) return null;
  if (!Capacitor.isNativePlatform() || !Capacitor.isPluginAvailable(name)) return null;
  if (!plugins.has(name)) plugins.set(name, registerPlugin<T>(name));
  return plugins.get(name) as T;
}
