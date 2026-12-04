(() => {
  "use strict";

  const LANGUAGE_KEY = "maguspace-language";
  const languageSelect = document.getElementById("authLanguage");

  const germanToEnglish = {
    "Sprache": "Language", "Willkommen zurück": "Welcome back", "Anmelden": "Sign in",
    "Öffne dein MaguSpace.": "Open your MaguSpace.", "Benutzername": "Username", "Passwort": "Password",
    "Weiter": "Continue", "Neu hier? Richte unten das erste Haushaltsprofil ein.": "New here? Set up the first household profile below.",
    "Ersteinrichtung öffnen": "Open first-time setup", "Ersteinrichtung": "First-time setup",
    "Erstelle dein Zuhause": "Create your home", "Füge den Familiennamen und das erste Administratorprofil hinzu.": "Add the family name and the first administrator profile.",
    "Familienname": "Family name", "Anzeigename": "Display name", "Einrichtungs-Schlüssel": "Setup key",
    "MaguSpace erstellen": "Create MaguSpace", "Zurück zur Anmeldung": "Back to sign in",
    "Dein Haushalt": "Your household", "Meine Familie": "My family", "Mitglied": "Member",
    "Administrator": "Administrator", "Bereiche": "Spaces", "Bereich erstellen": "Create a space",
    "Einstellungen": "Settings", "Abmelden": "Sign out", "Mein Zuhause": "My home", "Übersicht": "Overview",
    "Synchronisiert": "Synced", "Web-Tresor": "Web vault", "Notizen": "Notes", "Pinnwand": "Board",
    "Aufgaben": "Tasks", "Telefonbuch": "Phonebook", "Pause": "Pause", "Karte": "Map", "Personen": "People",
    "Farb-Labor": "Color Lab", "Alles griffbereit.": "Everything close at hand.", "Bereich anpassen": "Customize space",
    "Dein Bereich": "YOUR SPACE", "Guten Tag.": "Good day.", "Uhr & Datum": "Clock & date",
    "Deine lokale Zeit": "Your local time", "Schnellnotiz": "Quick note", "Notizen für später": "Notes for later",
    "WebVault": "Web vault", "Deine gespeicherten Links": "Your saved links", "Deine Spaces": "Your spaces",
    "Deine persönlichen Bereiche": "Your personal spaces", "Familien-Hub": "Family hub",
    "Gemeinsam organisiert": "Organized together", "Wetter": "Weather", "Aktuelles Wetter für deine Stadt": "Current weather for your city",
    "Awake-Log": "Awake log", "Dein täglicher Check-in": "Your daily check-in", "Verbindung": "Connection",
    "Internetstatus dieses Geräts": "This device's internet status", "Familien-Aufgaben": "Family tasks",
    "Offene Aufgaben im Überblick": "Open tasks at a glance", "Neueste Familiennachricht": "Latest family message",
    "Geteilte Familiennummern": "Shared family numbers", "Smart Home": "Smart home", "Noch nicht verfügbar": "Not available yet",
    "Relax-Hub": "Relax hub", "Eine kleine Pause für Kopf und Alltag": "A little break for your mind and day",
    "Deine Links": "Your links", "Gedanken festhalten": "Capture your thoughts", "Gemeinsam": "Together",
    "Wetter laden …": "Loading weather…", "Stadt in den Einstellungen festlegen": "Set a city in settings",
    "Dein Tages-Check-in": "Your daily check-in", "Wie bist du heute gestartet?": "How has your day started?",
    "Prüfe …": "Checking…", "Lade …": "Loading…", "Neueste Nachricht": "Latest message", "Geteilte Einträge": "Shared entries",
    "Zeit zum Durchatmen": "Time to take a breath", "Atemübungen und ruhige Einschlafbegleitung – ganz ohne Leistungsdruck.": "Breathing exercises and a calm wind-down, without pressure.",
    "Dein Status: Noch offen": "Your status: not set yet", "Wach": "Awake", "Schläft": "Asleep",
    "Offline": "Offline", "Online": "Online", "Eingeschränkt": "Limited connection", "Ort festlegen": "Set a location",
    "Wetter nicht verfügbar": "Weather unavailable",
    "YOUR HOUSEHOLD": "YOUR HOUSEHOLD", "A PLACE TO KEEP THINGS TOGETHER": "A PLACE TO KEEP THINGS TOGETHER",
    "WELCOME BACK": "WELCOME BACK", "FIRST-TIME SETUP": "FIRST-TIME SETUP",
    "Dein Space. Deine Regeln. Dein Überblick.": "Your space. Your pace. Your overview.",
    "Hallo,": "Hello,", "Space anpassen": "Customize space", "Space erstellen": "Create a space",
    "Noch kein Space vorhanden": "No space yet", "Erstelle deinen ersten Space.": "Create your first space.",
    "Ort einstellen ↗": "Set location ↗", "Eigenen Status ändern ↗": "Update your status ↗",
    "Aufgaben öffnen →": "Open tasks →", "Pinnwand öffnen →": "Open board →",
    "Telefonbuch öffnen →": "Open phonebook →", "Relax-Hub öffnen →": "Open Relax hub →",
    "WebVault öffnen": "Open web vault", "Notiz erstellen": "Create note", "Spaces ansehen": "View spaces",
    "Gedanken festhalten": "Capture your thoughts", "Öffnen": "Open",
    "Dein Status: Noch offen": "Your status: not set yet", "Dein Status: Wach": "Your status: Awake",
    "Dein Status: Schläft": "Your status: Asleep", "Setze deinen Status mit einem Check-in.": "Set your status with a check-in.",
    "Nicht verfügbar": "Unavailable", "Noch leer": "Nothing here yet",
    "Noch keine Familiennachrichten": "No family messages yet", "1 Aufgabe offen": "1 task open",
    "1 Aufgaben offen": "1 task open", "1 Nummer geteilt": "1 number shared",
    "Wetter laden …": "Loading weather…", "Lade Status …": "Loading status…",
    "Verbunden": "Connected", "Noch keine Nummern eingetragen.": "No numbers added yet.",
    "Setze deinen Status mit einem Check-in.": "Set your status with a check-in."
  };

  const englishToGerman = Object.fromEntries(Object.entries(germanToEnglish).map(([german, english]) => [english, german]));
  const dictionaries = { de: englishToGerman, en: germanToEnglish };

  function translateDynamic(text, language) {
    let match;
    if (language === "en") {
      if ((match = text.match(/^(\\d+) Aufgaben offen$/))) return `${match[1]} ${Number(match[1]) === 1 ? "task" : "tasks"} open`;
      if ((match = text.match(/^(\\d+) Nummern geteilt$/))) return `${match[1]} ${Number(match[1]) === 1 ? "number" : "numbers"} shared`;
      if ((match = text.match(/^Hallo, (.+)\\.$/))) return `Hello, ${match[1]}.`;
    } else {
      if ((match = text.match(/^(\\d+) tasks? open$/))) return `${match[1]} ${Number(match[1]) === 1 ? "Aufgabe" : "Aufgaben"} offen`;
      if ((match = text.match(/^(\\d+) numbers? shared$/))) return `${match[1]} ${Number(match[1]) === 1 ? "Nummer" : "Nummern"} geteilt`;
      if ((match = text.match(/^Hello, (.+)\\.$/))) return `Hallo, ${match[1]}.`;
    }
    return "";
  }

  function translateTextNode(node, language) {
    const original = node.nodeValue;
    const trimmed = original.trim();
    const translation = translateDynamic(trimmed, language) || dictionaries[language][trimmed];
    if (!translation || translation === trimmed) return;
    const start = original.length - original.trimStart().length;
    const end = original.length - original.trimEnd().length;
    node.nodeValue = `${original.slice(0, start)}${translation}${end ? original.slice(-end) : ""}`;
  }

  function translateElement(element, language) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) translateTextNode(walker.currentNode, language);
    for (const attribute of ["placeholder", "title", "aria-label"]) {
      const value = element.getAttribute(attribute);
      if (value && dictionaries[language][value]) element.setAttribute(attribute, dictionaries[language][value]);
    }
  }

  function setLanguage(language) {
    const selected = language === "de" ? "de" : "en";
    document.documentElement.lang = selected;
    try { localStorage.setItem(LANGUAGE_KEY, selected); } catch {}
    if (languageSelect) languageSelect.value = selected;
    translateElement(document.body, selected);
    window.dispatchEvent(new Event("maguspace:languagechange"));
  }

  let savedLanguage = "en";
  try { savedLanguage = localStorage.getItem(LANGUAGE_KEY) || "en"; } catch {}
  setLanguage(savedLanguage || languageSelect?.value || "en");
  languageSelect?.addEventListener("change", () => setLanguage(languageSelect.value));

  // Firefox-safe: only translate newly added nodes. CharacterData mutation loops can lock up browsers.
  const observer = new MutationObserver(records => {
    const language = document.documentElement.lang === "de" ? "de" : "en";
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node.nodeType === Node.TEXT_NODE) translateTextNode(node, language);
        else if (node.nodeType === Node.ELEMENT_NODE) translateElement(node, language);
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
})();
