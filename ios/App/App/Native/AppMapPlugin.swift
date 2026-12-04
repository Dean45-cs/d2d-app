import UIKit
import MapKit
import WebKit
import Capacitor

/*
 * Die echte Apple-Karte (MapKit) unter der Web-Seite.
 * Gegenstueck und Beschreibung der Nachrichten: src/components/map/native-engine.ts.
 *
 * Aufbau (von unten nach oben) innerhalb der Web-Ansicht:
 *   MapStage (Farbe der Seite) -> nachgemalte Hintergruende -> Karte -> Inhalt der Seite
 * Die Seite macht ueber der Karte ihren Hintergrund durchsichtig.
 */
@objc(AppMapPlugin)
public class AppMapPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "AppMapPlugin"
    public let jsName = "AppMap"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "create", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "update", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "apply", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "destroy", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "reset", returnType: CAPPluginReturnPromise)
    ]

    private var stage: MapStage?

    private func ensureStage() -> MapStage? {
        if let stage = stage { return stage }
        guard let webView = bridge?.webView else { return nil }
        let stage = MapStage(webView: webView)
        stage.emit = { [weak self] data in self?.notifyListeners("map", data: data) }
        self.stage = stage
        return stage
    }

    @objc func create(_ call: CAPPluginCall) {
        let options = call.options as? [String: Any] ?? [:]
        DispatchQueue.main.async {
            guard let stage = self.ensureStage(), let id = options["id"] as? String else {
                call.reject("Keine Web-Ansicht")
                return
            }
            let zoom = stage.create(id: id, options: options)
            call.resolve(["zoom": zoom])
        }
    }

    @objc func update(_ call: CAPPluginCall) {
        let options = call.options as? [String: Any] ?? [:]
        DispatchQueue.main.async {
            if let id = options["id"] as? String { self.stage?.maps[id]?.place(options) }
            self.stage?.layoutMaps()
            call.resolve()
        }
    }

    @objc func apply(_ call: CAPPluginCall) {
        let options = call.options as? [String: Any] ?? [:]
        DispatchQueue.main.async {
            if let id = options["id"] as? String, let map = self.stage?.maps[id],
               let ops = options["ops"] as? [[String: Any]] {
                for op in ops { map.run(op) }
            }
            call.resolve()
        }
    }

    @objc func destroy(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? ""
        DispatchQueue.main.async {
            self.stage?.destroy(id: id)
            call.resolve()
        }
    }

    @objc func reset(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.stage?.destroyAll()
            call.resolve()
        }
    }
}

/* ================================ Buehne ================================== */

/** Liegt in der Web-Ansicht unter ihrem Inhalt und traegt alle Karten der Seite. */
final class MapStage: UIView {
    private weak var webView: WKWebView?
    private var scrollObserver: NSKeyValueObservation?
    var maps: [String: NativeMap] = [:]
    private var order: [String] = []
    var emit: (([String: Any]) -> Void)?

    init(webView: WKWebView) {
        self.webView = webView
        super.init(frame: webView.bounds)
        autoresizingMask = [.flexibleWidth, .flexibleHeight]
        isHidden = true
        webView.insertSubview(self, at: 0)
        (webView as? PassthroughWebView)?.mapStage = self
        // Im selben Bild wie die Seite mitrollen (KVO meldet auf dem Hauptthread).
        scrollObserver = webView.scrollView.observe(\.contentOffset, options: [.new]) { [weak self] _, _ in
            self?.layoutMaps()
        }
    }

    required init?(coder: NSCoder) { fatalError("init(coder:) wird nicht benutzt") }

    /// Wie weit die Seite gerade gerollt ist - im Sinne von window.scrollX/Y.
    var scroll: CGPoint {
        guard let scrollView = webView?.scrollView else { return .zero }
        let zoom = max(scrollView.zoomScale, 0.01)
        return CGPoint(
            x: (scrollView.contentOffset.x + scrollView.adjustedContentInset.left) / zoom,
            y: (scrollView.contentOffset.y + scrollView.adjustedContentInset.top) / zoom
        )
    }

