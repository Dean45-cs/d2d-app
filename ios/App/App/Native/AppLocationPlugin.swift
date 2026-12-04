import Foundation
import CoreLocation
import Capacitor

/*
 * Standort direkt ueber iOS. Gegenstueck: src/lib/geolocation.ts.
 *
 * Sparsam ueber einen langen Tag: iOS meldet erst nach ein paar Metern
 * Bewegung (distanceFilter) und weiss, dass hier jemand zu Fuss geht
 * (activityType). Genaues GPS laeuft nur, solange die Seite verfolgt - die
 * Seite haelt es an, sobald niemand die App bedient oder sie im Hintergrund ist.
 */
@objc(AppLocationPlugin)
public class AppLocationPlugin: CAPPlugin, CAPBridgedPlugin, CLLocationManagerDelegate {
    public let identifier = "AppLocationPlugin"
    public let jsName = "AppLocation"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "current", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "watch", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clearWatch", returnType: CAPPluginReturnPromise)
    ]

    private struct Watch {
        var high: Bool
        var distance: Double
    }

    private struct Waiting {
        let call: CAPPluginCall
        let high: Bool
        let deadline: DispatchWorkItem
    }

    private var manager: CLLocationManager?
    private var watches: [String: Watch] = [:]
    private var waiting: [String: Waiting] = [:]
    private var running = false

    private func locationManager() -> CLLocationManager {
        if let manager = manager { return manager }
        let manager = CLLocationManager()
        manager.delegate = self
        manager.activityType = .fitness
        manager.pausesLocationUpdatesAutomatically = false
        self.manager = manager
        return manager
    }

    /* ---------- Aufrufe der Seite ---------- */

    @objc func current(_ call: CAPPluginCall) {
        let maximumAge = call.getDouble("maximumAge") ?? 0
        let timeout = call.getDouble("timeout") ?? 20_000
        let high = call.getBool("high") ?? false
        DispatchQueue.main.async {
            let manager = self.locationManager()
            if let denied = self.deniedError() {
                call.reject(denied.message, "\(denied.code)")
                return
            }
            if let last = manager.location, -last.timestamp.timeIntervalSinceNow * 1000 <= maximumAge {
                call.resolve(self.payload(last, watch: nil))
                return
            }
            let token = UUID().uuidString
            let deadline = DispatchWorkItem { [weak self] in
                guard let self = self, self.waiting.removeValue(forKey: token) != nil else { return }
                call.reject("Zeitueberschreitung beim Orten", "3")
                self.refresh()
            }
            self.waiting[token] = Waiting(call: call, high: high, deadline: deadline)
            DispatchQueue.main.asyncAfter(deadline: .now() + max(timeout, 500) / 1000, execute: deadline)
            self.refresh()
        }
    }

    @objc func watch(_ call: CAPPluginCall) {
        guard let key = call.getString("watch") else {
            call.reject("Ohne Kennung")
            return
        }
        let watch = Watch(high: call.getBool("high") ?? false, distance: call.getDouble("distance") ?? 3)
        DispatchQueue.main.async {
            self.watches[key] = watch
            self.refresh()
            if let denied = self.deniedError() {
                self.notifyListeners("error", data: ["watch": key, "code": denied.code, "message": denied.message])
            } else if let last = self.manager?.location, -last.timestamp.timeIntervalSinceNow < 15 {
                // Ein frischer Stand sofort - der naechste kommt erst nach ein paar Metern.
                self.notifyListeners("position", data: self.payload(last, watch: key))
            }
            call.resolve()
        }
    }

    @objc func clearWatch(_ call: CAPPluginCall) {
        let key = call.getString("watch") ?? ""
        DispatchQueue.main.async {
            self.watches.removeValue(forKey: key)
            self.refresh()
            call.resolve()
        }
    }

    /* ---------- Ortung an, aus, wie genau ---------- */

    private func deniedError() -> (code: Int, message: String)? {
        switch locationManager().authorizationStatus {
        case .denied, .restricted:
            return (1, "Standort nicht freigegeben")
        default:
            return nil
        }
    }

    private func refresh() {
        let manager = locationManager()
        let needed = !watches.isEmpty || !waiting.isEmpty
        guard needed else {
            if running {
                manager.stopUpdatingLocation()
                running = false
            }
            return
        }
        if manager.authorizationStatus == .notDetermined {
            manager.requestWhenInUseAuthorization()
            return
        }
        guard deniedError() == nil else { return }
        let high = watches.values.contains { $0.high } || waiting.values.contains { $0.high }
        manager.desiredAccuracy = high ? kCLLocationAccuracyBest : kCLLocationAccuracyNearestTenMeters
        // Wartet jemand auf einen einzelnen Stand, jede Meldung durchlassen.
        manager.distanceFilter = waiting.isEmpty ? (watches.values.map(\.distance).min() ?? kCLDistanceFilterNone) : kCLDistanceFilterNone
        if !running {
            manager.startUpdatingLocation()
            running = true
        }
    }

    private func payload(_ location: CLLocation, watch: String?) -> [String: Any] {
        var data: [String: Any] = [
            "latitude": location.coordinate.latitude,
            "longitude": location.coordinate.longitude,
            "accuracy": location.horizontalAccuracy,
            "timestamp": location.timestamp.timeIntervalSince1970 * 1000
        ]
        if location.verticalAccuracy >= 0 {
            data["altitude"] = location.altitude
            data["altitudeAccuracy"] = location.verticalAccuracy
        }
        if location.course >= 0 { data["heading"] = location.course }
        if location.speed >= 0 { data["speed"] = location.speed }
        if let watch = watch { data["watch"] = watch }
        return data
    }

    /* ---------- CLLocationManagerDelegate ---------- */

    public func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        if let denied = deniedError() {
            for (token, entry) in waiting {
                entry.deadline.cancel()
                entry.call.reject(denied.message, "\(denied.code)")
                waiting.removeValue(forKey: token)
            }
            for key in watches.keys {
                notifyListeners("error", data: ["watch": key, "code": denied.code, "message": denied.message])
            }
        }
        refresh()
    }

    public func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let location = locations.last, location.horizontalAccuracy >= 0 else { return }
        for (token, entry) in waiting {
            entry.deadline.cancel()
            entry.call.resolve(payload(location, watch: nil))
            waiting.removeValue(forKey: token)
        }
        for key in watches.keys {
            notifyListeners("position", data: payload(location, watch: key))
        }
        refresh()
    }

    public func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        let code = (error as? CLError)?.code
        if code == .locationUnknown { return } // iOS versucht es weiter
        let denied = code == .denied
        for key in watches.keys {
            notifyListeners("error", data: ["watch": key, "code": denied ? 1 : 2, "message": error.localizedDescription])
        }
        if denied {
            for (token, entry) in waiting {
                entry.deadline.cancel()
                entry.call.reject("Standort nicht freigegeben", "1")
                waiting.removeValue(forKey: token)
            }
        }
    }
}
