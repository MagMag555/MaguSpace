(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const method = $("method"), url = $("url"), headers = $("headers"), body = $("body");
  const send = $("send"), output = $("response"), meta = $("responseMeta");
  method.addEventListener("change", () => { body.disabled = ["GET","HEAD"].includes(method.value); if (body.disabled) body.value = ""; });
  send.addEventListener("click", runRequest);
  async function runRequest() {
    let target;
    try {
      target = new URL(url.value.trim());
      if (!["http:","https:"].includes(target.protocol)) throw new Error("Nur HTTP- und HTTPS-Adressen sind erlaubt.");
    } catch (error) { MaguExtension.toast(error.message || "Bitte eine gültige URL eingeben."); return; }
    const requestHeaders = {};
    for (const line of headers.value.split(/\r?\n/)) {
      if (!line.trim()) continue;
      const split = line.indexOf(":");
      if (split < 1) { MaguExtension.toast("Header bitte als Name: Wert eingeben."); return; }
      const name = line.slice(0, split).trim(), value = line.slice(split + 1).trim();
      if (!/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(name)) { MaguExtension.toast("Ungültiger Header-Name."); return; }
      requestHeaders[name] = value;
    }
    const options = { method: method.value, headers: requestHeaders, credentials: "omit", redirect: "follow", cache: "no-store" };
    if (!["GET","HEAD"].includes(options.method) && body.value) {
      options.body = body.value;
      if (!Object.keys(requestHeaders).some(key => key.toLowerCase() === "content-type")) {
        try { JSON.parse(body.value); options.headers["Content-Type"] = "application/json"; }
        catch { options.headers["Content-Type"] = "text/plain;charset=UTF-8"; }
      }
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    options.signal = controller.signal;
    send.disabled = true; send.textContent = "Läuft …";
    output.textContent = "Anfrage wird gesendet …"; meta.textContent = "Max. 30 Sekunden";
    const started = performance.now();
    try {
      const response = await fetch(target.href, options);
      const text = options.method === "HEAD" ? "" : await response.text();
      const elapsed = Math.round(performance.now() - started);
      const contentType = response.headers.get("content-type") || "unbekannt";
      let display = text;
      if (contentType.includes("json")) { try { display = JSON.stringify(JSON.parse(text), null, 2); } catch {} }
      if (display.length > 100000) display = display.slice(0, 100000) + "\n\n… Ausgabe nach 100.000 Zeichen gekürzt.";
      output.textContent = display || "(Leere Antwort)";
      meta.textContent = response.status + " " + response.statusText + " · " + elapsed + " ms · " + contentType;
      meta.dataset.ok = String(response.ok);
    } catch (error) {
      const elapsed = Math.round(performance.now() - started);
      output.textContent = error.name === "AbortError" ? "Zeitüberschreitung nach 30 Sekunden." : error.message + "\n\nMögliche Ursache: CORS, Netzwerkfehler oder nicht erreichbarer Server.";
      meta.textContent = "Fehler · " + elapsed + " ms";
      meta.dataset.ok = "false";
    } finally {
      clearTimeout(timeout); send.disabled = false; send.textContent = "Senden ↗";
    }
  }
})();