    func create(id: String, options: [String: Any]) -> Double {
        destroy(id: id)
        let map = NativeMap(id: id, stage: self)
        maps[id] = map
        order.append(id)
        addSubview(map.backdrop)
        addSubview(map.clip)
        showStage()
        return map.start(options)
    }

    func destroy(id: String) {
        guard let map = maps.removeValue(forKey: id) else { return }
        order.removeAll { $0 == id }
        map.teardown()
        if maps.isEmpty { hideStage() }
    }

    func destroyAll() {
        for id in order { destroy(id: id) }
    }

    /// Seite durchsichtig machen, damit die Karte darunter zu sehen ist.
    private func showStage() {
        guard let webView = webView, isHidden else { return }
        isHidden = false
        webView.isOpaque = false
        webView.backgroundColor = .clear
        webView.scrollView.backgroundColor = .clear
        moveBelowContent()
    }

    private func hideStage() {
        guard let webView = webView else { return }
        isHidden = true
        webView.isOpaque = true
        webView.backgroundColor = backgroundColor ?? .systemBackground
        webView.scrollView.backgroundColor = backgroundColor ?? .systemBackground
    }

    private func moveBelowContent() {
        superview?.sendSubviewToBack(self)
    }

    func layoutMaps() {
        let now = scroll
        for map in maps.values { map.layout(scroll: now) }
    }

    /// Wohin ein Finger an dieser Stelle gehen soll - nil: an die Seite.
    func touchTarget(at point: CGPoint, with event: UIEvent?) -> UIView? {
        for id in order.reversed() {
            guard let map = maps[id], map.accepts(point) else { continue }
            let local = convert(point, to: map.clip)
            return map.clip.hitTest(local, with: event) ?? map.mapView
        }
        return nil
    }
}

/* ================================ Karte =================================== */

final class MarkerAnnotation: NSObject, MKAnnotation {
    let key: String
    let layer: String
    @objc dynamic var coordinate: CLLocationCoordinate2D
    var title: String?
    var subtitle: String?
    var spec: MarkerSpec
    var photo: UIImage?
    var actions: [(label: String, primary: Bool)] = []
    var tap = false
    var draggable = false
    var priority: Double = 0
    var rank: Double?
    var shown = true

    init(key: String, layer: String, coordinate: CLLocationCoordinate2D, spec: MarkerSpec) {
        self.key = key
        self.layer = layer
        self.coordinate = coordinate
        self.spec = spec
    }

    var hasCallout: Bool { (title?.isEmpty == false) || !actions.isEmpty }
}

struct ShapeEntry {
    let key: String
    let layer: String
    let overlay: MKOverlay
    let stroke: UIColor
    let fill: UIColor
    let width: CGFloat
    let dashed: Bool
    let tap: Bool
    let polygon: Bool
    /// Ringe in Kartenpunkten - fuer "liegt der Finger in der Flaeche?"
    let rings: [[MKMapPoint]]
}

final class NativeMap: NSObject, MKMapViewDelegate, UIGestureRecognizerDelegate {
    let id: String
    private weak var stage: MapStage?
    let clip = UIView()
    let backdrop = UIView()
    let mapView = MKMapView()

    private var frameRect = CGRect.zero
    private var measuredScroll = CGPoint.zero
    private var fixed = false
    private var visible = true
    private var blockers: [CGRect] = []

    private var tilt: CGFloat = 0
    private var mapType = "standard"
    private var tapping = false
    /// Abstand der Kamera je (Hoehe der Karte x Meter je Punkt) - wird bei flacher Sicht nachgemessen.
    private var distanceFactor: Double = 1.0 / (2 * tan(15 * Double.pi / 180))

    private var layers: [String] = []
    private var annotations: [String: MarkerAnnotation] = [:]
    private var shapes: [String: ShapeEntry] = [:]
    private var overlayKeys: [ObjectIdentifier: String] = [:]

