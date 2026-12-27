---
title: Home Assistant wiederherstellen – das Backup einmal echt getestet
description: Unser Home Assistant sichert sich jede Nacht nach OneDrive. Ob sich daraus wirklich ein laufendes System machen lässt, hatte ich nie ausprobiert. Der Test in einer VM ohne Netz, was dabei fehlte und wie die Sicherung jetzt regelmäßig geprüft wird.
date: 2026-12-27
tags: [home-assistant, smart-home, backup, claude-code]
series: Smart Home mit Home Assistant
seriesPart: 8
---

Home Assistant legt bei uns jede Nacht ein verschlüsseltes Backup an, lokal und in OneDrive. Zurückgespielt hatte ich noch keines. Dabei habe ich erst vor ein paar Wochen über [Business Continuity](../../meinung/business-continuity/) geschrieben, eine Sicherung zähle erst, wenn die Wiederherstellung getestet ist. Zu Hause stand genau das seit November als offenes Issue im Repo.

Am zweiten Weihnachtstag habe ich es nachgeholt. Das Ergebnis: Es funktioniert, aber ein Ordner fehlte.

## Die Kopie darf nicht ins Netz

Mein erster Plan war eine Test-VM ohne Zugriff auf den KNX-Tunnel, damit nichts doppelt schaltet. Das reicht nicht. Ein wiederhergestellter Home Assistant ist eine vollständige Kopie mit allen Zugängen, und er fängt sofort an zu arbeiten: Er schaltet Shellys, sendet Push-Nachrichten, steuert Geräte über die Cloud und könnte sogar alte Sicherungen in OneDrive löschen.

Die Test-VM bekommt deshalb gar kein Netz, nur eine Verbindung zum eigenen PC.

## Der Test in VirtualBox

Für VirtualBox gibt es ein fertiges Image von Home Assistant OS. Der Ablauf:

1. **Sicherung im Browser aus OneDrive laden** und den Schlüssel aus dem Notfall-Kit heraussuchen, ohne im laufenden Home Assistant nachzusehen. Im Ernstfall gibt es den auch nicht.
2. **VM anlegen** mit zwei Netzwerkkarten: NAT für das Internet und Host-only für den Zugriff vom PC.
3. **Einmal mit Internet starten**, bis die Einrichtungsseite erscheint. Home Assistant lädt dabei seine Bestandteile nach.
4. **VM ausschalten und die NAT-Karte entfernen.** Nach dem Neustart zeigt `network info` in der Konsole, ob die Trennung stimmt: `host_internet: false`.
5. **Wiederherstellen**, nur Einstellungen und Verlauf, ohne die Apps.
6. **VM mit allen Dateien löschen.** Sie enthält die Zugangsdaten unverschlüsselt.

Zwischen Schritt 4 und 5 gab es eine Hürde: Ohne Internet verweigert Home Assistant das Wiederherstellen. In der Test-VM lässt sich diese Prüfung in der Konsole abschalten:

```text
jobs options --ignore-conditions internet_system --ignore-conditions internet_host
```

Im Ernstfall braucht man das nicht, aber man sollte wissen: **Ohne Internetanschluss geht es nicht.**

Auf meinem Surface kam noch eine Eigenheit dazu. Mit zwei Prozessoren blieb die VM beim Booten hängen, mit einem lief sie.

## Das Ergebnis

Das Wiederherstellen dauerte 49 Sekunden, der erste Start danach gut fünf Minuten.

| Geprüft | Ergebnis |
|---|---|
| Datei aus OneDrive | gleiche Prüfsumme wie das Original |
| Schlüssel aus dem Notfall-Kit | passt |
| Anmeldung, Dashboards, Verlauf, Automationen | in Ordnung |
| [Familienkochbuch](../familienkochbuch-home-assistant/) und Scans-Seite | in Ordnung |
| [ScanSorter](../scansorter-onedrive-home-assistant/) | startete nicht, weil er beim ersten Start ein Paket aus dem Internet nachlädt |
| Ordner `media` | **fehlte** |

Im Ordner `media` liegt der Ton für den Türgong. Er war in den Backup-Einstellungen schlicht nicht ausgewählt. Kein Drama, die Datei liegt auch im Git-Repo. Aber gemeldet hätte das niemand: Jedes Backup war aus Sicht von Home Assistant erfolgreich.

**Nicht getestet** habe ich die Apps wie [evcc](../pv-ueberschussladen-evcc/), die Verbindung zu [KNX](../knx-gira-x1-home-assistant/) und die Frage, welche Cloud-Dienste eine neue Anmeldung verlangen. Das geht in einer VM ohne Netz nicht. Diese Punkte stehen jetzt auf der Prüfliste für den Ernstfall.

## Damit es nicht bei einem Mal bleibt

Ein Test sagt nur etwas über die eine Sicherung, die man zurückspielt. Deshalb gibt es jetzt zwei Wiederholungen.

**Alle vier Wochen automatisch:** Ein Python-Skript auf dem PC nimmt sich die neueste Sicherung aus OneDrive vor und prüft:

- Ist sie höchstens zweieinhalb Tage alt?
- Sind alle Apps, der Ordner `media` und die Verlaufsdatenbank enthalten?
- Passt der Schlüssel, und lässt sich alles bis zum letzten Byte lesen?
- Ist die Datenbank unbeschädigt und aktuell?

Zum Entschlüsseln nutzt es [securetar](https://github.com/home-assistant-libs/securetar), dieselbe Bibliothek wie Home Assistant. Nur bei einem Fehler erscheint ein Fenster. Getestet ist das Skript mit 22 Fällen und absichtlich kaputten Sicherungen: falscher Schlüssel, ein gekipptes Byte, eine abgeschnittene Datei, eine fehlende App. Der erste Lauf mit einer echten Sicherung war in Ordnung, `media` inklusive.

**Einmal im Jahr von Hand:** Das Skript stellt nichts wieder her, es ersetzt den echten Test also nicht. Ein kleiner GitHub-Actions-Workflow legt jedes Jahr am 1. Dezember ein Issue mit der Checkliste an.

### Warum die Prüfung nicht in GitHub Actions läuft

Das wäre bequemer gewesen. Dann müssten aber der Schlüssel und der Zugriff auf OneDrive als Secrets bei GitHub liegen, zusammen also alle Zugangsdaten des Hauses. Der Workflow erinnert deshalb nur und braucht kein eigenes Secret. Schlüssel und Sicherung bleiben zu Hause.

## Was ich daraus mitnehme

- **Ein erfolgreiches Backup kann trotzdem unvollständig sein.** Dass etwas fehlt, sieht man erst beim Zurückspielen.
- **Eine wiederhergestellte Kopie ist kein harmloses Testsystem.** Sie hat alle Zugänge und benutzt sie. Das gilt auch im Ernstfall: erst das alte Gerät ausschalten, dann das neue starten.
- **Der Schlüssel ist so wichtig wie die Sicherung.** Ohne ihn ist sie wertlos. Wer ihn ändert, braucht den alten noch, solange es ältere Sicherungen gibt.
- **Die Anleitung entsteht beim Test.** Wie [beim Rest der Konfiguration](../home-assistant-als-code/) hat Claude Code sie mit mir ins Repo geschrieben, mit allen Stolpersteinen, die ich vorher nicht kannte.
