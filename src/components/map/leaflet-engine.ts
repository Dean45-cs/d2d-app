import type { LatLng, MapEngine, MapLayer, MapStart } from "./types";
import { ringsOf } from "./types";

/**
 * Rueckfall auf OpenStreetMap-Kacheln (Leaflet), solange Apple Karten nicht
 * eingerichtet oder nicht erreichbar ist.
 */
export type Leaflet = typeof import("leaflet");

export function loadLeaflet(): Promise<Leaflet> {
  return import("leaflet");
}

export function createLeafletEngine(
  L: Leaflet,
  element: HTMLElement,
  start: MapStart,
  tileUrl: string,
  /** Super-Energiesparmodus (src/lib/power.ts): Zoomen und Kacheln ohne Animation. */
  saving = false,
  /** Karte in einer Seite, die rollt: ein Finger rollt die Seite, zwei bewegen die Karte. */
  cooperative = false,
): MapEngine {
  const touch = typeof window !== "undefined" && "ontouchstart" in window;

  const map = L.map(element, {
    center: start.center,
    zoom: start.zoom,
    zoomControl: false,
    // Tausende Adresspunkte zeichnet die Leinwand deutlich fluessiger als SVG.
    preferCanvas: true,
    zoomAnimation: !saving,
    fadeAnimation: !saving,
    markerZoomAnimation: !saving,
    // Leaflet kennt kein "zwei Finger": auf Touch rollt ein Finger die Seite, Zoomen geht mit zwei.
    dragging: !(cooperative && touch),
    scrollWheelZoom: !cooperative,
  });
  L.tileLayer(tileUrl, {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap-Mitwirkende",
  }).addTo(map);

  let tapHandler: ((point: LatLng) => void) | null = null;
  map.on("click", (event: { latlng: { lat: number; lng: number } }) => {
    tapHandler?.([event.latlng.lat, event.latlng.lng]);
  });

  function tooltip(title?: string, subtitle?: string): string | null {
    if (!title) return null;
    return subtitle
      ? `<strong>${escapeHtml(title)}</strong><br>${escapeHtml(subtitle)}`
      : `<strong>${escapeHtml(title)}</strong>`;
  }

  function layer(): MapLayer {
    const group = L.layerGroup().addTo(map);
    return {
      clear: () => group.clearLayers(),

      polygon(points, options) {
        const rings = ringsOf(points).filter((ring) => ring.length >= 3);
        if (rings.length === 0) return;
        const shape = L.polygon(rings, {
          color: options.color,
          weight: options.weight ?? 2,
          fillOpacity: options.fillOpacity ?? 0.16,
          dashArray: options.dashed ? "6 5" : undefined,
          interactive: Boolean(options.onClick || options.title),
          // Ohne eigenen Klick geht der Tipp an die Karte (Zeichnen darueber).
          bubblingMouseEvents: !options.onClick,
        });
        const text = tooltip(options.title, options.subtitle);
        if (text) shape.bindTooltip(text, { direction: "top", sticky: true });
        shape.addTo(group);
        if (options.onClick) {
          shape.on("click", options.onClick);
          shape.getElement?.()?.setAttribute("role", "button");
        }
      },

      line(points, options) {
        L.polyline(points, {
          color: options.color,
          weight: options.weight ?? 2,
          dashArray: options.dashed ? "6 5" : undefined,
          interactive: false,
        }).addTo(group);
      },

      dot(point, options) {
        const interactive = Boolean(options.onClick || options.title || options.actions);
        const dot = L.circleMarker(point, {
          radius: options.radius,
          stroke: Boolean(options.ring),
          color: options.ringColor ?? "#ffffff",
          weight: options.ringWidth ?? 1.5,
          fillColor: options.color,
          fillOpacity: options.opacity ?? 0.95,
          interactive,
          bubblingMouseEvents: !options.onClick,
        });
        const text = tooltip(options.title, options.subtitle?.replace(/\n/g, " · "));
        if (options.actions?.length) {
          // Mit Knoepfen: Sprechblase zum Antippen statt Hover-Hinweis.
          const links = options.actions
            .map(
              (action) =>
                `<a href="${escapeHtml(action.href)}" class="${action.primary ? "is-primary" : ""}"` +
                `${action.external ? ' target="_blank" rel="noreferrer"' : ""}>${escapeHtml(action.label)}</a>`,
            )
            .join("");
          dot.bindPopup(
            `<div class="map-popup-body">${text ?? ""}<div class="map-popup-actions">${links}</div></div>`,
            { closeButton: false },
          );
        } else if (text) {
          dot.bindTooltip(text, { direction: "top" });
        }
        if (options.onClick) dot.on("click", options.onClick);
        dot.addTo(group);
      },

      marker(point, options) {
        const [w, h] = options.size;
        const marker = L.marker(point, {
          icon: L.divIcon({
            className: "",
            iconSize: [w, h],
            iconAnchor: [w / 2, h / 2],
            html: options.element(),
          }),
          draggable: Boolean(options.draggable),
          interactive: Boolean(options.onClick || options.draggable || options.title),
          keyboard: false,
          zIndexOffset: (options.priority ?? 0) * 100,
        });
        const text = tooltip(options.title, options.subtitle);
        if (text) marker.bindTooltip(text, { direction: "top", offset: [0, -h / 2] });
        if (options.onClick) marker.on("click", options.onClick);
        if (options.onDragEnd) {
          const onDragEnd = options.onDragEnd;
          marker.on("dragend", () => {
            const p = marker.getLatLng();
            onDragEnd([p.lat, p.lng]);
          });
        }
        marker.addTo(group);
        let visible = true;
        const apply = () => {
          const node = marker.getElement();
          if (node) node.style.visibility = visible ? "" : "hidden";
        };
        // Leaflet baut das Element beim Wiedereinhaengen neu - dann erneut anwenden.
        marker.on("add", apply);
        return {
          setVisible(next) {
            visible = next;
            apply();
          },
        };
      },
    };
  }

  return {
    provider: "osm",
    canSwitchType: false,
    layer,
    setView(center, zoom, animate = true) {
      if (animate) map.flyTo(center, zoom, { duration: 0.6 });
      else map.setView(center, zoom, { animate: false });
    },
    fit(points, options = {}) {
      if (points.length === 0) return;
      const padding = options.padding ?? 24;
      map.fitBounds(L.latLngBounds(points), {
        padding: [padding, padding],
        maxZoom: options.maxZoom ?? 17,
        animate: options.animate ?? false,
      });
    },
    zoom: () => map.getZoom(),
    zoomBy: (delta) => map.setZoom(map.getZoom() + delta),
    onTap(handler) {
      tapHandler = handler;
    },
    project(point) {
      const { x, y } = map.latLngToContainerPoint(point);
      return [x, y];
    },
    onViewChange(handler) {
      map.on("moveend", handler);
      return () => {
        map.off("moveend", handler);
      };
    },
    setMapType() {
      // Ohne eigenen Satelliten-Dienst gibt es nur die Kartenansicht.
    },
    setDark() {
      // Der Dunkelmodus daempft die Kacheln per CSS (globals.css).
    },
    resize: () => map.invalidateSize(),
    destroy() {
      // Laufende Flug-/Zoom-Animation zuerst stoppen.
      map.stop();
      map.remove();
    },
  };
}

function escapeHtml(text: string): string {
  return text.replace(
    /[&<>"']/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!,
  );
}