    init(id: String, stage: MapStage) {
        self.id = id
        self.stage = stage
        super.init()
        clip.clipsToBounds = true
        clip.backgroundColor = .clear
        backdrop.isUserInteractionEnabled = false
        mapView.frame = clip.bounds
        mapView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        mapView.delegate = self
        mapView.showsCompass = false
        mapView.showsScale = false
        mapView.showsUserLocation = false
        mapView.isPitchEnabled = true
        mapView.isRotateEnabled = true
        mapView.showsBuildings = true
        // Alle Orte wie in Apple Karten: Laeden, Cafes, Aerzte ... helfen bei der Orientierung.
        mapView.pointOfInterestFilter = .includingAll
        clip.addSubview(mapView)

        let double = UITapGestureRecognizer(target: nil, action: nil)
        double.numberOfTapsRequired = 2
        double.cancelsTouchesInView = false
        double.delegate = self
        mapView.addGestureRecognizer(double)
        let single = UITapGestureRecognizer(target: self, action: #selector(tapped(_:)))
        single.cancelsTouchesInView = false
        single.delegate = self
        single.require(toFail: double)
        mapView.addGestureRecognizer(single)
    }

    private func emit(_ type: String, _ extra: [String: Any] = [:]) {
        var data: [String: Any] = ["id": id, "type": type]
        for (key, value) in extra { data[key] = value }
        stage?.emit?(data)
    }

    /* ---------- Start, Lage, Ende ---------- */

    func start(_ options: [String: Any]) -> Double {
        place(options)
        mapView.layoutIfNeeded()
        mapType = options["type"] as? String ?? "standard"
        tilt = CGFloat(jsNum(options["tilt"]) ?? 0)
        mapView.overrideUserInterfaceStyle = (options["dark"] as? Bool ?? false) ? .dark : .light
        applyConfiguration()

        let center = jsCoordinate(options["center"]) ?? CLLocationCoordinate2D(latitude: 51.1, longitude: 10.4)
        let zoom = jsNum(options["zoom"]) ?? 12
        // Erst flach und genau auf die Zoomstufe, dabei den Kameraabstand eichen - dann kippen.
        mapView.setVisibleMapRect(rectFor(center: center, zoom: zoom), animated: false)
        calibrate()
        if tilt > 0 { look(at: center, zoom: zoom, animated: false) }
        DispatchQueue.main.async { self.emit("ready") }
        return currentZoom()
    }

    /// Lage, Sichtbarkeit und verdeckte Stellen aus der Seite uebernehmen.
    func place(_ options: [String: Any]) {
        if let frame = jsRect(options["frame"]) { frameRect = frame }
        if let y = jsNum(options["scrollY"]) { measuredScroll = CGPoint(x: 0, y: y) }
        if let radius = jsNum(options["radius"]) {
            clip.layer.cornerRadius = CGFloat(radius)
            clip.layer.cornerCurve = .continuous
        }
        if let shown = options["visible"] as? Bool { visible = shown }
        if let pinned = options["fixed"] as? Bool { fixed = pinned }
        if let list = options["blockers"] as? [Any] { blockers = list.compactMap(jsRect) }
        if let root = options["root"] as? String, let color = UIColor(hex: root) {
            stage?.backgroundColor = color
        }
        if let list = options["backdrops"] as? [[String: Any]] {
            backdrop.subviews.forEach { $0.removeFromSuperview() }
            for item in list {
                guard let box = jsRect(item["rect"]), let color = UIColor(hex: item["color"] as? String ?? "") else { continue }
                let view = UIView(frame: box)
                view.backgroundColor = color
                view.layer.cornerRadius = CGFloat(jsNum(item["radius"]) ?? 0)
                view.layer.cornerCurve = .continuous
                backdrop.addSubview(view)
            }
        }
        layout(scroll: stage?.scroll ?? .zero)
    }

    func layout(scroll: CGPoint) {
        let shift = fixed ? .zero : CGPoint(x: scroll.x - measuredScroll.x, y: scroll.y - measuredScroll.y)
        let target = frameRect.offsetBy(dx: 0, dy: -shift.y)
        if clip.frame != target {
            let resized = clip.frame.size != target.size
            clip.frame = target
            if resized { mapView.frame = clip.bounds }
        }
        backdrop.frame = CGRect(x: 0, y: -shift.y, width: stage?.bounds.width ?? 0, height: stage?.bounds.height ?? 0)
        clip.isHidden = !visible
        backdrop.isHidden = !visible
    }

    func accepts(_ point: CGPoint) -> Bool {
        guard visible, !clip.isHidden, clip.frame.contains(point) else { return false }
        let local = CGPoint(x: point.x - clip.frame.minX, y: point.y - clip.frame.minY)
        // Eine offene Sprechblase geht vor - auch wenn sie unter einem Knopf der Seite liegt.
        if let callout = mapView.selectedAnnotations.first.flatMap({ mapView.view(for: $0) }),
           callout.frame.insetBy(dx: -60, dy: -90).contains(clip.convert(local, to: mapView)) {
            return true
        }
        return !blockers.contains { $0.contains(local) }
    }

    func teardown() {
        mapView.delegate = nil
        mapView.removeAnnotations(mapView.annotations)
        mapView.removeOverlays(mapView.overlays)
        clip.removeFromSuperview()
        backdrop.removeFromSuperview()
    }

    /* ---------- Auftraege der Seite ---------- */

    func run(_ op: [String: Any]) {
        switch op["op"] as? String ?? "" {
        case "layer":
            if let name = op["layer"] as? String, !layers.contains(name) { layers.append(name) }
        case "clear":
            if let name = op["layer"] as? String { clear(layer: name) }
        case "polygon", "line":
            addShape(op, polygon: op["op"] as? String == "polygon")
        case "marker":
            addMarker(op)
        case "image":
            if let key = op["key"] as? String, let annotation = annotations[key],
               let text = op["data"] as? String, let data = Data(base64Encoded: text),
               let image = UIImage(data: data) {
                annotation.photo = image
                refresh(annotation)
            }
        case "visible":
            if let key = op["key"] as? String, let annotation = annotations[key] {
                setShown(annotation, op["visible"] as? Bool ?? true)
            }
        case "declutter":
            if let key = op["key"] as? String, let annotation = annotations[key] {
                annotation.rank = jsNum(op["rank"]) ?? 0
                setShown(annotation, true)
                refresh(annotation)
            }
        case "view":
            if let center = jsCoordinate(op["center"]) {
                look(at: center, zoom: jsNum(op["zoom"]) ?? currentZoom(), animated: op["animate"] as? Bool ?? false)
            }
        case "fit":
            fit(op)
        case "zoomBy":
            let delta = jsNum(op["delta"]) ?? 0
            look(at: mapView.camera.centerCoordinate, zoom: currentZoom() + delta, animated: true)
        case "tapping":
            tapping = op["on"] as? Bool ?? false
        case "type":
            mapType = op["type"] as? String ?? "standard"
            applyConfiguration()
        case "tilt":
            tilt = CGFloat(jsNum(op["degrees"]) ?? 0)
            applyConfiguration()
            let camera = mapView.camera.copy() as! MKMapCamera
            camera.pitch = tilt
            mapView.setCamera(camera, animated: true)
        case "dark":
            mapView.overrideUserInterfaceStyle = (op["dark"] as? Bool ?? false) ? .dark : .light
            for annotation in annotations.values { refresh(annotation) }
        default:
            break
        }
    }

    /// 3D-Gelaende und -Gebaeude nur, solange die Karte gekippt ist (Arbeitsmodus) - flach spart Akku.
    private func applyConfiguration() {
        let hybrid = mapType == "hybrid"
        if #available(iOS 16.0, *) {
            let elevation: MKMapConfiguration.ElevationStyle = tilt > 0 ? .realistic : .flat
            // Die Konfiguration hat ihren eigenen Filter fuer Orte - sonst gilt der der Karte nicht.
            if hybrid {
                let config = MKHybridMapConfiguration(elevationStyle: elevation)
                config.pointOfInterestFilter = .includingAll
                mapView.preferredConfiguration = config
            } else {
                let config = MKStandardMapConfiguration(elevationStyle: elevation)
                config.pointOfInterestFilter = .includingAll
                mapView.preferredConfiguration = config
            }
        } else {
            mapView.mapType = hybrid ? .hybrid : .standard
        }
        mapView.showsBuildings = true
    }

