import React, { useEffect, useMemo, useState } from "react";

/**
 * SKYLINE v3 — Ermittlungs-Fortschritt
 * - Neuer StatBar "Ermittlung" (0–100%)
 * - Finale-Gates verlangen minProgress: 60 (6 von 10 Kernhinweisen)
 * - Kernhinweise sind unten in PROGRESS_CLUES definiert; werden im UI angezeigt.
 */

const KEY = "skyline-save-v1";

// Kernhinweise für Progress (16)
const PROGRESS_CLUES = [
"Sticker: Skyline Society",
"Eleanora finanziert Sicherheitsnetz",
"Skykey/12",
"Ring: Samuel Roth",
"Catering-Offshore",
"Kickback-Schema Catering",
"Anonymer Fonds → Skyline Foundation",
"Frame: zweite Silhouette",
"Access-Log K12",
"Video: Stoß am Schacht",
// NEU
"Owens Voice Memo",
"Wartungsplan-Schacht B",
"Shell-Netzwerk-Spendergraph",
"Backdoor: Security-Panel",
"Hamptons-Gästeliste",
"Barge-Tape (Pier)"
];

const NPCS = [
  { id: "eleanora", name: "Eleanora Roth", role: "Biotech-Magnatin" },
  { id: "devon", name: "Devon Kass", role: "Celebrity-Koch" },
  { id: "priya", name: "Priya Malhotra", role: "Venture-Capital" },
  { id: "asher", name: "Asher Bloom", role: "Erbe & Philanthrop" },
  { id: "mara", name: "Mara De León", role: "Detective, 17th Precinct" },
  // neue Nebenfiguren
  { id: "yara", name: "Yara Singh", role: "Investigativ-Journalistin" },
  { id: "viktor", name: "Viktor Hale", role: "Security Chief (extern)" },
  { id: "felix", name: "Felix Andrade", role: "Digital-Forensik" },
  { id: "minseo", name: "Min-Seo Park", role: "Owens Mutter" },
];

const INITIAL_STATE = {
  node: "start",
  chapter: 1,
  reputation: 40,
  suspicion: 20,
  trust: NPCS.reduce((acc, n) => ((acc[n.id] = 30), acc), {}),
  flags: {},
  clues: [],
  journal: [
    {
      t: Date.now(),
      text:
        "Owen ist tot. Offiziell: Unfall. Inoffiziell: Etwas stinkt im Aerie.",
    },
  ],
};

