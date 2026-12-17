// Abre o cierra la app cifrada. La contraseña no se guarda en ningún archivo.
//   node cifrar.js abrir  CONTRASEÑA            -> index.html  => app.html (legible, NO subirlo)
//   node cifrar.js cerrar CONTRASEÑA app.html   -> app.html    => index.html (cifrado)
const fs = require("fs"), crypto = require("crypto");
const [accion, clave, origen = "app.html"] = process.argv.slice(2);
const ITER = 600000;
const PAGINA = "<!DOCTYPE html>\n<html lang=\"es\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n<title>Roma y París</title>\n<meta name=\"robots\" content=\"noindex, nofollow\">\n<meta name=\"theme-color\" content=\"#e8e9e6\">\n<link rel=\"manifest\" href=\"manifest.webmanifest\">\n<link rel=\"apple-touch-icon\" href=\"icon-180.png\">\n<meta name=\"apple-mobile-web-app-capable\" content=\"yes\">\n<meta name=\"apple-mobile-web-app-title\" content=\"Viaje\">\n<link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Marcellus&display=swap\">\n<style>\n*{box-sizing:border-box}\nbody{margin:0;min-height:100vh;display:grid;place-items:center;padding:1.2rem;background:#e8e9e6;color:#232328;font:1rem/1.5 \"Atkinson Hyperlegible\",system-ui,sans-serif}\nform{width:100%;max-width:20rem;text-align:center}\nh1{font:400 2.9rem/1.1 Marcellus,serif;letter-spacing:.18em;margin:0;padding:.6rem 0 .6rem .18em;background:#f4f2ec;border:1px solid #d3d1ca;outline:4px solid #f4f2ec;box-shadow:0 0 0 5px #d3d1ca}\nlabel{display:block;margin:1.8rem 0 .5rem}\ninput,button{width:100%;font:inherit;border-radius:.55rem;min-height:3.1rem}\ninput{font-size:1.6rem;text-align:center;letter-spacing:.3em;border:1.5px solid #d3d1ca;background:#fcfcf9;color:inherit}\nbutton{margin-top:.6rem;border:0;background:#1d4a7e;color:#fff;font-weight:700}\ninput:focus-visible,button:focus-visible{outline:3px solid #c9831a;outline-offset:2px}\np{min-height:1.5rem;color:#9d2f27;margin:.6rem 0 0}\n</style>\n</head>\n<body>\n<form id=\"f\">\n  <h1>ROMA<br>PARÍS</h1>\n  <label for=\"c\">Escribid la contraseña</label>\n  <input id=\"c\" type=\"password\" autocomplete=\"off\" autocapitalize=\"off\" autocorrect=\"off\" spellcheck=\"false\" required>\n  <button type=\"submit\">Entrar</button>\n  <p id=\"m\" role=\"alert\"></p>\n</form>\n<script>\n(()=>{\n\"use strict\";\nconst DATA=\"__DATA__\";\nconst f=document.getElementById(\"f\"), c=document.getElementById(\"c\"), m=document.getElementById(\"m\");\nlet busy=false;\nasync function open_(){\n  if(busy||!c.value) return;\n  busy=true; m.textContent=\"\";\n  try{\n    const b=Uint8Array.from(atob(DATA),x=>x.charCodeAt(0));\n    const base=await crypto.subtle.importKey(\"raw\",new TextEncoder().encode(c.value),\"PBKDF2\",false,[\"deriveKey\"]);\n    const key=await crypto.subtle.deriveKey({name:\"PBKDF2\",hash:\"SHA-256\",salt:b.slice(0,16),iterations:600000},base,{name:\"AES-GCM\",length:256},false,[\"decrypt\"]);\n    const html=new TextDecoder().decode(await crypto.subtle.decrypt({name:\"AES-GCM\",iv:b.slice(16,28)},key,b.slice(28)));\n    document.open(); document.write(html); document.close();\n    /* Si la app lleva un rato cerrada, vuelve a pedir la contraseña. */\n    let since=0;\n    document.addEventListener(\"visibilitychange\",()=>{\n      if(document.hidden) since=Date.now();\n      else if(since&&Date.now()-since>5*60000) location.reload();\n    });\n  }catch(e){ m.textContent=\"Contraseña incorrecta.\"; c.value=\"\"; c.focus(); busy=false; }\n}\nf.addEventListener(\"submit\",e=>{ e.preventDefault(); open_(); });\nif(\"serviceWorker\" in navigator && location.protocol===\"https:\") navigator.serviceWorker.register(\"sw.js\").catch(()=>{});\n})();\n</script>\n</body>\n</html>\n";
const derivar = sal => crypto.pbkdf2Sync(clave, sal, ITER, 32, "sha256");

if (!clave || !["abrir", "cerrar"].includes(accion)) {
  console.log("Uso: node cifrar.js abrir|cerrar CONTRASEÑA [app.html]"); process.exit(1);
}
if (accion === "abrir") {
  const b = Buffer.from(fs.readFileSync("index.html", "utf8").match(/const DATA="([^"]+)"/)[1], "base64");
  const d = crypto.createDecipheriv("aes-256-gcm", derivar(b.subarray(0, 16)), b.subarray(16, 28));
  d.setAuthTag(b.subarray(-16));
  fs.writeFileSync("app.html", Buffer.concat([d.update(b.subarray(28, -16)), d.final()]));
  console.log("Creado app.html");
} else {
  const sal = crypto.randomBytes(16), iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", derivar(sal), iv);
  const data = Buffer.concat([sal, iv, c.update(fs.readFileSync(origen)), c.final(), c.getAuthTag()]).toString("base64");
  fs.writeFileSync("index.html", PAGINA.replace("__DATA__", () => data));
  console.log("Creado index.html cifrado");
}