    private func layerIndex(_ name: String) -> Int {
        layers.firstIndex(of: name) ?? layers.count
    }

    private func clear(layer name: String) {
        let gone = annotations.values.filter { $0.layer == name }
        mapView.removeAnnotations(gone)
        for annotation in gone { annotations.removeValue(forKey: annotation.key) }
        let shapesGone = shapes.values.filter { $0.layer == name }
        mapView.removeOverlays(shapesGone.map(\.overlay))
        for shape in shapesGone {
            shapes.removeValue(forKey: shape.key)
            overlayKeys.removeValue(forKey: ObjectIdentifier(shape.overlay))
        }
    }

    private func addShape(_ op: [String: Any], polygon: Bool) {
        guard let key = op["key"] as? String, let layer = op["layer"] as? String,
              let ringList = op["rings"] as? [Any] else { return }
        let rings: [[CLLocationCoordinate2D]] = ringList.map { ring in
            (ring as? [Any] ?? []).compactMap(jsCoordinate)
        }.filter { !$0.isEmpty }
        guard let outer = rings.first else { return }
        let overlay: MKOverlay
        if polygon {
            let holes = rings.dropFirst().map { MKPolygon(coordinates: $0, count: $0.count) }
            overlay = MKPolygon(coordinates: outer, count: outer.count, interiorPolygons: holes)
        } else {
            overlay = MKPolyline(coordinates: outer, count: outer.count)
        }
        let stroke = UIColor(hex: op["stroke"] as? String ?? "") ?? .systemBlue
        let entry = ShapeEntry(
            key: key, layer: layer, overlay: overlay,
            stroke: stroke,
            fill: UIColor(hex: op["fill"] as? String ?? "") ?? .clear,
            width: CGFloat(jsNum(op["width"]) ?? 2),
            dashed: op["dashed"] as? Bool ?? false,
            tap: op["tap"] as? Bool ?? false,
            polygon: polygon,
            rings: rings.map { $0.map { MKMapPoint($0) } }
        )
        shapes[key] = entry
        overlayKeys[ObjectIdentifier(overlay)] = key
        // Spaeter angelegte Ebenen liegen oben - auch wenn eine untere spaeter neue Flaechen bekommt.
        let mine = layerIndex(layer)
        let below = mapView.overlays(in: .aboveRoads).filter { other in
            guard let otherKey = overlayKeys[ObjectIdentifier(other)], let otherShape = shapes[otherKey] else { return true }
            return layerIndex(otherShape.layer) <= mine
        }.count
        mapView.insertOverlay(overlay, at: below, level: .aboveRoads)
    }

