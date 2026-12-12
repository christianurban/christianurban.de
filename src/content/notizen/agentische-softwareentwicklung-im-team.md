---
title: Agentische Softwareentwicklung im Team einführen
description: "Wir arbeiten seit Monaten spec-getrieben mit KI-Agenten – aber der Prozess ist noch nicht stabil genug für das ganze Team. Drei Sitzungen mit einem Microsoft MVP haben gezeigt, wo die größten Hebel liegen: kleiner Kontext, unabhängige Reviews, Linter statt Stilprüfung per KI und ein neues Verständnis davon, was Menschen noch prüfen."
date: 2026-12-12
tags: [ki, claude-code, openspec]
draft: true
---

Seit einigen Monaten entwickeln wir [spec-getrieben mit OpenSpec](../spec-driven-development-openspec/) und KI-Agenten. Der Prozess funktioniert – aber noch nicht so stabil, dass wir ihn guten Gewissens dem ganzen Entwicklungsteam in die Hand geben. Deshalb haben wir uns Hilfe von außen geholt: einen Microsoft MVP aus der Business-Central-Community, der selbst seit über einem Jahr fast ausschließlich agentisch entwickelt.

In dieser Woche gab es drei Termine: eine Vorstellung seines Ansatzes für das ganze Team, danach zwei Review-Sitzungen in kleiner Runde, in denen wir unseren Prozess gezeigt und er nachgefragt hat. Im Januar folgt ein zweitägiger Workshop vor Ort. Hier meine wichtigsten Erkenntnisse bis jetzt.

## Wo wir stehen

Unser Prozess ist im Kern unser alter Scrum-Ablauf, übertragen auf Agenten:

- **Refinement** mit einem [eigenen Skill](../refinement-skill-claude-code/), der offene Fragen klärt und alles am Work Item dokumentiert.
- **Propose**: Designentscheidungen und Zerlegung in Tasks.
- **Apply**: Code, Tests, Sandbox, Qualitätsprüfung, Screenshots, Dokumentation, Pull Request.
- **PR-Review** durch einen Menschen und einen Review-Agenten, danach **Verify** und **Archive**.
- Ein **Retro-Skill** wertet die Läufe aus und schlägt Verbesserungen am Prozess vor.

Dazu kommen [Wissensgraphen](../graphify-wissensgraph/) aller Repositories, damit der Agent mit Fakten statt Vermutungen arbeitet, und ein zentrales Repository, in dem alle Skills, Agenten und Regeln liegen.

Die Probleme, die wir mitgebracht haben: Das Regelwerk wächst mit jedem Fehler weiter. Unsere Qualitätsprüfung gegen ein großes Regelwerk liefert für denselben Code bei jedem Lauf andere Ergebnisse. Die Tests laufen lange. Und ein Teil des Teams traut KI-Code und KI-Reviews noch nicht.

Das Urteil des MVP war trotzdem ermutigend: einer der durchdachtesten Prozesse, die er bisher gesehen habe. Umso mehr hat ihn die Skepsis überrascht.

## Kein Vertrauen in den Agenten, sondern in den Prozess

Auf die Frage, ob er seinen Agenten vertraue, antwortete er: überhaupt nicht. Gerade deshalb hat er einen Prozess gebaut, dem er vertraut – mit vielen Zäunen. Angefangen hat er mit Vibe Coding und schnell gemerkt, dass der Agent rät, keine Tests schreibt und Lücken mit eigenen Entscheidungen füllt. Das Problem sei nicht der Agent, sondern fehlende Vorgaben.

Seine Rolle hat sich dabei verschoben. Code schreibt er nicht mehr, und er liest ihn auch kaum noch. Was er prüft, sind **Entscheidungen**: was gebaut wird, welche Abwägungen die Agenten getroffen haben, und ob das Ergebnis dem Auftrag entspricht.

Skepsis findet er in Ordnung – solange daraus Fragen entstehen. Schwierig wird es, wenn die Skepsis keine Fragen mehr stellt.

## Die Konstitution: was nie verletzt werden darf

Jedes seiner Projekte hat eine Handvoll dauerhafter Dokumente: eine Kurzbeschreibung, den Technologie-Stack, eine Roadmap, Personas, ein Glossar und vor allem **Invarianten** – Regeln, die nie verletzt werden dürfen, etwa zu Sicherheit, Berechtigungen, Performance oder dem Zugriff auf Fremdcode nur über Wrapper. Specs, Pläne und Code werden dagegen geprüft.

Zwei Regeln dazu fand ich besonders wichtig:

- **Agenten ändern die Konstitution nie selbst.** Blockiert ein Agent, weil etwa eine Bibliothek nicht im Stack steht, entscheidet der Mensch – und passt danach die Konstitution an.
- **Progressive Disclosure.** Ein kurzer Index verweist auf Details; jeder Agent liest nur, was er gerade braucht.

## Mit dem Problem kommen, nicht mit der Lösung

