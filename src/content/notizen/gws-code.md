---
title: "GWS Code: eine Oberfläche für alle Coding-Agents"
description: "Wir haben T3 Code geforkt und zu unserer eigenen Entwicklungsumgebung für Coding-Agents ausgebaut: Work Items als Einstieg, Aktionen je Status, Sessions auf Remote-Maschinen, Orchestratoren über mehrere Modelle, geplante Aufgaben und eine Team-Registry, die Skills und Einstellungen an alle verteilt."
date: 2026-12-17
tags: [ki, claude-code]
draft: true
---

Wer mit mehreren Coding-Agents arbeitet, hat schnell ein Dutzend Fenster offen: Claude Code im Terminal, Codex daneben, das Board im Browser, Pull Requests in einem weiteren Tab und eine Dev-VM per Remote Desktop. **GWS Code** soll das zusammenführen. Im heutigen KI-Weekly haben Kollegen gezeigt, wie weit es inzwischen ist – Zeit für eine Zwischenbilanz.

## Ein Fork von T3 Code

GWS Code ist ein Fork von [T3 Code](https://github.com/pingdotgg/t3code), einer offenen Desktop- und Web-Oberfläche für Coding-Agents. Fast alles, was die App kann, stammt von dort: die Oberfläche, der Server, die Anbindung von Claude Code, Codex, GitHub Copilot und weiteren Agents.

Was wir ergänzt haben, ist vor allem Anbindung an unsere Umgebung:

- **Anmeldung mit Microsoft Entra ID** statt eines eigenen Kontos, und die Verbindung zwischen Rechnern über eigene Server in Azure statt über die Dienste von T3.
- **Azure DevOps und GitHub** direkt in der App: Boards, Backlog, Repositories, Issues und Projekt-Views über mehrere Organisationen hinweg.
- **Dev-VMs** finden, starten, stoppen und GWS Code darauf einrichten.
- **Vorgaben für Einstellungen**, signiert und für alle Installationen gleich.
- **Kein Datenfluss an T3**: keine Nutzungsdaten, keine Updates oder Links zu deren Diensten.

Damit der Fork wartbar bleibt, gilt eine einfache Regel: Eigener Code liegt in eigenen Ordnern, Dateien von T3 Code ändern sich nur an wenigen, markierten Stellen. So lassen sich neue Versionen von T3 Code weiter einspielen.

## Die Arbeit beginnt am Work Item

Der wichtigste Unterschied zu einem Terminal ist der Einstieg. Man startet nicht mit einem leeren Prompt, sondern mit einem **Work Item** – aus dem GitHub-Projekt oder dem DevOps-Board, beides in der App.

Je nach Status bietet das Work Item die passende nächste Aktion an. Liegt eine Story im Backlog, führt ein Knopf zum Schritt „Prepare Issue“: GWS Code öffnet das richtige Projekt und startet den zugehörigen Skill. Steht sie in „Needs Review“, kommt man direkt zum Pull Request. Das passt zu unserem [spec-getriebenen Ablauf](../spec-driven-development-openspec/) mit [Refinement-Skill](../refinement-skill-claude-code/), OpenSpec und Review: Jeder Schritt hat seinen Skill, und das Board weiß, welcher als Nächstes dran ist.

Ein Team organisiert seinen Tag inzwischen fast vollständig darüber. Ein Skill führt durch die offenen Aufgaben, in fester Reihenfolge: zuerst alles in „Needs Review“, dann Aufgaben, die auf eine menschliche Entscheidung warten, danach Refinement. Ist ein Work Item verfeinert, setzen Agents es im Hintergrund um, und es landet wieder in „Needs Review“. Menschen prüfen, entscheiden und verfeinern; den Rest erledigt der Kreislauf. Das Team testet dabei auch, ob es sich weiter von Scrum löst und Aufgaben eher wie bei Kanban von oben nach unten zieht.

## Sessions, die nicht am Laptop hängen

Sessions gehören zu einem Projekt und laufen in einem **Environment** – lokal oder auf einer anderen Maschine. Wer GWS Code auf einer Dev-VM installiert, kann sie als Remote-Environment nutzen. Entwickelt wird dann zum Beispiel lokal, während Builds, Tests und Deployments auf einer stärkeren VM laufen.

Eine laufende Session lässt sich auch während der Arbeit auf eine Remote-Maschine verschieben und später von einem anderen Ort aus fortsetzen. Der Laptop muss also nicht über Nacht laufen, damit ein Agent weiterarbeitet.

## Mehrere Modelle, ein Orchestrator

GWS Code bindet mehrere Anbieter ein, und das Modell lässt sich auch mitten in einer Session wechseln. Interessanter ist der **Orchestrator**: eine Session, die selbst kaum arbeitet, sondern Aufgaben an andere Threads verteilt – passend zu Aufgabe und Schwierigkeit an verschiedene Modelle. So entwickelt ein Modell, und ein Modell eines anderen Anbieters reviewt den Code. Das deckt sich mit dem, was wir [vor einigen Tagen gelernt haben](../agentische-softwareentwicklung-im-team/): Ein Modell beurteilt die eigene Arbeit gern zu wohlwollend.

Ein Orchestrator kann auch mehrere Repositories bedienen. Man beschreibt ein Problem, er startet den passenden Thread im richtigen Projekt, ein zweites Problem landet in einem anderen, und die Ergebnisse kommen wieder zusammen. Rückfragen aus allen Threads beantwortet man an einer Stelle; der Orchestrator leitet die Antwort weiter oder beantwortet sie selbst, wenn er sie aus dem bisherigen Verlauf kennt.

Die naheliegende Sorge, dass sein Kontext überläuft, hat sich bisher nicht bestätigt. Der Orchestrator übernimmt nicht den vollständigen Kontext der Threads, sondern delegiert schnell und bleibt dadurch schlank. Abgeschlossene Threads kann man entfernen, und Auto-Compact gibt es zusätzlich.

## Geplante Aufgaben mit Vorbedingung

**Scheduled Tasks** starten Agents regelmäßig, zum Beispiel um das nächste bearbeitbare Issue umzusetzen – auf Wunsch gezielt auf einer Remote-Maschine. Ein kleines Detail, das im Weekly vorgeschlagen und kurz danach umgesetzt wurde: Vor dem Agenten kann ein **Skript als Bedingung** laufen. Gibt es gerade kein passendes Issue, startet gar kein Agent. Das spart Tokens und leere Läufe.

## Die Team-Registry

Damit nicht jeder seine Umgebung selbst zusammenbauen muss, gibt es die **Team-Registry**: ein Repository, das lokal eingebunden wird und Skills in die jeweiligen Projekte bringt. Sie aktualisiert diese regelmäßig, erkennt Konflikte und sorgt dafür, dass alle mit demselben Stand arbeiten – egal, ob sie Claude Code oder Codex nutzen.

Inzwischen verteilt sie mehr als Skills: Projekte, Projekteinstellungen, Vorlagen für Scheduled Tasks und die nächsten Aktionen je Status eines Work Items. Für jeden Status lässt sich festlegen, welcher Skill oder Prompt als Nächstes startet. Änderungen an einer Registry laufen als Pull Request, und auch das geht aus einem Chat heraus.

## Drumherum: Wissen aus dem Altsystem

Zwei Skills aus dem Weekly zeigen, wohin das führt. Eine **Legacy-Recherche** fragt über einen MCP-Server Fachlichkeit aus unserem Altsystem ab und schreibt sie als Work Item auf. Die komplette fachliche Rückwärtsanalyse eines größeren Moduls hat rund 5,70 US-Dollar gekostet; eine einzelne Recherche dauert etwa drei Minuten. Das Ergebnis geht in den Refinement-Skill, der bei offenen Fragen selbst wieder recherchieren kann. Langfristig soll daraus ein zentraler Zugang zum Produktwissen werden.

Ein **Judge-Skill** beantwortet offene Fragen in unbeaufsichtigten Läufen mit einem Panel aus Rollen – Product Owner, Berater, Entwickler, Architekt, Anwender. Die Entscheidung wird im Pull Request dokumentiert; hält sie dem Review nicht stand, läuft der Prozess ab dieser Stelle mit der korrigierten Vorgabe neu. Mit etwa elf Minuten pro Frage ist er noch zu langsam.

## Was offen ist

- **Einführung ohne Überforderung.** GWS Code kann viel, und nicht jedes Team braucht alles. Im Januar planen wir, wie wir es schrittweise an weitere Teams geben. Das Zielbild: ein gemeinsamer Kern, dazu team- oder branchenspezifische Erweiterungen über die Registry.
- **In der Cloud statt auf dem Laptop.** Umsetzung und Wartung könnten dauerhaft auf Cloud-Maschinen laufen; lokal blieben vor allem Review und Refinement.
- **Unterwegs.** Eine mobile App gibt es nicht, und wie ein Zugriff über Tunnel und Anmeldung aussehen könnte, ist offen.
- **Rückfragen dort, wo die Leute sind.** Braucht ein Agent Input von einem Product Owner oder Fachexperten, könnte er die Frage in einen Teams-Kanal stellen und die Antwort zurück in die Session holen. Für kurze, issuebezogene Rückfragen klingt das vielversprechend.

GWS Code selbst ist ein internes Projekt. Wer Ähnliches vorhat: [T3 Code](https://github.com/pingdotgg/t3code) ist offen und ein sehr guter Startpunkt.