    private func addMarker(_ op: [String: Any]) {
        guard let key = op["key"] as? String, let layer = op["layer"] as? String,
              let point = jsCoordinate(op["point"]) else { return }
        let spec = MarkerSpec(op["spec"] as? [String: Any] ?? [:])
        let annotation = MarkerAnnotation(key: key, layer: layer, coordinate: point, spec: spec)
        annotation.title = op["title"] as? String
        annotation.subtitle = op["subtitle"] as? String
        annotation.actions = (op["actions"] as? [[String: Any]] ?? []).map {
            (label: $0["label"] as? String ?? "", primary: $0["primary"] as? Bool ?? false)
        }
        if annotation.title == nil && !annotation.actions.isEmpty { annotation.title = annotation.subtitle ?? " " }
        annotation.tap = op["tap"] as? Bool ?? false
        annotation.draggable = op["draggable"] as? Bool ?? false
        annotation.priority = jsNum(op["priority"]) ?? 0
        if let old = annotations[key] { mapView.removeAnnotation(old) }
        annotations[key] = annotation
        mapView.addAnnotation(annotation)
    }

    private func setShown(_ annotation: MarkerAnnotation, _ shown: Bool) {
        guard annotation.shown != shown else { return }
        annotation.shown = shown
        if shown { mapView.addAnnotation(annotation) } else { mapView.removeAnnotation(annotation) }
    }

