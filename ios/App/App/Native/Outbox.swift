import UIKit
import WebKit
import BackgroundTasks
import Capacitor

/*
 * Nachsenden im Hintergrund. Gegenstueck: src/lib/native-outbox.ts und
 * flush() in src/lib/offline-queue.ts - die Regeln hier muessen dazu passen:
 *   2xx      -> angekommen
 *   401/429  -> aufhoeren (Anmeldung / Wartezeit), nichts verlieren
 *   403      -> liegen lassen mit Grund, mit dem naechsten weitermachen
 *   andere 4xx -> dauerhaft ungueltig, verwerfen (die Seite meldet es)
 *   5xx, kein Netz -> aufhoeren, spaeter wieder
 * Entscheidungen zu einem Auftrag warten, bis seine Eroeffnung (OPEN) angekommen ist.
 * Alle Endpunkte vertragen doppelte Zustellung - auch wenn Seite und App beide senden.
 */
final class Outbox {
    static let shared = Outbox()
    static let taskIdentifier = "de.carlssonsales.vertrieb.outbox"

    struct Entry: Codable {
        let localId: String
        let url: String
        let body: String
        let draftKey: String?
        let open: Bool?
    }

    struct Outcome: Codable {
        var sent: [String] = []
        var dropped: [String] = []
        var held: [String: String] = [:]

        var isEmpty: Bool { sent.isEmpty && dropped.isEmpty && held.isEmpty }
    }

    private let defaults = UserDefaults.standard
    private let entriesKey = "outbox.entries"
    private let outcomeKey = "outbox.outcome"
    private var sending = false
    private var observers: [NSObjectProtocol] = []

    private(set) var entries: [Entry] {
        get { load(entriesKey) ?? [] }
        set { save(newValue, entriesKey) }
    }

    private var outcome: Outcome {
        get { load(outcomeKey) ?? Outcome() }
        set { save(newValue, outcomeKey) }
    }

    private func load<T: Decodable>(_ key: String) -> T? {
        guard let data = defaults.data(forKey: key) else { return nil }
        return try? JSONDecoder().decode(T.self, from: data)
    }

    private func save<T: Encodable>(_ value: T, _ key: String) {
        defaults.set(try? JSONEncoder().encode(value), forKey: key)
    }

    /* ---------- Start (AppDelegate) ---------- */

    /// Muss vor dem Ende von didFinishLaunching laufen - so verlangt es BGTaskScheduler.
    func start() {
        BGTaskScheduler.shared.register(forTaskWithIdentifier: Outbox.taskIdentifier, using: .main) { task in
            self.runScheduled(task)
        }
        observers.append(NotificationCenter.default.addObserver(
            forName: UIApplication.didEnterBackgroundNotification, object: nil, queue: .main
        ) { _ in
            self.sendWhileInBackground()
        })
    }

    /* ---------- Seite <-> App ---------- */

    /// Neuer Stand der Warteschlange von der Seite. Schon Erledigtes faellt weg.
    func mirror(_ next: [Entry]) {
        let done = Set(outcome.sent + outcome.dropped)
        entries = next.filter { !done.contains($0.localId) }
    }

    /// Was seit dem letzten Abholen erledigt wurde - danach vergessen.
    func take() -> Outcome {
        let result = outcome
        outcome = Outcome()
        return result
    }

    /* ---------- Senden ---------- */

    /// Beim Wechsel in den Hintergrund: iOS gibt der App noch etwa eine halbe Minute.
    private func sendWhileInBackground() {
        guard !entries.isEmpty else { return }
        var task: UIBackgroundTaskIdentifier = .invalid
        task = UIApplication.shared.beginBackgroundTask(withName: "Nachsenden") {
            UIApplication.shared.endBackgroundTask(task)
            task = .invalid
        }
        send { _ in
            self.scheduleIfNeeded()
            if task != .invalid {
                UIApplication.shared.endBackgroundTask(task)
                task = .invalid
            }
        }
    }

    /// Bleibt etwas liegen: iOS weckt die App, sobald wieder Netz da ist.
    private func scheduleIfNeeded() {
        guard !entries.isEmpty else { return }
        let request = BGProcessingTaskRequest(identifier: Outbox.taskIdentifier)
        request.requiresNetworkConnectivity = true
        request.requiresExternalPower = false
        request.earliestBeginDate = Date(timeIntervalSinceNow: 60)
        try? BGTaskScheduler.shared.submit(request)
    }

    private func runScheduled(_ task: BGTask) {
        task.expirationHandler = { self.cancelled = true }
        send { _ in
            self.scheduleIfNeeded()
            task.setTaskCompleted(success: true)
        }
    }

    private var cancelled = false