const STORY = {
  title: "SKYLINE: Sünden aus Glas",
  subtitle: "Ein interaktives Gesellschaftsdrama in New York",
  protagonist: {
    name: "Julian Vega",
    age: 33,
    bio: "Galerist & frisch gewählter Sekretär des Aerie-Boards. Schwul, ehrgeizig, loyal. Owen Park war sein engster Freund.",
  },
  nodes: {
    // ——— KAPITEL 1 ———
    start: {
      chapter: 1,
      title: "Die Nacht über Midtown",
      text: (state) =>
        `Du stehst vor dem gläsernen Koloss *The Aerie* an der 57th Street.\n\nOwen Park — dein bester Freund — ist vor zwei Nächten im Wartungsschacht gestorben. Offiziell ein Unfall. Deine Hände umklammern seinen Vogel-Schlüsselanhänger.\n\nSeine E-Mail: "Wenn mir etwas passiert, trau meiner Großzügigkeit nicht. Folge dem Vogel."`,
      choices: [
        {
          label: "Zum Wartungsschacht (Tatort)",
          to: "shaft",
          effects: { addFlag: "saw_shaft", suspicion: +5 },
        },
        {
          label: "Concierge (Nachtschicht) ausfragen",
          to: "concierge",
          effects: {
            addFlag: "met_concierge",
            addClue: "Kamera 12 war offline",
            reputation: -2,
          },
        },
        {
          label: "Asher Bloom anrufen (privat)",
          to: "call_asher",
          effects: { trust: { asher: +10 }, addFlag: "called_asher" },
        },
      ],
    },

    shaft: {
      chapter: 1,
      title: "Der Schacht",
      text: (s) =>
        `Reinigungsmittel, Metall. Ein Kratzer am Rand wie von einem Ring. Owen trug nie Ringe.\nDaneben klebt ein Aufkleber: *SKYLINE SOCIETY*.`,
      choices: [
        {
          label: "Sticker abziehen (Beweis)",
          to: "board_meeting",
          effects: { addClue: "Sticker: Skyline Society", suspicion: +3 },
        },
        {
          label: "Detective Mara informieren",
          to: "call_mara",
          effects: { trust: { mara: +10 }, reputation: +2 },
        },
        { label: "Zurück zur Lobby", to: "concierge" },
      ],
    },

    concierge: {
      chapter: 1,
      title: "Nachtschicht",
      text: (s) =>
        `Der Concierge ist Zucker zu Reichen, Salz zu dir. "Kamera 12? Wartung." Im Spiegelpanel siehst du Devon Kass mit einer Kühlbox zur fraglichen Zeit.`,
      choices: [
        { label: "Devon in der Küche aufsuchen", to: "devon_kitchen", effects: { trust: { devon: -5 } } },
        { label: "Eleanora im Board-Meeting stellen", to: "board_meeting", effects: { reputation: -1 } },
        { label: "Aufs Dach", to: "roof_scene" },
      ],
    },

    call_asher: {
      chapter: 1,
      title: "Asher am Draht",
      text: (s) =>
        `Asher klingt warm. "Komm zur Preview. Wenn Owen dir schrieb, ist es größer als wir glauben."`,
      choices: [
        { label: "Einladung annehmen (Gala)", to: "gala_preview" },
        { label: "Ablehnen, zum Board-Meeting", to: "board_meeting", effects: { trust: { asher: -5 } } },
      ],
    },

    call_mara: {
      chapter: 1,
      title: "Detective am Apparat",
      text: (s) =>
        `Mara notiert. "Wenn du weiter wühlst, sag mir Bescheid. Da oben verschwinden Fälle leicht."`,
      choices: [
        { label: "Hinweis zu Kamera 12 teilen", to: "board_meeting", effects: { trust: { mara: +5 }, addFlag: "told_mara_cam12" } },
        { label: "Alleine weitermachen", to: "devon_kitchen", effects: { suspicion: +2 } },
      ],
    },

    // ——— KAPITEL 2 ———
    devon_kitchen: {
      chapter: 2,
      title: "Die Küche von Kass",
      text: (s) =>
        `Devon filetiert Seeigel. Die Kühlbox? "Spendenware." Am Spülbecken: ein **Goldring mit Kratzer**.`,
      choices: [
        { label: "Ring einstecken (riskant)", to: "ring_taken", effects: { addClue: "Goldring mit Kratzer", suspicion: +5, trust: { devon: -10 } } },
        { label: "Devon konfrontieren: Kamera 12", to: "devon_confront", effects: { trust: { devon: -5 } } },
        { label: "Unauffällig gehen (zum Dach)", to: "roof_scene" },
      ],
    },

    ring_taken: {
      chapter: 2,
      title: "Kaltes Metall",
      text: (s) => `Innen-Gravur: **S.R.**`,
      choices: [
        { label: "Zur Gala-Preview", to: "gala_preview" },
        { label: "Board-Meeting", to: "board_meeting" },
      ],
    },

    devon_confront: {
      chapter: 2,
      title: "Scharfes Messer, scharfer Ton",
      text: (s) =>
        `"Du spielst Detektiv?" Devon lächelt. "Frag Eleanora, wer die Kameras bezahlt."`,
      choices: [
        { label: "Zu Eleanora (Board)", to: "board_meeting", effects: { addClue: "Eleanora finanziert Sicherheitsnetz" } },
        { label: "Det. Mara informieren", to: "call_mara", effects: { suspicion: -2 } },
      ],
    },

    roof_scene: {
      chapter: 2,
      title: "Windkante",
      text: (s) =>
        `Die Stadt flimmert. Asher neben dir: "Owen arbeitete an der **Skyline Society**. Zugang über **Skykeys**."`,
      choices: [
        { label: "Asher um Hilfe bitten", to: "ask_asher_help", effects: { trust: { asher: +8 } } },
        { label: "Allein weitersuchen", to: "hidden_floor" },
      ],
    },

    ask_asher_help: {
      chapter: 2,
      title: "Verbündeter?",
      text: (s) =>
        `Asher: "Ich kenne jemanden, der dich in die Society bringt. Diskretion?"`,
      choices: [
        { label: "Zustimmen (Club)", to: "secret_club", effects: { reputation: +3, addFlag: "asher_introduced" } },
        { label: "Ablehnen (allein)", to: "hidden_floor", effects: { trust: { asher: -5 } } },
      ],
    },

    board_meeting: {
      chapter: 2,
      title: "Board im Kristallsaal",
      text: (s) =>
        `Eleanora: eisig. Priya: nüchtern. Du stellst Kamera 12 in Frage. "Bedauerlicher Ausfall."`,
      choices: [
        { label: "Hart konfrontieren (Risiko)", to: "board_confront_hard", effects: { reputation: -5, suspicion: +5 } },
        { label: "Leise Druck: Spenderdaten einsehen", to: "board_softpressure", effects: { reputation: +1 } },
        { label: "Abbrechen und zur Gala", to: "gala_preview" },
      ],
    },

    board_confront_hard: {
      chapter: 2,
      title: "Eis bricht",
      text: (s) =>
        `Eleanora lächelt ohne Wärme. Priya beobachtet – interessiert.`,
      choices: [
        { label: "Priya nach dem Meeting allein sprechen", to: "priya_private" },
        { label: "Zur Gala-Preview", to: "gala_preview" },
      ],
    },

    board_softpressure: {
      chapter: 2,
      title: "Akten auf Kipp",
      text: (s) =>
        `Temporärer Einblick in Spenderliste. Wiederholt: **Skyline Foundation**.`,
      choices: [
        { label: "Zur Society vordringen", to: "secret_club", effects: { addClue: "Skyline Foundation verknüpft" } },
        { label: "Priya um Daten bitten", to: "priya_private", effects: { trust: { priya: +5 } } },
      ],
    },

    priya_private: {
      chapter: 3,
      title: "Zahlenflüstern",
      text: (s) =>
        `Priya: "Eleanora kauft Loyalität. Wenn Owen an den Skykeys war, hat er Feinde."`,
      choices: [
        { label: "Hilfe annehmen (Verbündete)", to: "hidden_floor", effects: { trust: { priya: +10 } } },
        { label: "Distanz wahren", to: "gala_preview", effects: { trust: { priya: -3 } } },
      ],
    },

    // ——— KAPITEL 3 ———
    gala_preview: {
      chapter: 3,
      title: "Gala-Preview",
      text: (s) =>
        `Scheinwerfer, Streichquartett. Am Objekt *Vogelschwarm* ein versteckter Slot – perfekt für den Vogelanhänger.`,
      choices: [
        { label: "Schlüsselanhänger einsetzen", to: "skykey_reveal", effects: { addFlag: "used_bird_key" } },
        { label: "Nicht hier – zu riskant", to: "secret_club" },
        { label: "Zum Maskenball (privat)", to: "masquerade_hub" },
      ],
    },

    skykey_reveal: {
      chapter: 3,
      title: "Skykey",
      text: (s) =>
        `Ein Panel klappt auf: **Skykey/12**. Jemand beobachtet dich.`,
      choices: [
        { label: "Sofort verschwinden", to: "hidden_floor", effects: { addClue: "Skykey/12", suspicion: +3 } },
        { label: "Asher zeigen", to: "show_asher_key", effects: { trust: { asher: +5 } } },
        { label: "Später zum Maskenball", to: "masquerade_hub" },
      ],
    },

    show_asher_key: {
      chapter: 3,
      title: "Vertrauenstest",
      text: (s) =>
        `Asher: "Das öffnet einen privaten Aufzug. Geh nicht allein."`,
      choices: [
        { label: "Mit Asher zur Society", to: "secret_club", effects: { addFlag: "asher_companion" } },
        { label: "Allein zum Zwischenstockwerk", to: "hidden_floor" },
      ],
    },

    secret_club: {
      chapter: 4,
      title: "Skyline Society",
      text: (s) =>
        `Gedämpftes Licht. Eleanora nickt dir zu. Hinter einem Vorhang die Info: **S.R. = Samuel Roth**.`,
      choices: [
        { label: "Eleanora privat konfrontieren", to: "eleanora_private" },
        { label: "Infos sammeln & gehen", to: "hidden_floor", effects: { addClue: "Ring: Samuel Roth" } },
        { label: "Weiter zur Privatfeier (Maskenball)", to: "masquerade_hub" },
      ],
    },

    eleanora_private: {
      chapter: 4,
      title: "Porzellanlächeln",
      text: (s) =>
        `Eleanora: "Owen drohte, die Skykeys öffentlich zu machen." Deal-Angebot: Ruhe gegen Board-Posten.`,
      choices: [
        { label: "Deal annehmen (Korruption)", to: "ending_join" },
        { label: "Ablehnen & Beweise sichern", to: "hidden_floor", effects: { trust: { eleanora: -20 }, suspicion: +5 } },
      ],
    },

    // ——— KAPITEL 4 HUB A: MASKENBALL ———
    masquerade_hub: {
      chapter: 4,
      title: "Maskenball der Skyline Society",
      text: (s) =>
        `Samt, Spiegel, verbotene Handys. Masken wahren Gesichter – oder befreien sie.`,
      choices: [
        { label: "Mit Asher tanzen (Romance)", to: "mask_asher_dance", requires: { minTrust: { asher: 35 } } },
        { label: "Priya abseits treffen", to: "mask_priya_deal" },
        { label: "Security-Chef Viktor aufsuchen", to: "mask_viktor_blackmail" },
        { label: "Eleanoras Toast belauschen", to: "mask_eleanora_toast" },
        { label: "Devons Lieferanten beobachten", to: "supplier_meet" },
        { label: "Genug – zurück", to: "secret_club" },
      ],
    },

    mask_asher_dance: {
      chapter: 4,
      title: "Langsamer Kreis",
      text: (s) =>
        `Ashers Hand an deiner Taille. "Viktor sammelt Dossiers über jeden."`,
      choices: [
        { label: "Über Viktor mehr erfahren", to: "mask_viktor_blackmail", effects: { addClue: "Viktor: Dossier-Sammler", trust: { asher: +4 } } },
        { label: "Zum Ball zurück", to: "masquerade_hub" },
      ],
    },

    mask_priya_deal: {
      chapter: 4,
      title: "Zahlen hinter Glas",
      text: (s) =>
        `Priya flüstert: Ein anonymer Fonds speist die Skyline Foundation. Gegen Diskretion öffnet sie Daten.`,
      choices: [
        { label: "Deal annehmen (Daten)", to: "supplier_docs", effects: { trust: { priya: +8 }, addClue: "Anonymer Fonds → Skyline Foundation" } },
        { label: "Ablehnen (Prinzipien)", to: "masquerade_hub", effects: { reputation: +2 } },
      ],
    },

    mask_viktor_blackmail: {
      chapter: 4,
      title: "Schwarze Akte",
      text: (s) =>
        `Viktor lässt dich spüren, dass er Bilder hat – von allen. "Komm nicht vom Weg ab."`,
      choices: [
        { label: "Kontern: Du weißt von Kamera 12", to: "supplier_meet", effects: { suspicion: +3 } },
        { label: "Rückzug & beobachten", to: "masquerade_hub" },
      ],
    },

    mask_eleanora_toast: {
      chapter: 4,
      title: "Kristallklingeln",
      text: (s) =>
        `Eleanora: "Transparenz ist unser höchstes Gut." Gelächter. Samuel neben ihr: nervös.`,
      choices: [
        { label: "Sams Lippen lesen (Hinweis)", to: "supplier_docs", effects: { addClue: "Sam: Lieferantenzahlungen" } },
        { label: "Eleanora kurz stellen", to: "eleanora_private", effects: { reputation: -1 } },
      ],
    },

    supplier_meet: {
      chapter: 4,
      title: "Hintereingang",
      text: (s) =>
        `Ein Lieferant flüstert über Barumschläge im Kühlraum. Devons Name fällt – aber er ist nicht der Kopf.`,
      choices: [
        { label: "Dokumente sichern", to: "supplier_docs", effects: { addClue: "Kickback-Schema Catering" } },
        { label: "Devon konfrontieren", to: "devon_confront", effects: { trust: { devon: -5 } } },
        { label: "Zurück zum Ball", to: "masquerade_hub" },
      ],
    },

    supplier_docs: {
      chapter: 4,
      title: "Unsaubere Bücher",
      text: (s) =>
        `Offshore-Rechnungen, bar ausgeglichen. Empfänger: Firmenhülle nahe Skyline Foundation.`,
      choices: [
        { label: "Mit Priya querprüfen", to: "priya_private", effects: { addClue: "Catering-Offshore" } },
        { label: "Bei Mara deponieren", to: "call_mara", effects: { trust: { mara: +5 }, suspicion: -2 } },
        { label: "Zum Ball zurück", to: "masquerade_hub" },
      ],
    },

    // ——— KAPITEL 5 ———
    hidden_floor: {
      chapter: 5,
      title: "Stockwerk 12/∞",
      text: (s) =>
        `Skykey → privater Lift. Datenknoten: Spenderlisten, Schweigeklauseln, Zahlungen an Securityfirma.\nVideo: Owen wird von jemandem mit Goldring gestoßen. Gesicht unscharf.`,
      choices: [
        { label: "Video kopieren & Mara schicken", to: "mara_video", effects: { trust: { mara: +15 }, suspicion: -5, addClue: "Video: Stoß am Schacht" } },
        { label: "Presse leaken (hohes Risiko)", to: "ending_blame", effects: { reputation: -10, suspicion: +20 } },
        { label: "Presseweg koordinieren (Hub)", to: "media_storm_hub", effects: { reputation: +1 } },
        { label: "Sam Roth stellen", to: "confront_sam", requires: { needsClue: "Ring: Samuel Roth" } },
      ],
    },

    mara_video: {
      chapter: 5,
      title: "Kette der Beweise",
      text: (s) =>
        `Mara: "Gut. Ich beantrage Haftbefehl. Halte den Kopf unten." Sekunden später: Feueralarm – jemand will das Stockwerk säubern.`,
      choices: [
        { label: "Rückzug & Mediensturm managen", to: "media_storm_hub", effects: { addFlag: "warrant_pending" } },
        { label: "Mehr sammeln (Risiko)", to: "ending_fall", effects: { suspicion: +10 } },
      ],
    },

    confront_sam: {
      chapter: 5,
      title: "Samuel am Abgrund",
      text: (s) =>
        `Samuel zittert. "Eleanora wollte nur, dass er aufhört – nicht, dass er stirbt!"`,
      choices: [
        { label: "Geständnis aufnehmen", to: "media_storm_hub", effects: { addClue: "Geständnis Sam" } },
        { label: "Sam an die Presse verraten", to: "ending_blame" },
      ],
    },

// ——— KAPITEL 5 HUB B: MEDIENSTURM ———
media_storm_hub: {
  chapter: 5,
  title: "Mediensturm",
  text: (s) => `Hashtags, Push-Meldungen, anonyme Leaks. Die Skyline Society bewegt Figuren – und Feindbilder.`,
  choices: [
    { label: "Yara Singh treffen (Presse)", to: "yara_meet" },
    { label: "Felix' Forensiklabor", to: "felix_lab" },
    { label: "Security-Office infiltrieren", to: "security_office_heist", requires: { minTrust: { priya: 35 } } },
    { label: "Zurück zu 12/∞", to: "hidden_floor" },
    // Übergänge in spätere Kapitel
    { label: "Weiter: Kapitel 7 (Nachspiel)", to: "chap7_hub" },
    { label: "Später: Kapitel 10 (Crackdown)", to: "chap10_hub" },
  ],
},

yara_meet: {
  chapter: 5,
  title: "Off the Record",
  text: (s) => `Yara: Schutz der Quelle gegen Exklusivfenster. Sie kennt Viktors frühere Skandale.`,
  choices: [
    { label: "Deal geben (Pressepfad)", to: "felix_lab", effects: { addClue: "Viktor: Frühere Skandale", reputation: +2, trust: { yara: +8 } } },
    { label: "Ablehnen (Polizeipfad)", to: "mara_video", effects: { trust: { mara: +5 } } },
    { label: "Zurück zum Hub", to: "media_storm_hub" },
  ],
},

felix_lab: {
  chapter: 5,
  title: "Rauschen filtern",
  text: (s) => `Felix rekonstruiert Frames: Hand mit **S.R.**-Ring, Reflexion zeigt **zweite Silhouette**.`,
  choices: [
    { label: "Frame exportieren (Beweis)", to: "media_storm_hub", effects: { addClue: "Frame: zweite Silhouette" } },
    { label: "Mit Yara abstimmen", to: "yara_meet", effects: { reputation: +1 } },
  ],
},

security_office_heist: {
  chapter: 5,
  title: "Nachtschicht am Monitordeck",
  text: (s) => `Mit Priyas Ablenkung schlüpfst du ins Security-Office. Ein USB liegt bereit.`,
  choices: [
    { label: "Logs von Kamera 12 ziehen", to: "media_storm_hub", effects: { addClue: "Access-Log K12", suspicion: +6 } },
    { label: "Viktors Dossier über dich löschen", to: "media_storm_hub", effects: { suspicion: -8, reputation: +1 } },
  ],
},

// Optionaler Trauerpfad
minseo_memorial: {
  chapter: 5,
  title: "Kerzen für Owen",
  text: (s) => `Min-Seo Park hält eine kleine Gedenkzeremonie. "Lass ihn nicht umsonst gestorben sein."`,
  choices: [
    { label: "Zusage geben (Stärkung)", to: "media_storm_hub", effects: { reputation: +2, trust: { asher: +2 } } },
    { label: "Schweigen und gehen", to: "media_storm_hub", effects: { suspicion: -1 } },
  ],
},

// ——— KAPITEL 6 ———
roof_final: {
  chapter: 6,
  title: "Rooftop-Pivot",
  text: (s) => `Wind, Sirenen. Eleanora steht mit Security. Asher an deiner Seite. Kein Finale – noch nicht. Du brauchst ein dichteres Netz aus Beweisen und Verbündeten.`,
  choices: [
    { label: "Rückzug – weitere Beweise sammeln", to: "chap7_hub", effects: { addFlag: "rooftop_survived" } },
    { label: "Mediensturm managen", to: "media_storm_hub", effects: { suspicion: +4 } },
  ],
},

// ——— KAPITEL 7 ———
chap7_hub: {
  chapter: 7,
  title: "Nachspiel & Trauer",
  text: (s) => `Kerzen, Fotos, stumme Chats. Was bleibt von Owen?`,
  choices: [
    { label: "Min-Seo besuchen", to: "minseo_home" },
    { label: "Owens Atelier durchsuchen", to: "owen_studio" },
    { label: "Zurück: Mediensturm", to: "media_storm_hub" },
  ],
},

minseo_home: {
  chapter: 7,
  title: "Min-Seos Küche",
  // wichtig: Backticks, nicht Anführungszeichen
  text: (s) => `Sie übergibt dir einen alten USB. Darauf: ein Voice-Memo von Owen.`,
  choices: [
    { label: "Voice-Memo sichern", to: "chap10_hub", effects: { addClue: "Owens Voice Memo", trust: { asher: +2 } } },
    { label: "Zurück", to: "chap7_hub" },
  ],
},

owen_studio: {
  chapter: 7,
  title: "Atelier in Queens",
  text: (s) => `Skizzen von Vögeln, Listen von Namen. Ein Plan des Schachts B.`,
  choices: [
    { label: "Plan fotografieren", to: "chap10_hub", effects: { addClue: "Wartungsplan-Schacht B" } },
    { label: "Zurück", to: "chap7_hub" },
  ],
},

// ——— KAPITEL 10 ———
chap10_hub: {
  chapter: 10,
  title: "Security Crackdown",
  text: (s) => `Viktor zieht Schrauben an. Zutritte werden entzogen.`,
  choices: [
    { label: "Kameratausch aufdecken", to: "camera_swap" },
    { label: "Wartungsleiterin Olga treffen", to: "olga_briefing" },
    { label: "Zurück: Mediensturm", to: "media_storm_hub" },
  ],
},

camera_swap: {
  chapter: 10,
  title: "Blindwinkel",
  text: (s) => `Kamera 12 wurde umgesteckt. Log passt nicht.`,
  choices: [
    { label: "Beweis sichern", to: "media_storm_hub", effects: { addClue: "Backdoor: Security-Panel" } },
    { label: "Zurück", to: "chap10_hub" },
  ],
},

olga_briefing: {
  chapter: 10,
  title: "Schlüssel & Schächte",
  text: (s) => `Olga zeichnet dir Schachtwege. Warnt vor Fallen.`,
  choices: [
    { label: "Danke – weiter", to: "media_storm_hub", effects: { trust: { mara: +2 } } },
  ],
},

// ——— KAPITEL 18 ———
chap18_hub: {
  chapter: 18,
  title: "Mediensturm II",
  text: (s) => `Live-Interview oder kontrolliertes Leak?`,
  choices: [
    { label: "Live ins Studio", to: "on_air" },
    { label: "Gezieltes Leak", to: "targeted_leak" },
  ],
},

on_air: {
  chapter: 18,
  title: "Im Scheinwerfer",
  text: (s) => `Lila Vance wartet auf Fehltritt – oder Zitat fürs Meme.`,
  choices: [
    { label: "Satz sitzen lassen", to: "chap19_hub", effects: { reputation: +2 } },
  ],
},

targeted_leak: {
  chapter: 18,
  title: "Nadel statt Flut",
  text: (s) => `Nur das Nötigste – damit die Kette hält.`,
  choices: [
    { label: "Weiter", to: "chap19_hub", effects: { suspicion: -3 } },
  ],
},

// ——— KAPITEL 19 ———
chap19_hub: {
  chapter: 19,
  title: "Die lange Nacht",
  text: (s) => `Blackout, Aufzug-Störungen. Fallen – oder Fenster.`,
  choices: [
    { label: "Aufzug-Falle umgehen", to: "elevator_trap", requires: { flagsAll: ["rooftop_survived"] } },
    { label: "Datenbackup sichern", to: "backup_node", requires: { minProgress: 75 } },
  ],
},

elevator_trap: {
  chapter: 19,
  title: "Zwischen Ebenen",
  text: (s) => `Du überlistest Viktors Falle.`,
  choices: [
    { label: "Vorwärts", to: "grand_finale_prelude", effects: { reputation: +1 } },
  ],
},

backup_node: {
  chapter: 19,
  title: "Letzte Sicherung",
  text: (s) => `Du spiegelst die sensibelsten Dateien.`,
  choices: [
    { label: "Vorwärts", to: "grand_finale_prelude", effects: { trust: { priya: +3 } } },
  ],
},

// ——— KAPITEL 20 ———
grand_finale_prelude: {
  chapter: 20,
  title: "Dämmerung",
  text: (s) => `New York hält den Atem an. Du hast fast alles.`,
  choices: [
    { label: "Aufs Dach (Endspiel)", to: "grand_finale", requires: { minProgress: 85, flagsAll: ["rooftop_survived"] } },
    { label: "Letzter Mediencheck", to: "media_storm_hub" },
  ],
},

grand_finale: {
  chapter: 20,
  title: "Die Stadt erwacht",
  text: (s) => `Eleanora, Security, Presse. Asher an deiner Seite. Zeit zu wählen.`,
  choices: [
    { label: "Öffentlich anklagen (Video + Frame/Log)", to: "ending_expose", requires: { minProgress: 85, needsClue: "Video: Stoß am Schacht" } },
    { label: "Geheimer Deal", to: "ending_join" },
    { label: "Leak außer Kontrolle", to: "ending_blame", effects: { suspicion: +12 } },
    { label: "Zu spät – Falle schnappt", to: "ending_fall", requires: { flagsNone: ["rooftop_survived"] } },
  ],
}, ending_expose: { 
  chapter: 20, 
  title: "Enthüllung", 
  end: { 
    key: "expose", 
    title: "Der Turm aus Glas bekommt Risse", 
    summary: "Du übergibst Beweise an Polizei und Presse. Eleanora tritt zurück, Sam wird verhaftet. Dein Ruf steigt, doch die Society taucht ab. Asher küsst dich im Morgengrau— leise Hoffnung.", }, 
    text: () => "\n", 
    choices: [{ label: "Neu beginnen", to: "start", effects: { reset: true } }], 
  }, 
  
  ending_join: { 
    chapter: 20, 
    title: "Ein Sitz am Tisch", 
    end: { 
      key: "join", 
      title: "Preis der Höhenluft", 
      summary: "Du nimmst den Deal an. Board-Sitz, Schutz— und mitschuldige Stille. Owen bekommt nie Gerechtigkeit. In der Spiegelung der Fassade siehst du, wie hoch Verrat aussehen kann.", 
    }, 
    text: () => "\n", 
    choices: [{ label: "Neu beginnen", to: "start", effects: { reset: true } }], 
  }, 
  
  ending_fall: { 
    chapter: 20, 
    title: "Übermut", 
    end: { 
      key: "fall", 
      title: "Der zweite Sturz", 
      summary: "Du suchst zu lange. Security sperrt den Aufzug. Ein Kampf— und du fällst. Dein letzter Blick: Lichter wie Sterne.", 
    }, 
    text: () => "\n", 
    choices: [{ label: "Neu beginnen", to: "start", effects: { reset: true } }], 
  }, 
  
  ending_blame: { 
    chapter: 20, 
    title: "Bauernopfer", 
    end: { 
      key: "blame", 
      title: "Der Sündenbock", 
      summary: "Du leakst zu früh. Die Society dreht die Geschichte. Man findet Beweise gegen dich. Du verlierst alles— und gehst ins Exil.", 
    }, 
    text: () => "\n", 
    choices: [{ label: "Neu beginnen", to: "start", effects: { reset: true } }], 
  }, 
}, 
};