    private func refresh(_ annotation: MarkerAnnotation) {
        if let view = mapView.view(for: annotation) { configure(view, for: annotation) }
    }

    /* ---------- Kamera und Zoomstufe ---------- */

    private func metersPerPoint(zoom: Double, latitude: Double) -> Double {
        156_543.033_92 * cos(latitude * .pi / 180) / pow(2, zoom)
    }

    private var mapHeight: Double { Double(max(mapView.bounds.height, 1)) }

    /// Bei flacher Sicht ist die Zoomstufe genau bekannt: daraus den Kameraabstand eichen.
    private func calibrate() {
        guard mapView.camera.pitch < 1, mapView.bounds.width > 0 else { return }
        let rect = mapView.visibleMapRect
        guard rect.size.width > 0 else { return }
        let zoom = log2(Double(mapView.bounds.width) / rect.size.width) + 20
        let latitude = mapView.camera.centerCoordinate.latitude
        let distance = mapView.camera.centerCoordinateDistance
        let factor = distance / (mapHeight * metersPerPoint(zoom: zoom, latitude: latitude))
        if factor.isFinite && factor > 0.3 && factor < 10 { distanceFactor = factor }
    }

    func currentZoom() -> Double {
        let latitude = mapView.camera.centerCoordinate.latitude
        let distance = max(mapView.camera.centerCoordinateDistance, 1)
        let zoom = log2(156_543.033_92 * cos(latitude * .pi / 180) * distanceFactor * mapHeight / distance)
        return zoom.isFinite ? zoom : 12
    }

    private func distance(zoom: Double, latitude: Double) -> Double {
        distanceFactor * mapHeight * metersPerPoint(zoom: min(max(zoom, 2), 20.5), latitude: latitude)
    }

    private func rectFor(center: CLLocationCoordinate2D, zoom: Double) -> MKMapRect {
        let width = Double(max(mapView.bounds.width, 1)) * pow(2, 20 - zoom)
        let height = mapHeight * pow(2, 20 - zoom)
        let middle = MKMapPoint(center)
        return MKMapRect(x: middle.x - width / 2, y: middle.y - height / 2, width: width, height: height)
    }

    private func look(at center: CLLocationCoordinate2D, zoom: Double, animated: Bool) {
        let camera = MKMapCamera(
            lookingAtCenter: center,
            fromDistance: distance(zoom: zoom, latitude: center.latitude),
            pitch: tilt,
            heading: mapView.camera.heading
        )
        mapView.setCamera(camera, animated: animated)
    }

    private func fit(_ op: [String: Any]) {
        let points = (op["points"] as? [Any] ?? []).compactMap(jsCoordinate).map { MKMapPoint($0) }
        guard let first = points.first else { return }
        var rect = MKMapRect(origin: first, size: MKMapSize(width: 0, height: 0))
        for point in points.dropFirst() {
            rect = rect.union(MKMapRect(origin: point, size: MKMapSize(width: 0, height: 0)))
        }
        let padding = jsNum(op["padding"]) ?? 32
        let width = max(Double(mapView.bounds.width) - 2 * padding, 40)
        let height = max(mapHeight - 2 * padding, 40)
        var zoom = min(
            rect.size.width > 0 ? log2(width / rect.size.width) + 20 : 30,
            rect.size.height > 0 ? log2(height / rect.size.height) + 20 : 30
        )
        zoom = min(zoom, jsNum(op["maxZoom"]) ?? 18)
        look(at: MKMapPoint(x: rect.midX, y: rect.midY).coordinate, zoom: zoom, animated: op["animate"] as? Bool ?? false)
    }

    /* ---------- Finger ---------- */