    /// Der Reihe nach senden. Meldet, ob alles raus ist.
    func send(completion: @escaping (Bool) -> Void) {
        guard !sending else { return completion(false) }
        sending = true
        cancelled = false
        cookies { cookies in
            let session = URLSession(configuration: .ephemeral)
            var waitingDrafts = Set<String>()
            var queue = self.entries

            func finish() {
                session.finishTasksAndInvalidate()
                self.sending = false
                completion(self.entries.isEmpty)
            }

            func next() {
                guard !self.cancelled, !queue.isEmpty else { return finish() }
                let entry = queue.removeFirst()
                if let key = entry.draftKey, entry.open != true, waitingDrafts.contains(key) {
                    self.hold(entry, "Wartet, bis der Auftrag selbst gespeichert ist")
                    return next()
                }
                guard let url = URL(string: entry.url) else { return next() }
                var request = URLRequest(url: url, timeoutInterval: 20)
                request.httpMethod = "POST"
                request.setValue("application/json", forHTTPHeaderField: "content-type")
                request.httpBody = entry.body.data(using: .utf8)
                let matching = cookies.filter { self.cookie($0, matches: url) }
                for (field, value) in HTTPCookie.requestHeaderFields(with: matching) {
                    request.setValue(value, forHTTPHeaderField: field)
                }
                session.dataTask(with: request) { data, response, error in
                    DispatchQueue.main.async {
                        guard error == nil, let status = (response as? HTTPURLResponse)?.statusCode else {
                            return finish() // kein Netz: spaeter
                        }
                        switch status {
                        case 200..<300:
                            self.done(entry, dropped: false)
                            next()
                        case 401, 429:
                            finish()
                        case 403:
                            if let key = entry.draftKey { waitingDrafts.insert(key) }
                            let reason = (data.flatMap { try? JSONSerialization.jsonObject(with: $0) } as? [String: Any])?["error"] as? String
                            self.hold(entry, reason?.isEmpty == false ? reason! : "Keine Berechtigung")
                            next()
                        case 400..<500:
                            self.done(entry, dropped: true)
                            next()
                        default:
                            finish() // Serverproblem: Reihenfolge bleibt
                        }
                    }
                }.resume()
            }
            next()
        }
    }

    private func done(_ entry: Entry, dropped: Bool) {
        var result = outcome
        if dropped { result.dropped.append(entry.localId) } else { result.sent.append(entry.localId) }
        result.held.removeValue(forKey: entry.localId)
        outcome = result
        entries = entries.filter { $0.localId != entry.localId }
    }

    private func hold(_ entry: Entry, _ reason: String) {
        var result = outcome
        result.held[entry.localId] = reason
        outcome = result
    }

    /// Die Anmeldung der Seite (Cookies der Web-Ansicht), auch die nur fuer den Server lesbaren.
    private func cookies(_ completion: @escaping ([HTTPCookie]) -> Void) {
        DispatchQueue.main.async {
            WKWebsiteDataStore.default().httpCookieStore.getAllCookies { completion($0) }
        }
    }

    private func cookie(_ cookie: HTTPCookie, matches url: URL) -> Bool {
        guard let host = url.host?.lowercased() else { return false }
        let domain = cookie.domain.lowercased()
        let hostMatches = domain.hasPrefix(".")
            ? host == String(domain.dropFirst()) || host.hasSuffix(domain)
            : host == domain
        if let expires = cookie.expiresDate, expires < Date() { return false }
        return hostMatches && url.path.hasPrefix(cookie.path) && (!cookie.isSecure || url.scheme == "https")
    }
}

/** Die Seite spiegelt ihre Warteschlange hierher und holt Ergebnisse ab. */
@objc(AppOutboxPlugin)
public class AppOutboxPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "AppOutboxPlugin"
    public let jsName = "AppOutbox"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "mirror", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "take", returnType: CAPPluginReturnPromise)
    ]

    @objc func mirror(_ call: CAPPluginCall) {
        let raw = call.options["entries"] as? [[String: Any]] ?? []
        let entries: [Outbox.Entry] = raw.compactMap { item in
            guard let localId = item["localId"] as? String, let url = item["url"] as? String,
                  let body = item["body"] as? String else { return nil }
            return Outbox.Entry(localId: localId, url: url, body: body,
                                draftKey: item["draftKey"] as? String, open: item["open"] as? Bool)
        }
        DispatchQueue.main.async {
            Outbox.shared.mirror(entries)
            call.resolve()
        }
    }

    @objc func take(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let outcome = Outbox.shared.take()
            call.resolve([
                "sent": outcome.sent,
                "dropped": outcome.dropped,
                "held": outcome.held
            ])
        }
    }
}