Das wertvollste Prinzip aus der ersten Sitzung: **sich dumm stellen.** Man geht nicht mit einer fertigen Lösung zum Agenten, sondern mit dem Problem. Ein Brainstorming-Skill versetzt den Agenten in die Rolle von Berater, Analyst und Architekt: Er fragt nach, prüft die Idee gegen Roadmap und Konstitution und überlegt, was ein wirklich gutes Produkt an dieser Stelle bieten würde.

Was-wäre-wenn-Fragen gehören dabei in den Backlog, nicht in die Spec. Eine Spec beschreibt genau ein Problem: warum, was im Scope ist und was nicht, das erwartete Verhalten und konkrete Akzeptanzkriterien im Given/When/Then-Format – Evidenz statt Bauchgefühl. Nicht alles braucht eine Spec: Für Bugfixes gibt es einen eigenen Ablauf (erst ein Test, der den Fehler beweist, dann der Fix), für Kleinigkeiten einen schlanken „Mach es einfach“-Skill.

## Kleine Aufgaben, frischer Kontext

Der vielleicht größte Hebel für uns: **nicht eine lange Sitzung alles erledigen lassen.** Je mehr eine einzige Sitzung macht, desto näher ist man am Vibe Coding.

Stattdessen:

- Arbeit in schmale Aufgaben zerlegen und jede in einem **eigenen Subagenten** mit frischem Kontext ausführen. Große Kontextfenster helfen nicht gegen nachlassende Qualität in langen Sitzungen.
- Ein Plan legt fest, was parallel laufen kann und was nacheinander kommen muss.
- Jeder Subagent lädt **nur die Regeln, die er braucht** – zum Beispiel über Regeln, die an Dateipfade gebunden sind, statt alles immer zu laden. Bei uns waren fast alle Regeln als „gilt immer“ markiert.
- Kosten und Genauigkeit getrennt bewerten: Werden Regeln mehrfach geladen, steigen die Kosten etwas, die Genauigkeit aber deutlich mehr. Vieles fängt das Caching ohnehin auf.
- Teuer ist vor allem die Planung. Für das eigentliche Coden reicht oft ein kleineres Modell.

Ein schönes Argument dafür: Wie lange Aufgaben Agenten zuverlässig erledigen, wird zwar regelmäßig gemessen und wächst schnell. Wer seine Aufgaben aber so schneidet, dass sie bequem im Bereich nahe 100 % Erfolg liegen, braucht danach nur noch Reviews und kurze Korrekturschleifen.

## Code und Tests getrennt, Reviews unabhängig

Klassisches Test-first hat der MVP für Agenten aufgegeben. Stattdessen:

1. Ein Agent legt zuerst die **Verträge** fest – Schnittstellen und Stubs.
2. Code und Tests entstehen danach in **zwei getrennten Spuren**, die sich nie gegenseitig sehen.
3. **Drei unabhängige Reviews** prüfen: Passen die Tests zur Spec? Passt der Code zur Spec? Passen Code und Tests zueinander? Erzählen nicht alle drei dieselbe Geschichte, stoppt der Lauf.

Die Prüfungen laufen von billig nach teuer: kompilieren, Tests, dann Reviews. Ein eigener Agent analysiert Fehler und gibt sie an die zuständige Spur zurück. Und: Das Review läuft **nie in der Sitzung, die den Code geschrieben hat** – am besten sogar mit einem Modell eines anderen Anbieters, weil ein Modell die eigene Arbeit eher zu wohlwollend beurteilt.

Fehlerfrei wird Code dadurch nicht. Aber es gibt weniger Fehler, und sie sind besser nachvollziehbar, weil Agenten Spuren hinterlassen. Wenn doch etwas durchrutscht, gilt: nicht nur den einzelnen Fehler beheben, sondern die Ursache in der „Maschine“.

## Stil gehört in den Linter

Ein Punkt, der bei uns für Diskussion sorgen wird: Unsere Qualitätsprüfung arbeitet ein großes Regelwerk aus der Zeit vor den Agenten per KI ab. Das kostet viele Tokens, dauert lange und ist nicht reproduzierbar. Vieles davon prüft ein **Linter** mechanisch besser.

Die Empfehlung: jede Regel einzeln hinterfragen, Formatierung in Linter verschieben, deren Ergebnisse die Agenten zurückbekommen, und den Rest durch ein schlankes Set an Prinzipien ersetzen – keine Duplikate, geringe Komplexität, klare Verantwortlichkeiten, kein ungenutzter Code, testbare Strukturen. Dazu eine Regel für Agenten: Code, den man anfasst, verlässt man sauberer, als man ihn vorgefunden hat.

Dahinter steht eine unbequeme Frage. Die Kritik an Agenten-Code betrifft oft Leerzeilen, Reihenfolgen oder Namen – nicht die Fachlichkeit. Wenn aber vor allem Agenten den Code lesen und schreiben, zählt, dass er wartbar und testbar ist, nicht wie er aussieht. Menschen sollen fachlich verantworten, was gebaut wird, nicht die Form des Codes kontrollieren.