    func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer,
                           shouldRecognizeSimultaneouslyWith other: UIGestureRecognizer) -> Bool {
        true
    }

    @objc private func tapped(_ recognizer: UITapGestureRecognizer) {
        let location = recognizer.location(in: mapView)
        // Tipps auf Marker und Sprechblasen erledigt die Karte selbst.
        var hit = mapView.hitTest(location, with: nil)
        while let view = hit, view !== mapView {
            if view is MKAnnotationView { return }
            hit = view.superview
        }
        let coordinate = mapView.convert(location, toCoordinateFrom: mapView)
        let point = MKMapPoint(coordinate)
        let tappable = shapes.values
            .filter { $0.tap && $0.polygon }
            .sorted { layerIndex($0.layer) > layerIndex($1.layer) }
        if let shape = tappable.first(where: { inside(point, $0.rings) }) {
            emit("shape", ["key": shape.key])
            return
        }
        if tapping { emit("tap", ["point": [coordinate.latitude, coordinate.longitude]]) }
    }

    private func inside(_ point: MKMapPoint, _ rings: [[MKMapPoint]]) -> Bool {
        guard let outer = rings.first, contains(outer, point) else { return false }
        return !rings.dropFirst().contains { contains($0, point) }
    }

    private func contains(_ ring: [MKMapPoint], _ point: MKMapPoint) -> Bool {
        var inside = false
        var j = ring.count - 1
        for i in 0..<ring.count {
            let a = ring[i], b = ring[j]
            if (a.y > point.y) != (b.y > point.y),
               point.x < (b.x - a.x) * (point.y - a.y) / (b.y - a.y) + a.x {
                inside.toggle()
            }
            j = i
        }
        return inside
    }

    /* ---------- MKMapViewDelegate ---------- */

    /// Bewegt gerade ein Finger die Karte (und nicht die Seite per setView)?
    private var moving = false

    func mapView(_ mapView: MKMapView, regionWillChangeAnimated animated: Bool) {
        let recognizers = (mapView.subviews.first?.gestureRecognizers ?? []) + (mapView.gestureRecognizers ?? [])
        moving = recognizers.contains { $0.state == .began || $0.state == .changed }
    }

    func mapView(_ mapView: MKMapView, regionDidChangeAnimated animated: Bool) {
        calibrate()
        let center = mapView.camera.centerCoordinate
        emit("view", ["center": [center.latitude, center.longitude], "zoom": currentZoom(), "user": moving])
        moving = false
    }

    func mapView(_ mapView: MKMapView, rendererFor overlay: MKOverlay) -> MKOverlayRenderer {
        guard let key = overlayKeys[ObjectIdentifier(overlay)], let shape = shapes[key] else {
            return MKOverlayRenderer(overlay: overlay)
        }
        let renderer: MKOverlayPathRenderer
        if let polygon = overlay as? MKPolygon {
            renderer = MKPolygonRenderer(polygon: polygon)
            renderer.fillColor = shape.fill
        } else if let line = overlay as? MKPolyline {
            renderer = MKPolylineRenderer(polyline: line)
        } else {
            return MKOverlayRenderer(overlay: overlay)
        }
        renderer.strokeColor = shape.stroke
        renderer.lineWidth = shape.width
        renderer.lineJoin = .round
        renderer.lineCap = .round
        if shape.dashed { renderer.lineDashPattern = [NSNumber(value: 6), NSNumber(value: 5)] }
        return renderer
    }

    func mapView(_ mapView: MKMapView, viewFor annotation: MKAnnotation) -> MKAnnotationView? {
        guard let marker = annotation as? MarkerAnnotation else { return nil }
        let view = mapView.dequeueReusableAnnotationView(withIdentifier: "spec")
            ?? MKAnnotationView(annotation: marker, reuseIdentifier: "spec")
        view.annotation = marker
        configure(view, for: marker)
        return view
    }

    private func configure(_ view: MKAnnotationView, for marker: MarkerAnnotation) {
        let style = mapView.overrideUserInterfaceStyle
        view.image = MarkerArt.image(marker.spec, photo: marker.photo, style: style)
        view.centerOffset = .zero
        view.isDraggable = marker.draggable
        view.canShowCallout = marker.hasCallout
        view.zPriority = MKAnnotationViewZPriority(rawValue: Float(min(max(200 + marker.priority * 20, 0), 900)))
        if let rank = marker.rank {
            view.collisionMode = .rectangle
            let squashed = 300 + min(600, 60 * log2(1 + max(rank, 0)))
            view.displayPriority = MKFeatureDisplayPriority(rawValue: Float(squashed))
        } else {
            view.displayPriority = .required
        }
        view.detailCalloutAccessoryView = marker.actions.isEmpty ? nil : calloutButtons(for: marker)
    }

    private func calloutButtons(for marker: MarkerAnnotation) -> UIView {
        let stack = UIStackView()
        stack.axis = .vertical
        stack.spacing = 6
        stack.alignment = .fill
        if let subtitle = marker.subtitle, !subtitle.isEmpty, subtitle != marker.title {
            let label = UILabel()
            label.text = subtitle
            label.font = .preferredFont(forTextStyle: .footnote)
            label.textColor = .secondaryLabel
            label.numberOfLines = 0
            stack.addArrangedSubview(label)
        }
        for (index, action) in marker.actions.enumerated() {
            var config: UIButton.Configuration = action.primary ? .filled() : .tinted()
            config.title = action.label
            config.cornerStyle = .medium
            config.buttonSize = .small
            let button = UIButton(configuration: config, primaryAction: UIAction { [weak self, weak marker] _ in
                guard let self = self, let marker = marker else { return }
                self.emit("action", ["key": marker.key, "index": index])
                self.mapView.deselectAnnotation(marker, animated: true)
            })
            stack.addArrangedSubview(button)
        }
        return stack
    }

    func mapView(_ mapView: MKMapView, didSelect view: MKAnnotationView) {
        guard let marker = view.annotation as? MarkerAnnotation else { return }
        if marker.tap { emit("marker", ["key": marker.key]) }
        if !marker.hasCallout { mapView.deselectAnnotation(marker, animated: false) }
    }

    func mapView(_ mapView: MKMapView, annotationView view: MKAnnotationView,
                 didChange newState: MKAnnotationView.DragState, fromOldState oldState: MKAnnotationView.DragState) {
        switch newState {
        case .ending:
            view.dragState = .none
            if let marker = view.annotation as? MarkerAnnotation {
                emit("drag", ["key": marker.key, "point": [marker.coordinate.latitude, marker.coordinate.longitude]])
            }
        case .canceling:
            view.dragState = .none
        default:
            break
        }
    }
}

