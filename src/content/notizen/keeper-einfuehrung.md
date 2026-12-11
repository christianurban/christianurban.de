---
title: Passwörter im Team – wie wir Keeper eingeführt haben
description: Zugangsdaten lagen bei uns im alten Passwort-Tool, in SharePoint, Confluence, Teams und E-Mails. Jetzt gibt es genau einen Ort dafür – Keeper. Was wir dabei an Regeln, Ordnerstruktur und Lizenzprozess festgelegt haben.
date: 2026-12-11
tags: [security, passwortmanager, keeper]
---

Heute habe ich bei uns die Einführung von **Keeper** als zentralem Passwortmanager vorgestellt. Etwa 45 Minuten, mehr als die Hälfte davon live im Tresor statt auf Folien. Hier die wichtigsten Punkte zum Nachlesen.

## Ausgangslage: Zugangsdaten überall

Zugangsdaten lagen bisher an vielen Orten: in einem älteren, selbst betriebenen Passwort-Tool, in SharePoint, Confluence, Teams, OneNote, Excel-Listen und E-Mails. Wer wann worauf Zugriff hatte und wann ein Passwort zuletzt geändert wurde, war oft kaum nachzuvollziehen.

Das ist ab sofort nicht mehr zulässig. Das alte Tool ist abgekündigt, neue Einträge gibt es nur noch in Keeper, der Bestand wird nach Plan umgezogen.

## Sechs Regeln für alle

Grundlage ist eine zentrale Passwortrichtlinie. Sie gilt intern und für alle Kundenkonten, die wir verwalten:

1. **Einzigartig** – ein eigenes, starkes Passwort oder eine Passphrase für jedes System.
2. **Nur in Keeper** – gespeichert wird ausschließlich im freigegebenen Passwortmanager.
3. **Alte Orte bereinigen** – SharePoint, Confluence, Teams, OneNote, Excel und E-Mail aufräumen.
4. **Kein Klartext** – zu keinem Zeitpunkt, über keinen Kanal.
5. **MFA aktivieren** – wo immer das System es anbietet.
6. **Verdacht melden** – bei Verdacht auf Kompromittierung sofort melden und das Passwort ändern.

Dahinter steht der Gedanke, dass die Regeln im Alltag funktionieren müssen: Länge und Einzigartigkeit sind wichtiger als exotische Sonderzeichen. Einen regelmäßigen Zwangswechsel gibt es deshalb nicht – geändert wird bei Verdacht oder wenn jemand das Team verlässt.

## Welches Werkzeug wofür?

Keeper ist nicht für alles zuständig. Die Faustregel:

- **Mensch + dienstlich + Team** → Keeper.
- **Technische Secrets von Anwendungen**, etwa für Service Principals → Azure Key Vault.
- **Verbindungskonten für Fernwartung** → das dafür vorgesehene Privileged-Access-Werkzeug.
- **Private Passwörter** → niemals in Keeper. Inhalte in Keeper gehören der Firma und können bei Abwesenheit oder Ausscheiden übertragen werden.

## Was Keeper im Alltag kann

Den größten Teil der Vorstellung habe ich live gezeigt:

- **Suche statt Klicken.** Die Suche findet Einträge über alle Ordner hinweg, die Browser-Erweiterung füllt Logins direkt aus.
- **Passwortgenerator.** Länge und erlaubte Sonderzeichen lassen sich einstellen – wichtig bei Kundensystemen, die nicht jedes Zeichen akzeptieren.
- **2FA-Codes im Eintrag.** Der TOTP-Code eines gemeinsam genutzten Kontos wird im Eintrag hinterlegt. So kann das Team den zweiten Faktor nutzen, ohne dass ein privates Handy herumgereicht wird.
- **Historie.** Wer einen Eintrag angelegt und geändert hat, protokolliert Keeper automatisch.
- **Einmalfreigaben.** Für Empfänger ohne Keeper gibt es Links, die an das erste Gerät gebunden sind, das sie öffnet, und nach kurzer Zeit ablaufen. Mit Schreibrecht funktioniert das auch umgekehrt: Kunden tragen ihre Zugangsdaten selbst ein, statt sie per Mail zu schicken.

## Eine Struktur, die man nicht erklären muss

Damit nicht jedes Team seine eigene Ablage erfindet, ist die Struktur bewusst einfach und flach:

- **Ein freigegebener Ordner je Geschäftsbereich**, dazu einer für interne Zugänge.
- **Darunter ein Ordner je Kunde**, benannt nach der Kundennummer – darunter keine weiteren Ordner.
- **Jeder Kunde gehört genau einem Bereich.** Wer übergreifend Zugriff braucht, bekommt einzelne Einträge freigegeben, aber keinen doppelten Kundenordner.
- **Titel nach festem Schema:** `<Produkt> – <Produktiv/Sandbox> – <Benutzer>`. Auch wenn zwei Produkte dasselbe Passwort haben, gibt es zwei Einträge – so lässt sich eins ändern, ohne das andere zu vergessen.
- **Ablaufdatum nur für befristete Secrets** wie Zertifikate oder API-Schlüssel. Darauf läuft eine Alarmierung.

Rechte werden am Bereichsordner vergeben und an **Teams**, nicht an einzelne Personen. Bearbeiten und Teilen darf ein kleiner Kreis, alle anderen lesen. Kommt jemand neu ins Team, hat er automatisch Zugriff; wechselt jemand das Team, verliert er ihn. Nichts hängt an einer einzelnen Person.

## Sicher übermitteln

Die Kanäle sind klar geregelt:

- **Intern** wird über freigegebene Ordner oder Einträge in Keeper geteilt.
- **An Kunden** geht ein Einmal-Link.
- **Vom Kunden an uns** schicken wir einen Link mit Schreibrecht; der Kunde trägt selbst ein.
- **Verboten** sind E-Mail, Tickets, Chat und Klartext-Dateien.

## Lizenz per Access Package

Eine Keeper-Lizenz kostet Geld, deshalb bekommt sie nicht automatisch jeder. Beantragt wird sie als **Access Package** in Microsoft Entra über das My-Access-Portal. Man braucht zwei Pakete: eines für die Lizenz selbst und eines für das eigene Team, das den Zugriff auf die Kundenordner bringt. Nach der Genehmigung – in der Regel ein bis zwei Tage – meldet man sich per SSO an, richtet den zweiten Faktor ein und am besten gleich die Keeper-App auf dem Handy als Reserve.

Das hat einen angenehmen Nebeneffekt: Genehmigung, Ablauf und Entzug der Zugriffe laufen über denselben Prozess wie alle anderen Berechtigungen, statt in Keeper von Hand gepflegt zu werden.

## Mein Fazit

Das Werkzeug war der leichtere Teil. Die eigentliche Arbeit steckte in den Regeln: Wo liegt was, wer darf was, wie heißt ein Eintrag. Je weniger es da zu entscheiden gibt, desto eher wird Keeper auch wirklich genutzt – und desto schneller verschwinden die Passwörter aus Excel-Listen und Chatverläufen.
