/*
 * Eine Erklaerung - das, was hinter einem (i) steht.
 *
 * Aufgebaut wie ein kleiner Artikel, von oben nach unten: erst der Kern in
 * ein, zwei Saetzen (lead), dann was man dazu wissen will. Alles ausser Titel
 * und Kern ist optional - kurze Dinge brauchen nur den Kern, die Karriereleiter
 * braucht alles. Texte duerfen **fett** markieren, sonst nichts.
 */
export interface HelpTopic {
  /** Ueberschrift des Blatts - der Begriff, so wie er in der App steht. */
  title: string;
  /** Der Kern in ein, zwei Saetzen: wofuer ist das da? Steht oben, gross. */
  lead: string;
  /** Weitere Absaetze - wie es funktioniert, worauf man achten sollte. */
  body?: string[];
  /** Schritte in der Reihenfolge, in der man sie tut. */
  steps?: string[];
  /** Begriffe und was sie bedeuten: [Begriff, Erklaerung]. */
  points?: Array<[term: string, text: string]>;
  /** "So wird gerechnet" - eine Zeile je Schritt oder Regel. */
  calc?: string[];
  /** Ein Rat aus der Praxis. */
  tip?: string;
  /** Wer das sieht oder darf - wenn es nicht fuer alle gilt. */
  who?: string;
  /** Verwandte Erklaerungen (Schluessel) - als Knoepfe unter dem Text. */
  related?: string[];
}
