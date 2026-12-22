// Converts Fraunces (woff) into a three.js "typeface.json" so headlines can be
// built as real extruded 3D geometry (ExtrudeGeometry) instead of flat text.
import fs from "node:fs";
import opentype from "opentype.js";

const src = "node_modules/@fontsource/fraunces/files/fraunces-latin-700-normal.woff";
const buf = fs.readFileSync(src);
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const upm = font.unitsPerEm;
const round = (n) => Math.round(n);

const chars = [];
for (let c = 32; c <= 126; c++) chars.push(String.fromCharCode(c));
chars.push("–", "—", "·");

const glyphs = {};
for (const ch of chars) {
  const g = font.charToGlyph(ch);
  if (!g) continue;
  const cmds = g.path.commands;
  let o = "";
  for (const c of cmds) {
    if (c.type === "M") o += `m ${round(c.x)} ${round(c.y)} `;
    else if (c.type === "L") o += `l ${round(c.x)} ${round(c.y)} `;
    else if (c.type === "Q") o += `q ${round(c.x)} ${round(c.y)} ${round(c.x1)} ${round(c.y1)} `;
    else if (c.type === "C")
      o += `b ${round(c.x)} ${round(c.y)} ${round(c.x1)} ${round(c.y1)} ${round(c.x2)} ${round(c.y2)} `;
    else if (c.type === "Z") o += "z ";
  }
  glyphs[ch] = { ha: round(g.advanceWidth), x_min: 0, x_max: round(g.advanceWidth), o: o.trim() };
}

const out = {
  glyphs,
  familyName: "Fraunces",
  ascender: font.ascender,
  descender: font.descender,
  underlinePosition: -100,
  underlineThickness: 50,
  boundingBox: { yMin: font.descender, xMin: 0, yMax: font.ascender, xMax: upm },
  resolution: upm,
  original_font_information: {},
};
fs.mkdirSync("src/three/data", { recursive: true });
fs.writeFileSync("src/three/data/fraunces.typeface.json", JSON.stringify(out));
const H = glyphs["H"];
console.log("upm", upm, "glyphs", Object.keys(glyphs).length, "H:", H.ha, H.o.slice(0, 80));
console.log("size KB", (JSON.stringify(out).length / 1024).toFixed(0));
