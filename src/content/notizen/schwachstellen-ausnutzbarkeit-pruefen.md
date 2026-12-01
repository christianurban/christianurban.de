---
title: Betroffen oder nur gemeldet? Ausnutzbarkeit von Schwachstellen automatisch prüfen
description: Dependabot meldet täglich neue Schwachstellen – aber nur ein Bruchteil ist in unserem Code wirklich ausnutzbar. Wie wir diese Prüfung mit KI, einer SECURITY.md je Repository und gezielten Pentests automatisieren wollen, und wie wir Kunden nur dann informieren, wenn es sie wirklich betrifft.
date: 2026-12-01
tags: [security, github, dependabot, ki]
---

Seit wir die Dependabot-Warnungen für alle Repositories eingeschaltet haben ([so geht's](../dependabot-security-updates/)), sehen wir endlich, wo veraltete Abhängigkeiten mit bekannten Schwachstellen stecken. Das ist gut. Es wirft aber sofort die nächste Frage auf: **Sind wir tatsächlich betroffen – oder steht die Bibliothek nur im Projekt?**

Diese Frage ist heute die eigentliche Arbeit. Und weil neue Schwachstellen eher schneller als langsamer veröffentlicht werden, lässt sie sich nicht mehr von Hand beantworten. Dazu haben wir uns in einer Runde aus Security Advisory Board und Entwicklung zusammengesetzt. Hier die Ideen, die dabei herausgekommen sind.

## Das Problem: gemeldet ist nicht ausnutzbar

Eine Warnung von Dependabot sagt: In Version X dieser Bibliothek gibt es eine Schwachstelle mit dem CVSS-Wert Y. Sie sagt nicht:

- ob der betroffene Teil der Bibliothek in unserem Code überhaupt **aufgerufen** wird,
- ob die Stelle **von außen erreichbar** ist – oder nur hinter einer API, im internen Netz oder in einem Test läuft,
- ob die Abhängigkeit vielleicht nur in der **CI oder einem End-to-End-Test** steckt und nie ausgeliefert wird.

Die Antwort darauf heißt **Erreichbarkeitsanalyse** (Reachability Analysis). Bisher war sie ein manueller Prozess: Die Leute, die ein Produkt technisch am besten kennen, setzen sich hin, lesen Code und schätzen ein. Bei einer neuen relevanten Meldung pro Tag – und das ist realistisch – ist das weder leistbar noch sinnvoll. Niemand will das jeden Morgen machen, und die Angst, etwas zu übersehen, macht es nicht besser.

## Und dann noch: Wie sagen wir es den Kunden?

Der zweite Teil des Themas ist die Kommunikation. Würden wir Kunden bei jeder gemeldeten Schwachstelle schreiben, würden sie die Nachrichten nach kurzer Zeit ignorieren. Sinnvoll ist eine Nachricht nur, wenn **eine tatsächliche Gefahr** besteht – also genau dann, wenn die Erreichbarkeitsanalyse „ja, ausnutzbar“ sagt.

Auch der Kanal ist nicht trivial:

- Bei Cloud-Diensten gibt es eine Kundenliste, da ist das einfach.
- Bei älteren On-Premises-Produkten ist es deutlich schwerer, verlässlich alle richtigen Ansprechpartner zu finden.
- Ein **Feed**, den Kunden abonnieren können, wäre bequem. Öffentlich sollte er aber nicht sein – sonst lesen Angreifer mit, wo es gerade etwas zu holen gibt. Er müsste also nur für Kunden zugänglich sein.

Das ist noch offen. Klar ist nur: Ohne eine zuverlässige Antwort auf „sind wir betroffen?“ gibt es auch keine sinnvolle Kommunikation.

## Idee 1: KI bewertet die Meldung gegen den Code

In einem Team läuft das bereits: Neue Sicherheitsmeldungen werden aus einigen Quellen gesammelt und automatisch von einem Sprachmodell gegen den eigenen Code bewertet – betroffen oder nicht, und warum. Das funktioniert dort sehr gut, weil die Repositories klein und gut dokumentiert sind und auch die Infrastruktur als Code im Repository liegt. Das Modell sieht also nicht nur den Aufruf, sondern auch, ob der Dienst überhaupt aus dem Netz erreichbar ist.

Auslösen lässt sich so eine Prüfung auf zwei Arten:

- **Periodisch**, etwa einmal am Tag über alle Organisationen und Repositories.
- **Ereignisgesteuert**: Kommt eine neue Dependabot-Warnung, startet eine GitHub Action, die genau diese Meldung prüft.

Ein Ergebnis wie „Die Lücke ist im Code, aber der Dienst ist nur intern erreichbar“ ist dabei kein Freifahrtschein. Es heißt: ins Backlog, aber nicht nachts aufstehen. Und es ist eine ehrliche Antwort an den Kunden: „Haben wir geprüft, betrifft euch nicht, wir kümmern uns trotzdem.“

## Idee 2: Jedes Repository bekommt eine SECURITY.md

Damit die KI das gut beantworten kann, braucht sie Kontext, der oft nicht im Code steht: Wie wird das Produkt betrieben? Lokal beim Kunden, in der Cloud, hinter VPN? Gibt es eine Web Application Firewall davor? Was ist Produktivcode, was nur Test oder Build?

Bei neueren Projekten liegt das meist schon im Repository. Bei älteren steckt es in Köpfen und in alten Wikis. Daraus entstand der konkrete Vorschlag:

1. **Jedes Repository bekommt eine `SECURITY.md`** an einer festen Stelle (im Ordner `.github`). Der Vorteil: GitHub zeigt die Datei dann automatisch im Security-Tab an.
2. **Wirklich jedes.** Auch ein reines Dokumentations-Repository. Dort steht dann eben „nur intern, keine Sicherheitsrelevanz“ – und die Verantwortung für diese Aussage liegt beim Team.
3. **Ein Skill hilft beim Schreiben.** Wer nicht weiß, was hineingehört, bekommt einen Claude-Code-Skill, der sich das Repository ansieht, gezielt Fragen zum Betrieb stellt und die Datei mit dem Team zusammen erstellt. Allgemeines Wissen über unsere Infrastruktur bringt der Skill gleich mit.
4. **Eine regelmäßige Prüfung erinnert**, wo die Datei noch fehlt.

Nebenbei ist das eine Aufgabe, die alle Teams ohnehin haben: Wer will, dass KI ein Produkt analysieren kann, muss es zumindest ein wenig dokumentieren. Die Sicherheit ist hier nur ein guter Anlass.

## Idee 3: Transitive Abhängigkeiten sichtbar machen

Die Analyse ist nur so gut wie die Liste der Abhängigkeiten. Und die ist oft unvollständig:

- In .NET-Projekten pflegt man meist nur die direkten Pakete. Die transitiven kommen stillschweigend mit. Erst mit aktivierten **Lock-Dateien** (`packages.lock.json`) tauchen sie auf – und dann sieht man plötzlich mehr.
- Dependabot erkennt nicht alles, etwa Abhängigkeiten in manchen Container-Images.
- Kritisch sind gerade die Ketten: Eine Bibliothek, die wir direkt nutzen, ruft intern eine andere auf, und deren Schwachstelle ist über diesen Umweg erreichbar. Solche mehrstufigen Pfade haben die Werkzeuge, die wir bisher ausprobiert haben, kaum gefunden.

Der Skill sollte deshalb nicht nur Fragen zur Infrastruktur stellen, sondern auch Hinweise geben: „Aktiviere Lock-Dateien, sonst kann ich dein Repository nicht vollständig bewerten.“ Und er sollte unterscheiden, ob ein Fund im ausgelieferten Code steckt oder nur in Test und CI.

Parallel schauen wir uns klassische **statische Analysewerkzeuge** an, die ohne KI einen Aufrufgraphen bauen und prüfen, ob eine verwundbare Funktion erreicht wird. Sie wären günstiger, schneller und vor allem deterministisch – wenn sie gut genug sind.

## Idee 4: Pentests mit KI – von außen statt von innen

Die Codeanalyse beantwortet die Frage von innen: Was könnte passieren? Ein Pentest beantwortet sie von außen: Was passiert wirklich? Inzwischen gibt es KI-gestützte Pentest-Agenten, die ein Bedrohungsmodell aufbauen – Einfallstore vorne, Kette nach hinten – und zeigen, wo in dieser Kette tatsächlich etwas ausnutzbar ist.

Das ist vor allem für zwei Fälle interessant:

- **Ältere Produkte**, bei denen eine vollständige Codeanalyse unverhältnismäßig wäre. Ein erfolgloser Pentest ist dort eine belastbare Aussage: Es gibt zwar alte Abhängigkeiten, aber man kommt nicht dran.
- **Besonders kritische Dienste**, die man nach einer großen neuen Schwachstelle gezielt noch einmal prüfen will.

Das Bedrohungsmodell bleibt für ein Produkt lange gültig und lässt sich wiederverwenden. Und ein Lauf dauert Stunden statt Wochen. Was es pro Repository kostet, klären wir gerade. Aber jeder realistische Preis ist günstiger, als wenn erfahrene Entwickler jeden Tag Code nach neuen CVEs durchsuchen.

## Wie es weitergeht

Aus der Runde sind ein paar konkrete Schritte entstanden:

- **Ein Skill für die `SECURITY.md`**, zuerst mit einem Team ausprobiert, dann mit einer kurzen Anleitung für alle.
- **Ein Security-Skill-Paket**, zentral gepflegt, mit diesem Skill und weiteren, etwa für Sicherheitsaudits. Verteilt als Plugin für Claude Code und GitHub Copilot – möglichst automatisch, zum Beispiel über Intune oder Dev Container, damit niemand an der Installation scheitert.
- **Eine erste KI-Analyse über alle Organisationen und Repositories**, um einen Überblick zu bekommen und Teams konkrete To-dos statt allgemeiner Appelle mitzugeben.
- **Ein regelmäßiger Bericht** über offene Schwachstellen je Organisation.
- **Kosten für KI-Pentests** klären und an einem ausgewählten Repository testen.
- **Awareness** bei den Product Ownern: Sicherheitslücken ignorieren geht nicht mehr. Wer verantwortlich ist, braucht Priorität, Zeit und Werkzeuge.

Bewusst zurückgestellt haben wir zwei Fragen: ältere Release-Stände, die bei Kunden noch im Einsatz sind (erst einmal muss der aktuelle Stand sauber sein), und Produkte ohne automatisches Deployment – denn ein Fix hilft erst, wenn er auch ausgeliefert wird.

## Was ich daraus mitnehme

- **Sichtbarkeit ist der erste Schritt, nicht der letzte.** Dependabot zeigt das Problem. Die Arbeit beginnt danach.
- **Kontext schlägt Modell.** Die KI bewertet nur so gut, wie sie Betrieb und Infrastruktur kennt. Eine gepflegte `SECURITY.md` ist wichtiger als das stärkste Modell.
- **Nicht jede Meldung ist ein Notfall.** Wer „betroffen“ von „gemeldet“ trennen kann, kann priorisieren – und Kunden nur dann informieren, wenn es sie wirklich betrifft.
- **Den Teams Werkzeuge geben, nicht nur Pflichten.** „Ihr müsst euch um Sicherheit kümmern“ bewirkt wenig. „Hier ist ein Skill, der mit euch die Datei schreibt“ schon eher.
- **Perfekt wird es nicht.** Ziel ist ein Prozess, mit dem wir nachweisbar sorgfältig handeln. Das ist viel mehr als heute.