/* ============================== Hilfen ==================================== */

func jsNum(_ value: Any?) -> Double? {
    (value as? NSNumber)?.doubleValue
}

func jsCoordinate(_ value: Any?) -> CLLocationCoordinate2D? {
    guard let pair = value as? [Any], pair.count >= 2, let lat = jsNum(pair[0]), let lng = jsNum(pair[1]) else { return nil }
    return CLLocationCoordinate2D(latitude: lat, longitude: lng)
}

func jsRect(_ value: Any?) -> CGRect? {
    guard let list = value as? [Any], list.count >= 4 else { return nil }
    let values = list.compactMap(jsNum)
    guard values.count >= 4 else { return nil }
    return CGRect(x: values[0], y: values[1], width: values[2], height: values[3])
}

extension UIColor {
    /// "#RRGGBB" oder "#RRGGBBAA" - so liefert native-engine.ts jede Farbe.
    convenience init?(hex: String) {
        var text = hex.trimmingCharacters(in: .whitespaces)
        guard text.hasPrefix("#") else { return nil }
        text.removeFirst()
        if text.count == 6 { text += "ff" }
        guard text.count == 8, let value = UInt64(text, radix: 16) else { return nil }
        self.init(
            red: CGFloat((value >> 24) & 0xff) / 255,
            green: CGFloat((value >> 16) & 0xff) / 255,
            blue: CGFloat((value >> 8) & 0xff) / 255,
            alpha: CGFloat(value & 0xff) / 255
        )
    }
}
