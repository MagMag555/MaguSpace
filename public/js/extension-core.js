(() => {
  "use strict";
  document.documentElement.dataset.extension = "true";
  fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" })
    .then(response => { if (!response.ok) window.location.replace("/"); })
    .catch(() => { window.location.replace("/"); });
  window.MaguExtension = {
    escape(value) {
      return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
      })[char]);
    },
    toast(message) {
      let node = document.querySelector(".extension-toast");
      if (!node) { node = document.createElement("div"); node.className = "extension-toast"; node.setAttribute("role","status"); document.body.append(node); }
      node.textContent = message;
      node.classList.add("visible");
      clearTimeout(node._timer);
      node._timer = setTimeout(() => node.classList.remove("visible"), 2600);
    },
    async copy(value) {
      try { await navigator.clipboard.writeText(String(value)); this.toast("In die Zwischenablage kopiert."); }
      catch { this.toast("Kopieren ist in diesem Browser nicht verfügbar."); }
    }
  };
})();