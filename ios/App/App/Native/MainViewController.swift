import UIKit
import WebKit
import Capacitor

/*
 * Der Bildschirm der App: dieselbe Web-App wie in Safari, dazu die nativen
 * Teile aus diesem Ordner. Gegenstueck auf der Web-Seite: src/lib/native-bridge.ts.
 */
class MainViewController: CAPBridgeViewController {

    /// Eigene Web-Ansicht: laesst Finger an die native Karte darunter durch.
    override func webView(with frame: CGRect, configuration: WKWebViewConfiguration) -> WKWebView {
        return PassthroughWebView(frame: frame, configuration: configuration)
    }

    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(AppMapPlugin())
        bridge?.registerPluginInstance(AppLocationPlugin())
        bridge?.registerPluginInstance(AppPowerPlugin())
        bridge?.registerPluginInstance(AppOutboxPlugin())
    }
}

/**
 * Die Web-Ansicht. Die native Apple-Karte liegt als Buehne (MapStage) unter
 * ihrem Inhalt; wo die Seite ueber der Karte nichts zeigt, gehen Finger an
 * die Karte statt an die Seite.
 */
final class PassthroughWebView: WKWebView {
    weak var mapStage: MapStage?

    override func hitTest(_ point: CGPoint, with event: UIEvent?) -> UIView? {
        if let stage = mapStage, !stage.isHidden,
           let target = stage.touchTarget(at: convert(point, to: stage), with: event) {
            return target
        }
        return super.hitTest(point, with: event)
    }
}
