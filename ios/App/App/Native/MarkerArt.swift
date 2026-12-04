import UIKit

/**
 * Aussehen eines Markers - die Web-Seite beschreibt ihn (NativeMarkerSpec in
 * src/components/map/types.ts), hier wird er gezeichnet. Farben kommen
 * bereits als #RRGGBBAA an.
 */
struct MarkerSpec {
    var pill = false
    var size = CGSize(width: 16, height: 16)
    var fill: UIColor = .systemBlue
    var stroke: UIColor?
    var strokeWidth: CGFloat = 0
    var dashed = false
    var ring: UIColor?
    var ringWidth: CGFloat = 0
    var ringGap: CGFloat = 0
    var halo: UIColor?
    var haloSize: CGFloat = 0
    var text: String?
    var textColor: UIColor = .white
    var fontSize: CGFloat = 12
    var weight: UIFont.Weight = .regular
    var shadow = false

    init(_ raw: [String: Any]) {
        pill = raw["shape"] as? String == "pill"
        if let list = raw["size"] as? [Any], list.count >= 2, let w = jsNum(list[0]), let h = jsNum(list[1]) {
            size = CGSize(width: max(w, 1), height: max(h, 1))
        }
        fill = color(raw["fill"]) ?? .systemBlue
        stroke = color(raw["stroke"])
        strokeWidth = CGFloat(jsNum(raw["strokeWidth"]) ?? (stroke == nil ? 0 : 1))
        dashed = raw["dashed"] as? Bool ?? false
        ring = color(raw["ring"])
        ringWidth = CGFloat(jsNum(raw["ringWidth"]) ?? (ring == nil ? 0 : 2))
        ringGap = CGFloat(jsNum(raw["ringGap"]) ?? 0)
        halo = color(raw["halo"])
        haloSize = CGFloat(jsNum(raw["haloSize"]) ?? 0)
        text = (raw["text"] as? String).flatMap { $0.isEmpty ? nil : $0 }
        textColor = color(raw["textColor"]) ?? .white
        fontSize = CGFloat(jsNum(raw["fontSize"]) ?? 12)
        switch raw["weight"] as? String {
        case "bold": weight = .bold
        case "semibold": weight = .semibold
        default: weight = .regular
        }
        shadow = raw["shadow"] as? Bool ?? false
    }

    private func color(_ value: Any?) -> UIColor? {
        (value as? String).flatMap(UIColor.init(hex:))
    }
}

enum MarkerArt {
    private static let cache = NSCache<NSString, UIImage>()

