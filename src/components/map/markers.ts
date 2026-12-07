/**
 * Die Marker der App - als DOM-Elemente, damit sie auf Apple Karten und auf
 * dem OpenStreetMap-Rueckfall gleich aussehen. Gestaltet in globals.css
 * (Abschnitt "Karten").
 */

function el(tag: string, className: string, text?: string): HTMLElement {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Rundes Nummernschild - Farbe allein soll nie die Kennzeichnung sein. */
export function badgeMarker(color: string, label: string, size = 28) {
  return {
    size: [size, size] as [number, number],
    element: () => {
      const node = el("span", "map-badge", label);
      node.style.background = color;
      node.style.width = `${size}px`;
      node.style.height = `${size}px`;
      if (label.length > 2) node.style.fontSize = "10px";
      return node;
    },
  };
}

/**
 * Eine Tuer mit Hausnummer - fuer die 3D-Karte im Arbeitsmodus. Der Stand
 * steckt in Form und Flaeche (globals.css, ".map-door"), die Nummer steht
 * darin: so findet man das Haus, ohne die Legende zu lesen. Nah dran steht
 * darunter eine kurze Zeile ("2× nicht da · gestern").
 */
export function doorMarker(state: string, label: string, size = 34, last = false, info?: string) {
  // Unsichtbarer Rand drumherum: 44 Punkte zum Antippen, auch im Gehen.
  const box = Math.max(size, 44);
  return {
    size: [box, box] as [number, number],
    element: () => {
      const hit = el("span", "map-door-hit");
      hit.style.width = `${box}px`;
      hit.style.height = `${box}px`;
      const door = el("span", "map-door", label);
      door.dataset.state = state;
      if (last) door.dataset.last = "";
      door.style.width = `${size}px`;
      door.style.height = `${size}px`;
      if (label.length > 3) door.style.fontSize = "10px";
      else if (label.length > 2) door.style.fontSize = "11px";
      hit.appendChild(door);
      // Darunter, nah dran: was man vor dem Klingeln wissen will (globals.css blendet sie weiter weg aus).
      if (info) hit.appendChild(el("span", "map-door-info", info));
      return hit;
    },
  };
}

/**
 * Profilbild auf einer Flaeche: wer das Gebiet bearbeitet. Der Ring traegt
 * die Farbe des Gebietsstands. Ohne Bild (oder wenn es nicht laedt) stehen
 * die Anfangsbuchstaben im Ton der Person da - wie ueberall in der App.
 */
export function avatarMarker(color: string, person: { name: string; avatar: string; tone: string }, size = 34) {
  return {
    size: [size, size] as [number, number],
    element: () => {
      const node = el("span", "map-avatar");
      node.style.width = `${size}px`;
      node.style.height = `${size}px`;
      node.style.borderColor = color;
      const showInitials = () => {
        node.replaceChildren();
        const letters = el("span", "map-avatar-initials avatar-initials", initialsOf(person.name));
        letters.dataset.tone = person.tone;
        letters.style.fontSize = `${Math.round(size * 0.36)}px`;
        node.appendChild(letters);
      };
      if (person.avatar) {
        const image = document.createElement("img");
        image.src = person.avatar;
        image.alt = "";
        image.decoding = "async";
        image.draggable = false;
        image.addEventListener("error", showInitials, { once: true });
        node.appendChild(image);
      } else {
        showInitials();
      }
      return node;
    },
  };
}

/** "Alex Krüger" -> "AK" */
function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toLocaleUpperCase("de-DE") ?? "").join("") || "–";
}

/** Griff zum Ziehen (Mittelpunkt des Umkreises, Ecken einer Flaeche). */
export function handleMarker(color: string, size = 18) {
  return {
    size: [size + 12, size + 12] as [number, number],
    element: () => {
      // Groessere unsichtbare Flaeche drumherum: leichter mit dem Daumen zu treffen.
      const hit = el("span", "map-handle-hit");
      hit.style.width = `${size + 12}px`;
      hit.style.height = `${size + 12}px`;
      const dot = el("span", "map-handle");
      dot.style.background = color;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      hit.appendChild(dot);
      return hit;
    },
  };
}

/** Schriftzug auf einer Flaeche, z. B. "Vergeben: Nordstadt". */
export function labelMarker(text: string, width = 140) {
  return {
    size: [width, 22] as [number, number],
    element: () => {
      const wrap = el("span", "map-label-wrap");
      wrap.style.width = `${width}px`;
      wrap.appendChild(el("span", "map-label", text));
      return wrap;
    },
  };
}

/**
 * Preis-Pin der Energiekarte: Farbe = Preisstufe, Groesse = Abstand zum
 * Bundesschnitt. `open`: Ort ohne Preis - gestrichelt, zum Antippen und Eintragen.
 */
export function priceMarker(color: string, diameter: number, selected: boolean, open = false) {
  const box = Math.round(diameter + 8);
  return {
    size: [box, box] as [number, number],
    element: () => {
      const wrap = el("span", "map-price-wrap");
      wrap.style.width = `${box}px`;
      wrap.style.height = `${box}px`;
      const dot = el("span", `map-price${selected ? " is-selected" : ""}${open ? " is-open" : ""}`);
      dot.style.background = color;
      dot.style.width = `${diameter}px`;
      dot.style.height = `${diameter}px`;
      wrap.appendChild(dot);
      return wrap;
    },
  };
}

/** Der eigene Standort: blauer Punkt mit weissem Rand und sanftem Puls. */
export function userMarker() {
  return {
    size: [22, 22] as [number, number],
    element: () => {
      const wrap = el("span", "map-me");
      wrap.appendChild(el("span", "map-me-dot"));
      return wrap;
    },
  };
}
