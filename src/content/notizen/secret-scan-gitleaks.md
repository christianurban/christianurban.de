---
title: Secrets im Code finden – ein täglicher Scan über alle Repositories
description: Jede Nacht prüft gitleaks alle aktiven Repositories unserer GitHub-Organisationen auf Zugangsdaten. Die Funde landen in einem Grafana-Dashboard und als ein Issue pro Repository – mit automatischem Schließen, Wiederöffnen und einem klaren Weg für False Positives.
date: 2026-12-20
tags: [security, github, github-actions, azure]
draft: true
---

Ein Connection String in einer `appsettings.json`, ein SAS-Token in einem Testskript, ein API-Key, der „nur kurz“ im Code stand: Solche Werte landen schneller im Repository, als man denkt. Und wer einmal committet hat, wird sie mit einem einfachen Löschen nicht mehr los.

Neben den Dependabot-Warnungen ([so eingerichtet](../dependabot-security-updates/)) und der Frage, ob eine Schwachstelle [wirklich ausnutzbar](../schwachstellen-ausnutzbarkeit-pruefen/) ist, gibt es deshalb einen dritten Baustein: einen **Secret Scan über alle Repositories** unserer GitHub-Organisationen. Den gab es schon länger als wöchentlichen Lauf mit einer Ergebnisdatei. In den letzten Tagen ist daraus etwas geworden, mit dem man auch arbeiten kann.

## Der Ablauf

Der Scan ist ein GitHub-Actions-Workflow, der täglich um 4 Uhr UTC läuft:

1. **Discovery** – ein Job ermittelt alle Organisationen der Enterprise.
2. **Scan pro Organisation** – je Organisation ein eigener Matrix-Job. Er holt die Liste der Repositories, klont jedes flach, checkt den Default Branch und, falls vorhanden, `main` und `develop` aus und lässt [gitleaks](https://github.com/gitleaks/gitleaks) darüber laufen. Gefundene Werte werden schon im Report geschwärzt.
3. **Report** – ein Job führt die Teilergebnisse zusammen.
4. **Publish** – ein Job schreibt die Funde nach Grafana und pflegt die Issues.

Fällt eine Organisation oder ein einzelnes Repository aus, laufen die anderen weiter. Der Lauf gilt dann als „partial“, und die betroffene Organisation wird als fehlgeschlagen markiert, statt stillschweigend als sauber zu gelten.

Die Regeln von gitleaks haben wir um eigene ergänzt, vor allem für Azure: Storage- und Service-Bus-Connection-Strings mit Schlüssel, SQL-Connection-Strings mit Passwort, SAS-Tokens, Keys für Azure OpenAI und Cognitive Services, Kubernetes-Secrets mit echten Werten. Das Regelwerk liegt zentral und gilt für alle Organisationen gleich.

## Vorher: eine Datei, die niemand öffnet

Bis vor Kurzem standen die Funde in der Zusammenfassung des Workflow-Laufs – höchstens 50 als JSON – und in einem Artifact, das nach 30 Tagen verfiel. Filtern ging nicht, zuweisen auch nicht, und ob jemand einen Fund schon angesehen hatte, stand nirgends.

Das ist der typische Zustand eines Sicherheitswerkzeugs: Es findet etwas, aber niemand fühlt sich zuständig.

## Jetzt: Grafana zum Überblicken, Issues zum Arbeiten

Wir haben die beiden Fragen getrennt.

**Wo stehen wir?** Der Workflow schreibt jeden Fund und jeden Repository-Status in einen eigenen Log Analytics Workspace. Die Anmeldung läuft per OIDC, es gibt also kein gespeichertes Secret – bei einem Secret Scan wäre das auch etwas peinlich. Die geschwärzten Werte selbst werden nicht übertragen. Ein Grafana-Dashboard zeigt daraus eine filterbare Liste nach Organisation, Repository, Branch und Regel. Weil der Lauf täglich ist und die Historie ein Jahr bleibt, sieht man auch, **seit wann** ein Fund besteht.

**Wer kümmert sich?** Für jedes Repository mit Funden legt der Workflow **genau ein Issue** an. Darin stehen Branch, Datei mit Link auf die Zeile und Regel jedes Vorkommens. Das Issue lebt mit dem Scan:

- Ist das Repository sauber, schließt der Workflow das Issue selbst.
- Tauchen die Funde wieder auf, öffnet er es erneut.
- Wird ein Repository archiviert, deaktiviert oder gelöscht, schließt er es als „not planned“.
- Ein bewusst akzeptiertes Risiko bekommt ein eigenes Label und wird dann nicht mehr geöffnet.

Ein Issue pro Fund hatten wir verworfen: Jede verschobene Zeile und jeder zusätzliche Branch hätte neue, kurzlebige Issues erzeugt. Issues direkt in den betroffenen Repositories auch: Dann könnte jeder mit Lesezugriff die Fundstellen sehen, und der Scan bräuchte dort Schreibrechte. Die Issues liegen deshalb in einem privaten Repository, auf das die zuständigen Owner Zugriff bekommen.

## False Positives: der eigentliche Aufwand

Der erste vollständige Lauf brachte eine lange Liste. Der größte Teil davon war kein Geheimnis, sondern etwas, das nur so aussieht:

- Der **bekannte Entwicklungsschlüssel von Azurite**, dem lokalen Storage-Emulator, steht in vielen Projekten – und ist öffentlich dokumentiert.
- Ein **Instrumentation Key von Application Insights** ist eine GUID und kein Zugangsschlüssel.
- Die Ausgabe von [Graphify](../graphify-wissensgraph/) enthält Ausschnitte aus dem Code und meldet dieselben Treffer noch einmal.
- Testdaten, Platzhalter und Beispielkonfigurationen.

Dafür gibt es einen festen Weg: Jedes Issue enthält die fertigen Zeilen für die Ausnahmeliste von gitleaks. Wer einen Fund als False Positive bewertet, übernimmt sie per Pull Request – mit Begründung, möglichst eng gefasst. Eine breite Ausnahme für ganze Ordner oder Regeln, nur damit Ruhe ist, wollen wir nicht. Bei wiederkehrenden Mustern wie Azurite passen wir lieber die Regel an.

Ein Detail, das wir dabei gelernt haben: Ausnahmen, die an einer Zeilennummer hängen, veralten bei jeder Änderung der Datei. Für Dateien, die sich oft ändern, passen Ausnahmen nach Pfad besser.

## Was ein Fund bedeutet – und was nicht

Ein Treffer heißt: Hier steht etwas, das wie ein Secret aussieht. Ob der Wert echt ist, noch gilt oder je jemandem zugänglich war, weiß der Scan nicht. Das bewerten die Owner der Organisation im Issue.

Ist ein Secret echt oder nicht sicher auszuschließen, gilt die Reihenfolge:

1. **Widerrufen oder rotieren** – sofort. Löschen allein hilft nicht, der Wert steht in der Git-Historie, in Klonen und vielleicht in Logs.
2. **Ersetzen** – durch einen Secret Store, GitHub-Secrets oder besser eine Anmeldung ganz ohne Secret, etwa per Managed Identity oder OIDC.
3. **Dokumentieren** – im Issue: was betroffen war, was getan wurde, wann.

Im Zweifel ist ein Fund wie ein echtes Secret zu behandeln.

## Grenzen

Der Scan ist bewusst einfach gehalten und hat deshalb Lücken:

- Er prüft nur den **aktuellen Stand** von bis zu drei Branches, nicht die ganze Git-Historie. Ein Secret, das vor einem Jahr committet und wieder gelöscht wurde, findet er nicht.
- Er **erkennt Muster**, er prüft nicht, ob ein Schlüssel gültig ist.
- Er **verhindert nichts**. Er findet ein Secret erst, wenn es schon im Repository ist.

Gegen den letzten Punkt gäbe es GitHub Secret Protection mit Push Protection, die einen Push mit einem erkannten Secret gleich abweist. Das kostet Lizenzen und ist eine eigene Entscheidung. Der Scan ist bis dahin das Netz, das auffängt, was durchrutscht.

## Was ich daraus mitnehme

- **Ein Fund braucht einen Besitzer.** Erst mit einem Issue pro Repository, das jemandem zugewiesen ist, wird aus einer Liste Arbeit.
- **Der Workflow soll aufräumen, nicht nur melden.** Issues, die sich selbst schließen und wieder öffnen, bleiben aktuell, ohne dass jemand sie pflegt.
- **False Positives brauchen einen bequemen Weg.** Wenn die Ausnahme fertig im Issue steht, wird sie auch sauber eingetragen.
- **Der Scan selbst darf kein Secret brauchen.** OIDC statt gespeichertem Schlüssel, geschwärzte Werte im Report, Fundstellen nur für die, die sie bearbeiten.
