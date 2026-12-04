import UIKit
import Capacitor

/*
 * Zustand des Geraets fuer den Energiesparmodus der Seite
 * (src/lib/native-power.ts): Stromsparmodus von iOS, Akku, Waerme.
 */
@objc(AppPowerPlugin)
public class AppPowerPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "AppPowerPlugin"
    public let jsName = "AppPower"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "state", returnType: CAPPluginReturnPromise)
    ]

    private var observers: [NSObjectProtocol] = []

    override public func load() {
        DispatchQueue.main.async {
            UIDevice.current.isBatteryMonitoringEnabled = true
        }
        let center = NotificationCenter.default
        let names: [Notification.Name] = [
            .NSProcessInfoPowerStateDidChange,
            ProcessInfo.thermalStateDidChangeNotification,
            UIDevice.batteryLevelDidChangeNotification,
            UIDevice.batteryStateDidChangeNotification
        ]
        for name in names {
            observers.append(center.addObserver(forName: name, object: nil, queue: .main) { [weak self] _ in
                guard let self = self else { return }
                self.notifyListeners("change", data: self.current())
            })
        }
    }

    deinit {
        observers.forEach(NotificationCenter.default.removeObserver)
    }

    @objc func state(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            call.resolve(self.current())
        }
    }

    private func current() -> [String: Any] {
        let device = UIDevice.current
        let thermal: String
        switch ProcessInfo.processInfo.thermalState {
        case .fair: thermal = "fair"
        case .serious: thermal = "serious"
        case .critical: thermal = "critical"
        default: thermal = "nominal"
        }
        return [
            "lowPower": ProcessInfo.processInfo.isLowPowerModeEnabled,
            "battery": Double(device.batteryLevel),
            "charging": device.batteryState == .charging || device.batteryState == .full,
            "thermal": thermal
        ]
    }
}