// ——— Engine & UI ———
const clamp = (n, min = 0, max = 100) => {
  return Math.max(min, Math.min(max, n));
};

function applyEffects(state, effects = {}) {
  const ns = JSON.parse(JSON.stringify(state));
  if (effects.reset) return { ...INITIAL_STATE };
  if (typeof effects.reputation === "number")
    ns.reputation = clamp(ns.reputation + effects.reputation);
  if (typeof effects.suspicion === "number")
    ns.suspicion = clamp(ns.suspicion + effects.suspicion);
  if (effects.trust) {
    Object.entries(effects.trust).forEach(([k, v]) => {
      ns.trust[k] = clamp((ns.trust[k] || 0) + v);
    });
  }
  if (effects.addFlag) ns.flags[effects.addFlag] = true;
  if (effects.removeFlag) delete ns.flags[effects.removeFlag];
  if (effects.addClue && !ns.clues.includes(effects.addClue))
    ns.clues.push(effects.addClue);
  if (effects.journal) ns.journal.push({ t: Date.now(), text: effects.journal });
  return ns;
}

function checkRequires(state, req = {}) {
  if (!req) return true;
  if (req.needsClue && !state.clues.includes(req.needsClue)) return false;
  if (req.minTrust) {
    for (const [npc, val] of Object.entries(req.minTrust)) {
      if ((state.trust[npc] || 0) < val) return false;
    }
  }
  // NEU: minProgress
  if (typeof req.minProgress === "number") {
    if (progressFromState(state) < req.minProgress) return false;
  }
  if (req.flagsAll) {
    for (const f of req.flagsAll) if (!state.flags[f]) return false;
  }
  if (req.flagsNone) {
    for (const f of req.flagsNone) if (state.flags[f]) return false;
  }
  return true;
}