## Wo der Mensch bleibt

Im Zielbild steht der Mensch am **Anfang** – was gebaut wird – und am **Ende** – ob das Ergebnis dem Auftrag entspricht. Dazwischen laufen agentische statt menschlicher Prüfungen. Unsere Vision dazu: Ein fertig verfeinertes Work Item wird markiert, der Prozess läuft automatisch durch, und am Ende prüft ein Mensch den Pull Request.

Für Rückfragen in unbeaufsichtigten Läufen hat der MVP einen **Judge-Skill**: Ein Panel aus Personas – Product Owner, Architekt, Fachexperte und betroffene Nutzergruppen – entscheidet anhand von Spec und Evidenz. Ist es sich einig, geht es weiter, mit vollständiger Begründung. Wenn nicht, wird die Spec geparkt und der Mensch entscheidet. Bestimmte Fragen gehen grundsätzlich nie an den Judge. Wichtig ist seine Haltung dazu: Jeder Aufruf des Judges zeigt, dass vorher etwas nicht klar genug beschrieben war. Er ist ein notwendiges Übel, keine Lösung.

Ganz ohne Menschen geht es bei uns ohnehin nicht – regulatorische Vorgaben verlangen eine menschliche Freigabe. Offen ist, wie schlank diese sein darf.

## Skills bauen und testen wie Software

Auch das Regelwerk selbst braucht einen Prozess:

- **Skills entstehen aus der Praxis.** Eine Aufgabe im Dialog lösen, und wenn das Ergebnis passt, den Agenten daraus einen Skill machen lassen. Oder Ziel und Aufgabe beschreiben und den Agenten den Skill bauen lassen, statt den Inhalt vorzuschreiben.
- **Sofort in einer neuen Sitzung testen.** Geht etwas schief, untersucht eine zweite Sitzung das Protokoll der ersten und schlägt Verbesserungen vor.
- **Labs** vergleichen Varianten systematisch, mit festem Budget. Ein Beispiel: Ein zusätzlicher Dokumentationszugriff machte Specs teurer und langsamer, aber nur selten genauer – also wieder abgeschaltet.
- **Modelle benchmarken** mit festen Aufgaben, bei jedem neuen Modell erneut. Das neueste Modell ist nicht immer das beste.

## Und das Team?

Die vielleicht unbequemste Antwort kam auf die Frage, ob das alles für ein großes Entwicklungsteam funktioniert: Viele Leute, die gleichzeitig spec-getrieben Code bauen, werde es nicht geben. Sinnvoll seien kleine Teams von drei bis fünf Personen, die sich auf wenige Apps konzentrieren, dazu ein kleines Team, das das Gerüst aus Skills, Agenten und Regeln für alle pflegt.

Die Rollen ändern sich: Code schreiben und Tests schreiben sind keine eigenen Aufgaben mehr. Weniger Arbeit sieht er trotzdem nicht – sie verteilt sich nur anders. Die meisten Fehler werden künftig keine technischen sein, sondern fachliche Lücken zwischen dem, was der Kunde braucht, und dem, was gebaut wurde. **Gute Anforderungen und gutes Refinement werden zum Engpass.** Und skalieren lässt sich vor allem das Experimentieren: Statt eine von fünf Ideen einen Monat lang umzusetzen, kann man heute alle fünf als Prototyp parallel bauen lassen.

## Wo wir nicht einer Meinung sind

Spannend war eine echte Meinungsverschiedenheit: Für uns sind die **Specs die Quelle der Wahrheit**. Mit OpenSpec bleiben sie nach der Auslieferung lebendig und werden bei jeder Änderung aktualisiert. Für den MVP liegt die Wahrheit im **Code**: Specs sind menschliche Sprache und damit nicht eindeutig, und jede Abstraktion ist undicht. Eine Spec stimme im Moment der Auslieferung – danach sei sie Archäologie. Neue Specs, die alten widersprechen, lösen bei ihm eine Kaskade von Anpassungen aus.

Abgeraten hat er trotzdem ausdrücklich davon, OpenSpec zu ersetzen. Wir werden sehen, ob sich das Risiko auseinanderlaufender Specs bei uns zeigt.

## Wie es weitergeht

Die nächsten Schritte für uns:

- Regeln nach Bedarf laden statt immer alles.
- Aufgaben in eigenen Kontexten ausführen, Tests ohne Sicht auf den Code schreiben, unabhängige Reviews mit einem zweiten Modell.
- Die KI-Stilprüfung durch Linter und ein schlankes Regelset ersetzen.
- Den Judge-Skill und Personas ausprobieren – aber erst beweisen, dass sie funktionieren.

Im Januar treffen wir uns zwei Tage vor Ort. Kein Foliensatz und keine Schulung für alle, sondern eine kleine Gruppe, die gemeinsam baut, was wir brauchen. Ich werde berichten.
