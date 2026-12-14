import fs from "node:fs";
import { build } from "vite";
const { output } = await build({
  configFile: false,
  base: "./",
  build: {
    write: false,
    modulePreload: false,
    chunkSizeWarningLimit: 800,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
const data = (name, mime) =>
  "data:" +
  mime +
  ";base64," +
  fs.readFileSync("public/" + name).toString("base64");
let html = fs.readFileSync("index.html", "utf8");
let css = output.find((o) => o.fileName.endsWith(".css")).source;
let js = output.find((o) => o.type === "chunk").code;
for (let name of [
  "range.jpg",
  "heroes.png",
  "port.png",
  "blade.png",
  "kit.glb",
  "mark.svg",
]) {
  let url = data(
    name,
    name.endsWith("jpg")
      ? "image/jpeg"
      : name.endsWith("png")
        ? "image/png"
        : name.endsWith("svg")
          ? "image/svg+xml"
          : "model/gltf-binary",
  );
  css = css.replaceAll("../" + name, url);
  js = js.replaceAll("./" + name, url);
}
let script =
  "<style>" +
  css +
  '</style><script type="module">' +
  js.replaceAll("</script", "<\\/script") +
  "</script>";
html = html.replace(/<script.*?<\/script>/, () => script);
fs.writeFileSync(
  "ZERO-PROTOCOL.html",
  html.replace(
    "</html>",
    () =>
      "<!--\n" +
      fs.readFileSync("public/NOTICE.txt", "utf8") +
      fs.readFileSync("public/CANNON.txt", "utf8") +
      "\n--></html>",
  ),
);
