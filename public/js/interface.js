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
    "DEIN HAUSHALT": "YOUR HOUSEHOLD", "EIN ORT, AN DEM ALLES ZUSAMMENKOMMT": "A PLACE TO KEEP THINGS TOGETHER",
    "WILLKOMMEN ZURÜCK": "WELCOME BACK", "ERSTEINRICHTUNG": "FIRST-TIME SETUP",
    "Dein Space. Deine Regeln. Dein Überblick.": "Your space. Your pace. Your overview.",
    "Hallo,": "Hello,", "Space anpassen": "Customize space", "Space erstellen": "Create a space",
    "Noch kein Space vorhanden": "No space yet", "Erstelle deinen ersten Space.": "Create your first space.",
    "Ort einstellen ↗": "Set location ↗", "Eigenen Status ändern ↗": "Update your status ↗",
    "Aufgaben öffnen →": "Open tasks →", "Pinnwand öffnen →": "Open board →",
    "Telefonbuch öffnen →": "Open phonebook →", "Relax-Hub öffnen →": "Open Relax hub →",
    "WebVault öffnen": "Open web vault", "Notiz erstellen": "Create note", "Spaces ansehen": "View spaces",
    "Gedanken festhalten": "Capture your thoughts", "Öffnen": "Open",
    "Dein Status: Schläft": "Your status: Asleep", "Setze deinen Status mit einem Check-in.": "Set your status with a check-in.",
    "Nicht verfügbar": "Unavailable", "Noch leer": "Nothing here yet",
    "Noch keine Familiennachrichten": "No family messages yet", "1 Aufgabe offen": "1 task open",
    "1 Nummer geteilt": "1 number shared",
    "Verbunden": "Connected", "Noch keine Nummern eingetragen.": "No numbers added yet.",

  };

  Object.assign(germanToEnglish, {
    "Dein Zuhause,": "Your home,", "an einem Ort.": "in one space.",
    "Notizen, Pläne, Lesezeichen, Familienmomente und oft genutzte Werkzeuge – nah und leicht auffindbar.": "Notes, plans, bookmarks, family moments, and the tools you reach for often—kept close and easy to find.",
    "Heute": "Today", "Guten Morgen.": "Good morning.", "Als Nächstes": "Next up", "Einkauf am Sonntag": "Sunday groceries",
    "Familie": "Family", "4 Personen": "4 people", "Dein Benutzername": "Your username", "Dein Passwort": "Your password",
    "Zum Beispiel: Familie Müller": "For example, the Martins", "Dein Name": "Your name", "Mindestens 10 Zeichen": "At least 10 characters",
    "Cloudflare-Schlüssel": "Cloudflare secret", "Menü öffnen": "Open menu", "Menü schließen": "Close menu",
    "Profil öffnen": "Open profile", "Anmelden": "Sign in", "Übersicht": "Dashboard",
    "Dein Profil": "Your profile", "Anzeigename, Avatar und Profilfarbe": "Display name, avatar, and profile color",
    "Profil bearbeiten": "Edit profile", "Wallpaper": "Wallpaper", "Hintergrund für diesen Space": "Background for this space",
    "Widgets": "Widgets", "Auswahl und Reihenfolge": "Selection and order", "Nur für mich": "Only for me",
    "Familienstatus heute": "Family status today", "Schlaf": "Sleep", "Stimmung": "Mood", "(nur für dich)": "(private)",
    "Setze deinen Status mit einem Check-in.": "Set your status with a check-in.",
    "Dein WebVault ist noch leer.": "Your web vault is empty.", "Speichere deinen ersten Link.": "Save your first link.",
    "Deine gespeicherten Webseiten und Fundstücke.": "Your saved websites and finds.",
    "Lade deine Sammlung …": "Loading your collection…", "Lade Notizen …": "Loading notes…",
    "Deine Gedanken und Ideen.": "Your thoughts and ideas.", "Noch keine Notizen.": "No notes yet.",
    "Halte deine Gedanken fest.": "Capture your thoughts.", "Diese Notiz wirklich endgültig löschen?": "Permanently delete this note?",
    "Notiz gelöscht": "Note deleted", "Verwalte die Profile in eurem Familien-Hub.": "Manage profiles in your family hub.",
    "Benutzer anlegen": "Add a person", "Lade Benutzer …": "Loading people…", "Keine aktiven Benutzer.": "No active users.",
    "Du": "You", "Benutzer entfernt": "Person removed",
    "Nachrichten und wichtige Infos für alle.": "Messages and important information for everyone.",
    "Lade Pinnwand …": "Loading board…", "Noch keine Nachrichten. Erstelle den ersten Eintrag.": "No messages yet. Create the first one.",
    "Diesen Pinnwand-Beitrag wirklich entfernen?": "Delete this board post?",
    "Nachricht an die Familie": "Message to the family", "Titel": "Title", "Nachricht": "Message",
    "Familienabend": "Family evening", "Was sollen alle wissen?": "What should everyone know?",
    "Alle aktiven Familienmitglieder können diese Nachricht sehen.": "All active family members can see this message.",
    "Veröffentlichen": "Publish", "Nachricht veröffentlicht": "Message published",
    "Eine gemeinsame Liste für alles, was ansteht.": "A shared list for everything that needs doing.",
    "Lade Aufgaben …": "Loading tasks…", "Alles erledigt – oder noch nichts geplant.": "All done—or nothing planned yet.",
    "Diese Aufgabe wirklich entfernen?": "Delete this task?", "Status ändern": "Change status",
    "Von": "By", "entferntem Mitglied": "removed member", "Familienmitglied": "family member",
    "Familien-Telefonbuch": "Family phonebook", "Telefonnummern, die eure Familie miteinander teilen möchte.": "Phone numbers your family wants to share.",
    "Lade Telefonbuch …": "Loading phonebook…", "Noch keine Nummern eingetragen.": "No phone numbers added yet.",
    "Füge deine Nummer hinzu, wenn du sie mit deiner Familie teilen möchtest.": "Add your number if you want to share it with your family.",
    "Anrufen": "Call", "Bearbeiten": "Edit", "Entfernen": "Remove",
    "Meine Nummer bearbeiten": "Edit my number", "Meine Nummer": "My number",
    "Deine Telefonnummer aus dem Familien-Telefonbuch entfernen?": "Remove your number from the family phonebook?",
    "Meine Telefonnummer bearbeiten": "Edit my phone number", "Meine Telefonnummer eintragen": "Add my phone number",
    "Deine Nummer wird nur angemeldeten Mitgliedern deiner Familie angezeigt. Trage sie nur ein, wenn du sie mit ihnen teilen möchtest.": "Your number is visible only to signed-in family members. Add it only if you want to share it with them.",
    "Telefonnummer": "Phone number", "Telefonnummer gespeichert": "Phone number saved",
    "Telefonnummer entfernt": "Phone number removed", "Neue Familien-Aufgabe": "New family task",
    "Aufgabe": "Task", "Einkauf erledigen": "Do the shopping", "Hinzufügen": "Add",
    "Aufgabe hinzugefügt": "Task added", "Aufgabe entfernt": "Task removed",
    "Ein ruhiger Ort für eine kleine Pause – ohne Ziele, Druck oder Bewertung.": "A quiet place for a short break, without goals, pressure, or judgment.",
    "Sanftes Atmen": "Gentle breathing", "Atme bequem durch die Nase ein und langsam wieder aus. Kein Luftanhalten und nichts erzwingen.": "Breathe in comfortably through your nose and exhale slowly. Do not hold your breath or force anything.",
    "Wenn es angenehm ist: etwa 4 Sekunden ein, 6 Sekunden aus. Atme jederzeit in deinem natürlichen Tempo.": "If it feels comfortable, breathe in for about 4 seconds and out for 6. Keep your natural pace at any time.",
    "Übung starten": "Start exercise", "Zurücksetzen": "Reset", "Bereit?": "Ready?",
    "Einatmen": "Breathe in", "Ausatmen": "Breathe out", "Gut gemacht": "Well done", "Pausieren": "Pause",
    "Eine kleine Einschlafbegleitung, wenn du schlafen möchtest, aber noch nicht zur Ruhe kommst.": "A gentle sleep aid for when you want to sleep but have not settled down yet.",
    "Mach es dir bequem. Lass Stirn, Schultern und Hände locker. Dein Atem darf ganz natürlich kommen und gehen.": "Get comfortable. Relax your forehead, shoulders, and hands. Let your breath come and go naturally.",
    "Kleiner Hinweis: Wenn dir beim Atmen unwohl oder schwindelig wird, beende die Übung und atme ganz normal weiter. Du musst nicht einschlafen – Ausruhen zählt auch.": "If breathing feels uncomfortable or makes you dizzy, stop the exercise and breathe normally. You do not have to fall asleep; resting counts too.",
    "Die zwei Minuten sind vorbei. Du kannst noch einen Moment ruhig sitzen bleiben.": "The two minutes are over. You can sit quietly for a little longer.",
    "Wenn du magst, lass den Tag für einen Moment los. Du musst nichts lösen und nichts erzwingen.": "If you like, let go of the day for a moment. You do not have to solve or force anything.",
    "Der Ruhemodus ist vorbei. Wenn du noch wach bist, bleib einfach bequem liegen und lass den Schlaf kommen, wenn er kommt.": "The wind-down is over. If you are still awake, stay comfortable and let sleep come when it comes.",
    "Lass den Tag für einen Moment los. Du musst nichts lösen und nichts erzwingen. Dein Atem darf ganz natürlich kommen und gehen.": "Let go of the day for a moment. You do not have to solve or force anything. Let your breath come and go naturally.",
    "Mach es dir bequem. Lass Stirn, Schultern und Hände locker. Dein Atem darf ganz natürlich kommen und gehen.": "Get comfortable. Relax your forehead, shoulders, and hands. Let your breath come and go naturally.",
    "Einstellungen": "Settings", "Gestalte deinen Space bis ins Detail.": "Make your space your own.",
    "Wetter-Ort festlegen": "Set weather location", "z. B. Weißenfels": "e.g. Berlin", "Ort speichern": "Save location",
    "Dein Wach-/Schlafstatus ist für alle Familienmitglieder sichtbar. Schlafqualität, Stimmung und Notiz bleiben privat.": "Your awake/asleep status is visible to family members. Sleep quality, mood, and notes stay private.",
    "Ab dieser Uhrzeit wird dein Status automatisch auf „Schläft“ gesetzt. Leer lassen, um die Automatik auszuschalten. Du kannst deinen Status jederzeit manuell ändern.": "Your status will automatically switch to asleep at this time. Leave it empty to turn this off. You can change your status at any time.",
    "Status und Schlafenszeit gespeichert": "Status and bedtime saved", "Notiz bearbeiten": "Edit note",
    "Neue Notiz": "New note", "Notiz speichern": "Save note", "Notiz gespeichert": "Note saved",
    "Profil speichern": "Save profile", "Profil gespeichert": "Profile saved", "Dein Profil bearbeiten": "Edit your profile",
    "Farbe gespeichert.": "Color saved.", "Kontrast zu niedrig": "Contrast is too low",
    "WCAG AA für normalen Text erfüllt": "Meets WCAG AA for normal text", "Nur für großen Text ausreichend": "Sufficient for large text only",
    "HTTP-Requests erstellen, senden und Antworten analysieren.": "Create HTTP requests, send them, and analyze responses.",
    "HTTP-Methode": "HTTP method", "Senden": "Send", "Header": "Headers", "Body": "Body",
    "Hinweis: Browser-CORS-Regeln gelten weiterhin. Zugangsdaten werden nicht gespeichert oder an MaguSpace übertragen.": "Note: Browser CORS rules still apply. Credentials are not saved or sent to MaguSpace.",
    "Noch keine Anfrage": "No request yet", "Die Antwort erscheint hier.": "The response will appear here.",
    "Requests werden direkt von deinem Browser an den angegebenen Server gesendet. Verwende nur APIs, denen du vertraust.": "Requests are sent directly from your browser to the server you specify. Use only APIs you trust.",
    "Bitte eine gültige URL eingeben.": "Enter a valid URL.", "Header bitte als Name: Wert eingeben.": "Enter headers as Name: Value.",
    "Ungültiger Header-Name.": "Invalid header name.", "Läuft …": "Sending…", "Anfrage wird gesendet …": "Sending request…",
    "Leere Antwort": "Empty response", "Zeitüberschreitung nach 30 Sekunden.": "Request timed out after 30 seconds.",
    "Mögliche Ursache: CORS, Netzwerkfehler oder nicht erreichbarer Server.": "Possible cause: CORS, a network error, or an unreachable server.",
    "Fehler": "Error", "Farben erkunden, Paletten zusammenstellen und Kontraste prüfen.": "Explore colors, build palettes, and check contrast.",
    "Farbe bearbeiten": "Edit color", "Farbe auswählen": "Choose a color", "HEX kopieren": "Copy HEX",
    "Kontrastprüfung": "Contrast check", "Beispieltext": "Sample text", "Lesbarkeit direkt prüfen": "Check readability",
    "Textfarbe": "Text color", "Hintergrund": "Background", "Zur Palette hinzufügen": "Add to palette",
    "Zufallsfarbe": "Random color", "Deine Palette": "Your palette", "Palette leeren": "Clear palette",
    "Deine Palette bleibt lokal in diesem Browser gespeichert.": "Your palette stays in this browser.",
    "Bitte einen gültigen 6-stelligen HEX-Wert eingeben.": "Enter a valid 6-digit HEX value.",
    "Noch keine Farben gespeichert.": "No colors saved yet.", "Kontrast ist zu niedrig": "Contrast is too low",
    "Audiodateien lokal bearbeiten, verbinden und als WAV exportieren.": "Edit and combine audio files locally, then export them as WAV.",
    "Audiodateien": "Audio files", "Dateien auswählen": "Choose files",
    "Mehrere Dateien möglich · Verarbeitung bleibt auf deinem Gerät": "Multiple files supported · processing stays on your device",
    "Noch keine Audiodateien geladen.": "No audio files loaded yet.", "Start (Sekunden)": "Start (seconds)",
    "Ende (Sekunden)": "End (seconds)", "Lautstärke": "Volume",
    "Auswahl anhören": "Preview selection", "Verbinden / Zuschneiden & WAV exportieren": "Combine / trim & export WAV",
    "Wähle eine oder mehrere Audiodateien aus.": "Choose one or more audio files.",
    "Unterstützte Formate hängen vom Browser ab. Export erfolgt als unkomprimiertes WAV; Originaldateien werden nicht verändert.": "Supported formats depend on your browser. Export is uncompressed WAV; original files are not changed.",
    "Bitte maximal 10 Dateien gleichzeitig auswählen.": "Choose up to 10 files at a time.",
    "Die Gesamtauswahl darf höchstens 100 MB groß sein.": "The total selection must be 100 MB or less.",
    "Bitte nur Audiodateien auswählen.": "Choose audio files only.",
    "In die Zwischenablage kopiert.": "Copied to clipboard.", "Kopieren ist in diesem Browser nicht verfügbar.": "Copying is not available in this browser.",
    "Diese Funktion ist in diesem Browser nicht verfügbar.": "This feature is not available in this browser.",
    "OpenStreetMap": "OpenStreetMap",
    "Eigenes Bild": "Custom image", "Unschärfe": "Blur", "Wallpaper speichern": "Save wallpaper",
    "Eigenes Bild entfernen": "Remove custom image", "Vorschau bereit. Speichere, um das Bild für diesen Space zu übernehmen.": "Preview ready. Save to use this image in this space.",
    "Bitte zuerst ein eigenes Bild auswählen.": "Choose a custom image first.", "Das Bild konnte nicht vorbereitet werden.": "The image could not be prepared.",
    "Eigenes Wallpaper entfernt. Der gewählte Stil bleibt aktiv.": "Custom wallpaper removed. The selected style is still active.",
    "Assistent anzeigen": "Show assistant", "Charakter": "Personality",
    "freundlich, ruhig und hilfreich; antworte kurz und verständlich": "friendly, calm, and helpful; answer briefly and clearly",
    "Online-Recherche": "Online search", "Antworten vorlesen": "Read answers aloud",
    "Spracheingabe wird in diesem Browser nicht unterstützt.": "Voice input is not supported in this browser.",
    "Mikrofonzugriff oder Spracheingabe ist nicht verfügbar.": "Microphone access or voice input is unavailable.",
    "Die Anfrage hat zu lange gedauert. Bitte versuche es noch einmal mit einer kürzeren Frage.": "The request timed out. Try again with a shorter question.",
    "Stadt nicht gefunden": "City not found", "Server nicht erreichbar": "Server unreachable",
    "Dieses Gerät meldet keine Netzwerkverbindung.": "This device reports no network connection.",
    "MaguSpace-Server ist erreichbar.": "MaguSpace server is reachable.",
    "Netzwerk vorhanden, MaguSpace-Server nicht erreichbar.": "Network is available, but the MaguSpace server cannot be reached.",
    "Datum": "Date", "Uhr": "Clock", "Abbrechen": "Cancel", "Bild auswählen": "Choose image",
    "Foto-Wallpaper": "Photo wallpaper", "Vorschau": "Preview",
    "Farbe kopieren": "Copy color", "Zufällig": "Random", "Privat": "Private",
    "Keine Nummern geteilt": "No numbers shared", "Space bearbeiten": "Edit space", "Ziehen zum Verschieben": "Drag to reorder",
    "Deine Spaces findest du links.": "Your spaces are listed on the left.",
  });

  Object.assign(germanToEnglish, {
    "Übersicht": "Dashboard", "FAMILIENBEREICH": "FAMILY SPACE", "PERSÖNLICHER BEREICH": "PERSONAL SPACE",
    "Familien-Hub erstellt!": "Family hub created!", "Abgemeldet": "Signed out",
    "Widget-Reihenfolge gespeichert": "Widget order saved", "Dein Profil": "Your profile",
    "Ungültige Serverantwort": "Invalid server response", "Lade Wetter …": "Loading weather…",
    "Bewölkt": "Cloudy", "Noch kein Status": "No status yet",
    "Dein Benutzername": "Your username", "Dein Passwort": "Your password",
    "Fehler": "Error", "Offline": "Offline", "Online": "Online",
    "OpenStreetMap": "OpenStreetMap", "ColorLab · MaguSpace": "ColorLab · MaguSpace"
  });

  Object.assign(germanToEnglish, {
    "Ohne Wallpaper": "No wallpaper", "Speichern fehlgeschlagen.": "Save failed.",
    "Wallpaper für diesen Space gespeichert.": "Wallpaper saved for this space.",
    "Entfernen fehlgeschlagen.": "Removal failed.", "Einstellungen konnten nicht gespeichert werden.": "Settings could not be saved.",
    "Status konnten nicht geladen werden.": "Status could not be loaded.",
    "Standort ist nicht verfügbar.": "Location is unavailable.",
    "Standortzugriff wurde nicht erteilt.": "Location access was not granted.",
    "Schließen": "Close", "AI-Anfrage fehlgeschlagen.": "The AI request failed.",
    "Ich habe gerade keine Antwort.": "I do not have an answer right now.",
    "Lokaler Speicher ist nicht verfügbar.": "Local storage is unavailable.",
    "Ort entfernen": "Remove location", "Status teilen": "Share status",
    "Karte konnte nicht geladen werden.": "The map could not be loaded.",
    "Bitte eine Bilddatei auswählen.": "Choose an image file.",
    "Das Bild konnte nicht hochgeladen werden.": "The image could not be uploaded."
  });

  Object.assign(germanToEnglish, {
    "Benutzer": "People", "Entferntes Mitglied": "Removed member",
    "Meine Nummer bearbeiten": "Edit my number", "Meine Nummer": "My number",
    "Speichern": "Save", "z. B. Einkauf erledigen": "e.g. Do the shopping",
    "Link speichern": "Save link", "Link gespeichert": "Link saved",
    "Benutzer erstellen": "Add person", "Benutzer angelegt": "Person added",
    "Space entfernen": "Remove space"
  });

  Object.assign(germanToEnglish, {
    "Arbeitsbereich": "Workspace",
    "Bereiche des Arbeitsbereichs": "Workspace sections",
    "MaguSpace Startseite": "MaguSpace home",
    "MaguSpace-Werkzeuge": "MaguSpace Module",
    "MAGUSPACE · ENTWICKLERWERKZEUGE": "MAGUSPACE · DEVELOPER TOOLS",
    "MAGUSPACE · DESIGNWERKZEUGE": "MAGUSPACE · DESIGN TOOLS",
    "MAGUSPACE · MEDIENWERKZEUGE": "MAGUSPACE · MEDIA TOOLS",
    "Audio-Studio": "Audio Studio",
    "Anfrage": "Request",
    "Antwort": "Response",
    "HEX-Farbwert": "HEX color value"
  });

  const englishToGerman = Object.fromEntries(Object.entries(germanToEnglish).map(([german, english]) => [english, german]));
  englishToGerman["Overview"] = "Übersicht";
  Object.assign(englishToGerman, {
    "Language": "Sprache",
    "MaguSpace home": "MaguSpace-Startseite",
    "Workspace sections": "Bereiche des Arbeitsbereichs",
    "For example, The Martins": "Zum Beispiel: Familie Müller",
    "username": "Benutzername",
    "Workspace": "Arbeitsbereich",
    "MAGUSPACE · DEVELOPER TOOLS": "MAGUSPACE · ENTWICKLERWERKZEUGE",
    "MAGUSPACE · DESIGN TOOLS": "MAGUSPACE · DESIGNWERKZEUGE",
    "MAGUSPACE · MEDIA TOOLS": "MAGUSPACE · MEDIENWERKZEUGE",
    "MaguSpace Module": "MaguSpace-Werkzeuge",
    "Audio Studio": "Audio-Studio",
    "Request": "Anfrage",
    "Response": "Antwort"
  });
  const dictionaries = { de: englishToGerman, en: germanToEnglish };

  function translateDynamic(text, language) {
    let match;
    if (language === "en") {
      if ((match = text.match(/^Space (.+) entfernen$/))) return "Remove space " + match[1];
      if ((match = text.match(/^(\d+) Aufgaben offen$/))) return match[1] + (Number(match[1]) === 1 ? " task open" : " tasks open");
      if ((match = text.match(/^(\d+) Nummern geteilt$/))) return match[1] + (Number(match[1]) === 1 ? " number shared" : " numbers shared");
      if ((match = text.match(/^Hallo, (.+)\.$/))) return "Hello, " + match[1] + ".";
      if ((match = text.match(/^Von (.+) · (.+)$/))) return "By " + match[1] + " · " + match[2];
      if ((match = text.match(/^Schlaf (\d+)\/5 · Stimmung (\d+)\/5 \(nur für dich\)$/))) return "Sleep " + match[1] + "/5 · Mood " + match[2] + "/5 (private)";
      if ((match = text.match(/^Fehler (.+)$/))) return "Error " + match[1];
      if ((match = text.match(/^(.+) · (Klar|Bewölkt|Nebel|Regen|Schnee|Gewitter) · gefühlt ([-+]?\d+) °C · Wind (\d+) km\/h$/))) {
        const labels = {Klar:"Clear",Bewölkt:"Cloudy",Nebel:"Fog",Regen:"Rain",Schnee:"Snow",Gewitter:"Thunderstorm"};
        return match[1] + " · " + labels[match[2]] + " · feels like " + match[3] + " °C · wind " + match[4] + " km/h";
      }
    } else {
      if ((match = text.match(/^Remove space (.+)$/))) return "Space " + match[1] + " entfernen";
      if ((match = text.match(/^(\d+) tasks? open$/))) return match[1] + (Number(match[1]) === 1 ? " Aufgabe offen" : " Aufgaben offen");
      if ((match = text.match(/^(\d+) numbers? shared$/))) return match[1] + (Number(match[1]) === 1 ? " Nummer geteilt" : " Nummern geteilt");
      if ((match = text.match(/^Hello, (.+)\.$/))) return "Hallo, " + match[1] + ".";
      if ((match = text.match(/^By (.+) · (.+)$/))) return "Von " + match[1] + " · " + match[2];
      if ((match = text.match(/^Sleep (\d+)\/5 · Mood (\d+)\/5 \(private\)$/))) return "Schlaf " + match[1] + "/5 · Stimmung " + match[2] + "/5 (nur für dich)";
      if ((match = text.match(/^Error (.+)$/))) return "Fehler " + match[1];
    }
    return "";
  }

  function translateDecorated(text, language) {
    const leading = text.match(/^\s*/)?.[0] || "";
    const trailing = text.match(/\s*$/)?.[0] || "";
    let core = text.slice(leading.length, text.length - trailing.length);
    let prefix = "", prefixGap = "", suffixGap = "", suffix = "";
    const prefixMatch = core.match(/^([^\p{L}\p{N}\s]+)(\s+)/u);
    if (prefixMatch) {
      prefix = prefixMatch[1];
      prefixGap = prefixMatch[2];
      core = core.slice(prefixMatch[0].length);
    }
    const suffixMatch = core.match(/(\s+)([^\p{L}\p{N}\s]+)$/u);
    if (suffixMatch) {
      suffixGap = suffixMatch[1];
      suffix = suffixMatch[2];
      core = core.slice(0, -suffixMatch[0].length);
    }
    const translated = translateDynamic(core.trim(), language) || dictionaries[language][core.trim()];
    return translated ? leading + prefix + prefixGap + translated + suffixGap + suffix + trailing : "";
  }

  function translateValue(text, language) {
    const direct = translateDynamic(text, language) || dictionaries[language][text];
    if (direct) return direct;
    const decorated = translateDecorated(text, language);
    if (decorated) return decorated;
    if (text.includes("\n")) {
      const parts = text.split("\n");
      const translated = parts.map(part => translateDynamic(part, language) || dictionaries[language][part] || translateDecorated(part, language) || part);
      if (translated.some((part, index) => part !== parts[index])) return translated.join("\n");
    }
    return text;
  }

  function translateTextNode(node, language) {
    const original = node.nodeValue;
    const trimmed = original.trim();
    const translation = translateValue(trimmed, language);
    if (!translation || translation === trimmed) return;
    const start = original.length - original.trimStart().length;
    const end = original.length - original.trimEnd().length;
    node.nodeValue = `${original.slice(0, start)}${translation}${end ? original.slice(-end) : ""}`;
  }

  function translateElement(element, language) {
    if (!element || element.nodeType !== Node.ELEMENT_NODE) return;
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.parentElement?.closest("script, style, textarea") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    while (walker.nextNode()) translateTextNode(walker.currentNode, language);
    for (const target of [element, ...element.querySelectorAll("*")]) {
      for (const attribute of ["placeholder", "title", "aria-label"]) {
        const value = target.getAttribute(attribute);
        if (!value) continue;
        const translated = translateValue(value, language);
        if (translated !== value) target.setAttribute(attribute, translated);
      }
    }
  }

  function setLanguage(language) {
    const selected = language === "de" ? "de" : "en";
    document.documentElement.lang = selected;
    try { localStorage.setItem(LANGUAGE_KEY, selected); } catch {}
    if (languageSelect) languageSelect.value = selected;
    translateElement(document.body, selected);
    document.title = translateValue(document.title, selected);
    window.dispatchEvent(new Event("maguspace:languagechange"));
  }

  let savedLanguage = "en";
  try { savedLanguage = localStorage.getItem(LANGUAGE_KEY) || "en"; } catch {}
  setLanguage(savedLanguage || languageSelect?.value || "en");
  languageSelect?.addEventListener("change", () => setLanguage(languageSelect.value));
  document.addEventListener("change", event => {
    if (event.target?.id === "settingsLanguage") setLanguage(event.target.value);
  });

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
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["placeholder", "title", "aria-label"] });
})();
