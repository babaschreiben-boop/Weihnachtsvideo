/**
 * Verkleinert ein Foto direkt im Browser, bevor es hochgeladen wird.
 * Handyfotos haben oft 5–10 MB. Nach dem Verkleinern sind es meist
 * 200–500 KB. Das geht schneller und ist für ein Video völlig ausreichend.
 */
const MAX_KANTE = 1600; // Pixel an der längsten Seite

export async function verkleinereFoto(datei: File): Promise<Blob> {
  // createImageBitmap berücksichtigt die Ausrichtung (Hoch-/Querformat) von Handyfotos
  const bild = await createImageBitmap(datei, { imageOrientation: "from-image" });
  const faktor = Math.min(1, MAX_KANTE / Math.max(bild.width, bild.height));
  const breite = Math.round(bild.width * faktor);
  const hoehe = Math.round(bild.height * faktor);

  const canvas = document.createElement("canvas");
  canvas.width = breite;
  canvas.height = hoehe;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas nicht verfügbar");
  ctx.fillStyle = "#fff"; // transparente PNGs bekommen weißen Hintergrund
  ctx.fillRect(0, 0, breite, hoehe);
  ctx.drawImage(bild, 0, 0, breite, hoehe);
  bild.close();

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Umwandlung fehlgeschlagen"))), "image/jpeg", 0.85),
  );
}