function saveState(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

// Ermittlungs-Fortschritt berechnen (basierend auf PROGRESS_CLUES)
function progressFromState(s) {
  const found = PROGRESS_CLUES.filter((c) => s.clues.includes(c)).length;
  return Math.round((found / PROGRESS_CLUES.length) * 100);
}

function StatBar({ label, value, color = "bg-blue-500" }) {
  return (
    <div className="mb-2">
      <div className="flex justify-between text-xs text-slate-500">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
        <div className={`h-full ${color}`} style={{ width: `${clamp(value)}%` }} />
      </div>
    </div>
  );
}

function Panel({ title, children }) {
  return (
    <div className="rounded-2xl shadow-sm border border-slate-200 p-4 bg-white/70">
      <h3 className="text-sm font-semibold text-slate-700 mb-2">{title}</h3>
      <div className="text-sm text-slate-700">{children}</div>
    </div>
  );
}

function ChoiceButton({ disabled, onClick, children }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`w-full text-left px-4 py-3 rounded-xl border transition ${
        disabled
          ? "opacity-40 cursor-not-allowed bg-slate-50"
          : "hover:-translate-y-0.5 hover:shadow bg-slate-50 hover:bg-white"
      }`}
    >
      {children}
    </button>
  );
}

export default function SkylineInteractive() {
  const [state, setState] = useState(() => loadState() || INITIAL_STATE);
  const node = STORY.nodes[state.node];

  const progress = useMemo(() => progressFromState(state), [state]);

  useEffect(() => saveState(state), [state]);

  const onChoose = (choice) => {
    let ns = applyEffects(state, choice.effects);
    ns.node = choice.to;
    const next = STORY.nodes[ns.node];
    if (next && next.chapter && next.chapter !== state.chapter) ns.chapter = next.chapter;
    const label = choice.label.replace(/<[^>]+>/g, "");
    ns.journal.push({ t: Date.now(), text: `> ${label}` });
    setState(ns);
  };

  const restart = () => setState({ ...INITIAL_STATE });

  const endInfo = node?.end;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 text-slate-800">
      <header className="max-w-5xl mx-auto px-6 pt-10 pb-4">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
          {STORY.title}
        </h1>
        <p className="text-slate-600">{STORY.subtitle}</p>
      </header>

      <main className="max-w-5xl mx-auto px-6 grid md:grid-cols-3 gap-6 pb-24">
        <section className="md:col-span-2 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xl font-semibold">
                Kapitel {node.chapter || state.chapter}: {node.title}
              </h2>
              <div className="text-xs text-slate-500">{STORY.protagonist.name}</div>
            </div>

            {endInfo ? (
              <div>
                <h3 className="text-lg font-bold mb-2">{endInfo.title}</h3>
                <p className="mb-4 text-slate-700">{endInfo.summary}</p>
                <div className="grid gap-2">
                  {node.choices.map((c, idx) => (
                    <ChoiceButton key={idx} onClick={() => onChoose(c)}>
                      {c.label}
                    </ChoiceButton>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <div className="prose prose-slate max-w-none text-slate-800 mb-6">
                  <p>{typeof node.text === "function" ? node.text(state) : node.text}</p>
                </div>

                <div className="grid gap-2">
                  {node.choices.map((c, idx) => {
                    const ok = checkRequires(state, c.requires);
                    return (
                      <ChoiceButton
                        key={idx}
                        disabled={!ok}
                        onClick={() => ok && onChoose(c)}
                      >
                        {c.label}
                        {!ok && (
                          <span className="block text-xs text-slate-400">
                            (noch nicht verfügbar)
                          </span>
                        )}
                      </ChoiceButton>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <Panel title="Journal">
              <ul className="space-y-1 max-h-48 overflow-auto pr-1">
                {state.journal.slice(-12).map((j, i) => (
                  <li key={i} className="text-xs">{j.text}</li>
                ))}
              </ul>
            </Panel>
            <Panel title="Beweise & Hinweise">
              {state.clues.length === 0 ? (
                <div className="text-xs text-slate-400">Noch keine Hinweise.</div>
              ) : (
                <ul className="list-disc ml-5 text-sm space-y-1">
                  {state.clues.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </section>

        <aside className="space-y-4">
          <Panel title="Status">
            <StatBar label="Ermittlung" value={progress} color="bg-sky-500" />
<div className="text-[11px] text-slate-500 mb-2">
  Kernhinweise gefunden: {Math.round((progress/100)*PROGRESS_CLUES.length)}/{PROGRESS_CLUES.length}
  {progress < 85 && (
    <span className="ml-1 text-rose-500">– sammle mind. 85% & Videobeweis</span>
  )}
</div>
            <StatBar label="Reputation" value={state.reputation} color="bg-emerald-500" />
            <StatBar label="Verdacht" value={state.suspicion} color="bg-rose-500" />
          </Panel>

          <Panel title="Kernhinweise (fürs Finale)">
            <ul className="space-y-1">
              {PROGRESS_CLUES.map((c) => {
                const has = state.clues.includes(c);
                return (
                  <li key={c} className="flex items-center text-xs">
                    <span className={`mr-2 inline-block w-2 h-2 rounded-full ${has ? "bg-emerald-500" : "bg-slate-300"}`} />
                    <span className={has ? "text-slate-700" : "text-slate-400"}>{c}</span>
                  </li>
                );
              })}
            </ul>
          </Panel>

          <Panel title="Beziehungen">
            <ul className="space-y-2">
              {NPCS.map((n) => (
                <li key={n.id} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-slate-400" />
                  <div className="flex-1">
                    <div className="flex justify-between text-xs text-slate-500">
                      <span className="font-medium text-slate-700">{n.name}</span>
                      <span>{state.trust[n.id]}</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500"
                        style={{ width: `${clamp(state.trust[n.id])}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-slate-400">{n.role}</div>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Aktionen">
            <div className="grid gap-2">
              <button
                onClick={() => {
                  saveState(state);
                }}
                className="px-3 py-2 rounded-lg border bg-white hover:bg-slate-50"
              >
                Speichern
              </button>
              <button
                onClick={() => {
                  const s = loadState();
                  if (s) setState(s);
                }}
                className="px-3 py-2 rounded-lg border bg-white hover:bg-slate-50"
              >
                Laden
              </button>
              <button
                onClick={restart}
                className="px-3 py-2 rounded-lg border bg-white hover:bg-slate-50"
              >
                Neu starten
              </button>
              <button
                onClick={() => {
                  try {
                    navigator.clipboard.writeText(JSON.stringify(state, null, 2));
                  } catch {}
                }}
                className="px-3 py-2 rounded-lg border bg-white hover:bg-slate-50"
              >
                Spielstand kopieren
              </button>
            </div>
          </Panel>

          <Panel title="Hinweis">
            <p className="text-xs">
              Dieser Prototyp ist ein eigenständiges, originales Werk, das nur von
              Motiven wie Macht, Status und Geheimnissen in Luxus-Hochhäusern
              inspiriert ist. Namen, Figuren und Handlungsdetails sind neu.
            </p>
          </Panel>
        </aside>
      </main>
      <footer className="max-w-5xl mx-auto px-6 pb-8 text-xs text-slate-400">
        © {new Date().getFullYear()} SKYLINE — Prototyp
      </footer>
    </div>
  );
}