    static func image(_ spec: MarkerSpec, photo: UIImage?, style: UIUserInterfaceStyle) -> UIImage {
        // Gleiche Marker (hunderte Tueren mit gleichem Zustand) nur einmal zeichnen.
        let cacheKey: NSString? = photo == nil ? "\(describe(spec))|\(style.rawValue)" as NSString : nil
        if let key = cacheKey, let cached = cache.object(forKey: key) { return cached }

        let ringExtent = spec.ring != nil ? spec.ringGap + spec.ringWidth : 0
        let body = spec.size
        let shadowPad: CGFloat = spec.shadow ? 4 : 1
        let side = max(body.width + 2 * ringExtent, spec.haloSize) + 2 * shadowPad
        let tall = max(body.height + 2 * ringExtent, spec.haloSize) + 2 * shadowPad
        let canvas = CGSize(width: ceil(side), height: ceil(tall))
        let center = CGPoint(x: canvas.width / 2, y: canvas.height / 2)

        let renderer = UIGraphicsImageRenderer(size: canvas)
        let image = renderer.image { context in
            let cg = context.cgContext

            if let halo = spec.halo, spec.haloSize > 0 {
                halo.setFill()
                UIBezierPath(ovalIn: CGRect(
                    x: center.x - spec.haloSize / 2, y: center.y - spec.haloSize / 2,
                    width: spec.haloSize, height: spec.haloSize
                )).fill()
            }

            let bodyRect = CGRect(x: center.x - body.width / 2, y: center.y - body.height / 2,
                                  width: body.width, height: body.height)
            let bodyPath = path(spec, bodyRect)

            cg.saveGState()
            if spec.shadow {
                cg.setShadow(offset: CGSize(width: 0, height: 1), blur: 3, color: UIColor.black.withAlphaComponent(0.35).cgColor)
            }
            spec.fill.setFill()
            bodyPath.fill()
            cg.restoreGState()

            if let photo = photo {
                cg.saveGState()
                bodyPath.addClip()
                let scale = max(bodyRect.width / photo.size.width, bodyRect.height / photo.size.height)
                let drawn = CGSize(width: photo.size.width * scale, height: photo.size.height * scale)
                photo.draw(in: CGRect(x: bodyRect.midX - drawn.width / 2, y: bodyRect.midY - drawn.height / 2,
                                      width: drawn.width, height: drawn.height))
                cg.restoreGState()
            } else if let text = spec.text {
                let font = UIFont.systemFont(ofSize: spec.fontSize, weight: spec.weight)
                let paragraph = NSMutableParagraphStyle()
                paragraph.alignment = .center
                paragraph.lineBreakMode = .byTruncatingTail
                let attributes: [NSAttributedString.Key: Any] = [
                    .font: font, .foregroundColor: spec.textColor, .paragraphStyle: paragraph
                ]
                let inset = spec.pill ? body.height / 2.5 : 1
                let height = ceil(font.lineHeight)
                (text as NSString).draw(
                    in: CGRect(x: bodyRect.minX + inset, y: bodyRect.midY - height / 2,
                               width: bodyRect.width - 2 * inset, height: height),
                    withAttributes: attributes
                )
            }

            if let stroke = spec.stroke, spec.strokeWidth > 0 {
                let inner = path(spec, bodyRect.insetBy(dx: spec.strokeWidth / 2, dy: spec.strokeWidth / 2))
                inner.lineWidth = spec.strokeWidth
                if spec.dashed { inner.setLineDash([3, 2.5], count: 2, phase: 0) }
                stroke.setStroke()
                inner.stroke()
            }

            if let ring = spec.ring, spec.ringWidth > 0 {
                let grow = spec.ringGap + spec.ringWidth / 2
                let outer = path(spec, bodyRect.insetBy(dx: -grow, dy: -grow))
                outer.lineWidth = spec.ringWidth
                ring.setStroke()
                outer.stroke()
            }
        }
        if let key = cacheKey { cache.setObject(image, forKey: key) }
        return image
    }

    private static func path(_ spec: MarkerSpec, _ rect: CGRect) -> UIBezierPath {
        if spec.pill || rect.width != rect.height {
            return UIBezierPath(roundedRect: rect, cornerRadius: min(rect.width, rect.height) / 2)
        }
        return UIBezierPath(ovalIn: rect)
    }

    private static func describe(_ spec: MarkerSpec) -> String {
        func hex(_ color: UIColor?) -> String {
            guard let color = color else { return "-" }
            var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
            color.getRed(&r, green: &g, blue: &b, alpha: &a)
            return String(format: "%.3f,%.3f,%.3f,%.3f", r, g, b, a)
        }
        return [
            spec.pill ? "p" : "c", "\(spec.size.width)x\(spec.size.height)", hex(spec.fill), hex(spec.stroke),
            "\(spec.strokeWidth)", spec.dashed ? "d" : "", hex(spec.ring), "\(spec.ringWidth)", "\(spec.ringGap)",
            hex(spec.halo), "\(spec.haloSize)", spec.text ?? "", hex(spec.textColor), "\(spec.fontSize)",
            "\(spec.weight.rawValue)", spec.shadow ? "s" : ""
        ].joined(separator: "|")
    }
}
