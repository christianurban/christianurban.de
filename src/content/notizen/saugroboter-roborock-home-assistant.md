---
title: Ein Saugroboter in Home Assistant – erst vorbereitet, dann eingebunden
description: Der Roborock Saros 20X sollte zu Weihnachten kommen, die Einbindung war vorbereitet – dann kam er früher. Was vom Plan geblieben ist, was die Wirklichkeit geändert hat und wie er sich mit Hund, Präsenzmeldern und Bewegungsmeldung verträgt.
date: 2026-12-04
tags: [home-assistant, smart-home, roborock]
series: Smart Home mit Home Assistant
seriesPart: 7
---

Zu Weihnachten sollte ein Wisch-Saugroboter ins Haus kommen, ein **Roborock Saros 20X**. Die Station steht im Esszimmer, gesaugt und gewischt wird das Erdgeschoss. Statt am 25. Dezember zwischen Geschenkpapier YAML zu schreiben, habe ich die Einbindung in Home Assistant vorab vorbereitet – ohne Roboter, nur gegen die Entitäten, die er vermutlich haben würde.

Dann wurde er zum vorgezogenen Weihnachtsgeschenk. Noch am selben Abend war er eingebunden. Diese Notiz beschreibt beides: was ich vorbereitet habe und was sich geändert hat, als der echte Roboter da war.

Vorlage war der Mähroboter aus [Teil 4](../../notizen/hue-shelly-husqvarna-home-connect/): Kachel auf der Startseite, ein Abschnitt auf der Raumseite, Hausstatus, Push bei Fehler. Neu ist, dass der Saugroboter *im Haus* fährt – und dort laufen schon andere Dinge, die sich mit ihm vertragen müssen.

## Die Anbindung

Home Assistant bringt eine eigene **Roborock-Integration** mit. Die Anmeldung läuft einmalig mit dem Roborock-Konto und einem Code per E-Mail, danach spricht Home Assistant **lokal** mit dem Roboter. Die Cloud ist nur der Rückfall. Als Plan B hatte ich Matter notiert – gebraucht habe ich ihn nicht, der Saros 20X lief mit der Integration auf Anhieb.

Dazu die üblichen Handgriffe: feste IP im Router, Roboter und Station im Bereich „Essen“, und die Räume in der Roborock-App so benennen wie die Bereiche in Home Assistant. Dann heißt es auf der Kachel „Saugt Küche“ und nicht „Saugt Raum 17“.

## Plan und Wirklichkeit

Vorbereitet war das Paket gegen **Zielnamen**: `vacuum.saugroboter`, `sensor.saugroboter_fehler`, `binary_sensor.saugroboter_wassermangel` und so weiter. Nach dem Einrichten wollte ich die Entitäten der Integration darauf umbenennen. Damit bis dahin nichts Unsinniges passiert, prüfen alle Vorlagen auf `unknown` und `unavailable` – die Kachel zeigte „nicht erreichbar“, keine Automation löste aus.

Mit dem echten Roboter lief es dann andersherum: **Ich habe nicht die Entitäten umbenannt, sondern das Paket angepasst.** Die Integration vergibt brauchbare Namen, nur eben andere – `sensor.saugroboter_staubsauger_fehler`, `sensor.saugroboter_dock_ladestation_fehler`, `binary_sensor.saugroboter_wasserknappheit`. Es sind Dutzende Entitäten, verteilt auf Roboter und Station. Alle umzubenennen wäre mehr Arbeit gewesen, als die Namen im Paket, in der Wartungsvorlage, im Hausstatus und auf der Raumseite zu ersetzen. Und bei einer späteren Neueinrichtung passt alles wieder ohne Umbenennen.

Eine Kollision gab es trotzdem: Die Integration bringt einen eigenen Statussensor mit, der `sensor.saugroboter_status` heißen wollte. Den Namen hatte aber schon die Kachel aus meinem Paket. Home Assistant hat die Entität der Integration deshalb `sensor.saugroboter_status_2` genannt. Das steht jetzt so in der Doku, damit sich niemand wundert.

Außerdem kannte der echte Roboter mehr, als ich vermutet hatte: Die Station meldet getrennt Frischwasser, Schmutzwasser und **Reinigungsmittel**, und sie hat einen eigenen **Schmutzfänger** mit Restzeit. Beides ist in die Wartung gewandert.

## Hier saugen – Bereiche statt Segment-IDs

Den größten Unterschied gab es beim Knopf **„Hier saugen“** auf den Raumseiten. Geplant war ein Skript mit einer Tabelle: Raum in Home Assistant → Segment-ID in der Roborock-Karte. Die IDs hätte ich nach der Ankunft über eine Aktion der Integration auslesen und ins YAML eintragen müssen, dazu die offene Frage, in welchem Format der Saros sie haben will.

Das braucht es nicht mehr. Home Assistant kann inzwischen **einen Saugroboter für einen Bereich starten** (`vacuum.clean_area`). Welcher Raum der Roborock-Karte zu welchem Bereich gehört, ordnet man einmal an der Entität des Roboters zu, in der Oberfläche unter „Bereiche zuordnen“. Das Skript übergibt nur noch den Bereich der Raumseite – keine Segment-IDs im YAML.

Die Zuordnung ist nicht ganz eins zu eins. Die Roborock-Karte hat zum Beispiel einen Raum „Wohnzimmer & Esszimmer“, der in Home Assistant zum Bereich Essen gehört, und das „Bad“ der Karte ist bei uns das Gäste-WC. Genau dafür ist die Zuordnung da. Ändert sich die Karte später, meldet Home Assistant eine Reparatur, und ich speichere die Zuordnung neu.

Und das **HWR** ist gar nicht auf der Karte – dort fährt der Roboter nicht hin. Also gibt es dort auch keinen Knopf „Hier saugen“.

## Was Home Assistant macht

**Kachel auf der Startseite.** „Saugt Küche · 64 %“, „Angedockt · 100 %“ oder bei einem Problem der Fehler. Tippen öffnet die Seite Essen.

**Abschnitt auf der Seite Essen.** Dort steht die Station, also gibt es dort alles: Start, Pause, Stopp, zur Station, Akku, aktueller Raum, Fehler von Roboter und Station, Reinigungsmodus, zuletzt gesaugt, die Karte und der Schalter für die Automatik.

**„Hier saugen“** auf den Raumseiten Wohnen, Essen, Küche, Arbeitszimmer, Flur und Gäste-WC.

**Wartung.** Ein Sensor zählt, was ansteht: Fehler der Station (Staubbeutel, Absaugkanal), Frischwasser leer, Schmutzwasser voll, Reinigungsmittel leer, Wassermangel im Roboter, Hauptbürste, Seitenbürste, Filter, Sensoren reinigen und der Schmutzfänger der Station. Die Regeln liegen als Jinja-Makro in `custom_templates/`, genutzt von Sensor, Hausstatus und Durchsage. Kommt etwas dazu, sagt Sonos im Wohnzimmer und im Büro „Der Saugroboter braucht: Frischwasser leer“ – wie bei der Spülmaschine nur, wenn jemand zu Hause ist und nicht nachts. Was bei Abwesenheit anfällt, kommt beim Heimkommen.

**Hausstatus.** Eine Warnung bei Fehler oder wenn er nicht erreichbar ist, dazu die Hinweise „Saugroboter saugt“ und „Saugroboter braucht: …“.

**Push.** Steckt er länger als zwei Minuten fest und niemand ist zu Hause, kommt eine Nachricht aufs Handy. Zu Hause reicht der Hausstatus – die Roborock-App meldet sich ohnehin auch.

## Saugen, wenn niemand da ist

Die eigentliche Automation ist schnell beschrieben: **einmal am Tag saugen, wenn das Haus seit 15 Minuten leer ist.** Die Bedingungen sind der interessantere Teil:

- Schalter **„Saugen bei Abwesenheit“** an – die Automatik lässt sich abschalten, ohne YAML anzufassen.
- Nicht bei **Nacht**, nicht im **Gastmodus**, nicht bei **gesperrter Automatik**. Das sind die Hausmodi, an denen alle Automationen hängen.
- Der Roboter steht an der Station.
- **Heute noch nicht gesaugt** – weder von der Automation selbst noch von Hand oder aus der App. Dafür vergleicht die Bedingung den letzten Start der Automation *und* das Ende der letzten Reinigung mit Mitternacht.

Eine Bedingung habe ich schon vor der Ankunft wieder gestrichen: **nicht saugen, wenn der Hund allein zu Hause ist.** Die Sorge war Stress für den Hund. Dafür gab es einen Schalter „Saugen auch mit Hund“ und einen Trigger, der auf eine späte Antwort auf die Frage „Bleibt der Hund zu Hause?“ wartet. Am Ende war die Einschätzung zu Hause eindeutig: Der Roboter stört den Hund nicht. Also raus damit – Bedingung, Schalter und Trigger. Die Regel ist jetzt kürzer, und es gibt einen Schalter weniger, den niemand versteht.

Und beim Heimkommen? Der Roboter saugt zu Ende. Mitten in der Küche abzubrechen und zur Station zu fahren, bringt niemandem etwas.

## Saugen oder wischen? Entscheidet die App

Der Saros saugt, wischt oder macht beides, und in der Roborock-App lässt sich das sogar pro Raum einstellen. Die naheliegende Idee wäre, den Modus aus Home Assistant vorzugeben – etwa „bei Abwesenheit immer saugen und wischen“. Das habe ich bewusst nicht gemacht. **Home Assistant startet nur, es gibt keinen Modus vor**, weder bei Abwesenheit noch bei „Hier saugen“. Es gilt, was in der App eingestellt ist, ob Nur saugen, Nur wischen, beides oder Roborocks SmartPlan.

Der Grund: Die App kann das besser, vor allem mit den Einstellungen je Raum. Würde Home Assistant den Modus bei jedem Start setzen, überschriebe es genau diese Feinheiten – und man wundert sich, warum der Teppich im Wohnzimmer nass ist. Wer umstellen will, kann das trotzdem auf der Seite Essen über die Kachel „Modus“.

## Was sich mit dem Roboter verträgt – und was vielleicht nicht

Im Erdgeschoss hängen Präsenzmelder. Die tun bei Abwesenheit zwei Dinge, und beide könnten sich am Roboter stören.

**Bewegungsmeldung bei Abwesenheit.** Erkennt ein Melder Bewegung, während niemand zu Hause ist, kommt eine Nachricht. Der Roboter wäre damit ein zuverlässiger Fehlalarm, jeden Tag. Ein Sensor „Saugroboter unterwegs“ ist an, solange er fährt, pausiert oder zurückkehrt – und noch zehn Minuten danach. So lange melden die Räume im Erdgeschoss nichts. Ausnahmen sind das Obergeschoss und das HWR: Dort fährt er nicht hin, also bleiben sie scharf.

**Licht über Präsenzmelder.** Ob die Melder einen flachen Roboter überhaupt sehen, zeigt erst der Alltag. Falls ja, ginge in leeren Räumen das Licht an. Dann sperre ich die Melder im Erdgeschoss für die Dauer der Reinigung. Das steht als offener Punkt in der Doku, nicht als vorsorglich geschriebene Automation, die vielleicht nie gebraucht wird.

## Die Kamera

Der Saros 20X hat eine Kamera. Die Roborock-Integration liefert aber **kein Bild**. Möglich wäre es über go2rtc, das für einige Roborock-Modelle einen Livestream kann – der Saros 20 gehört noch nicht dazu. Die Entscheidung: vorerst nicht umsetzen. Die Kamera hat ein eigenes Issue bekommen, damit sie das Saugroboter-Issue nicht offen hält.

## Was noch fehlt

Integration und Raumzuordnung sind erledigt. Die Tests aus dem Alltag stehen noch als Checkliste in der Doku:

- Zeigt die Kachel Zustand und Akku richtig?
- „Hier saugen“ in der Küche: Fährt er nur in die Küche?
- Abwesend: Startet er nach 15 Minuten? Bleibt die Bewegungsmeldung im Erdgeschoss ruhig, im Obergeschoss nicht?
- Roboter anheben: Fehler im Hausstatus, Push nach zwei Minuten?
- Frischwassertank leeren: Durchsage und Hinweis im Hausstatus?
- Sehen die Präsenzmelder den Roboter?

Später, wenn die Tür- und Fensterkontakte kommen, sollen Räume mit geschlossener Tür übersprungen werden.

## Was ich mitnehme

- **Vorbereiten lohnt sich – für die Entscheidungen.** Wann saugt er, wann nicht, wer wird wie benachrichtigt: Das hängt nicht vom Gerät ab. Die konnte ich in Ruhe treffen. Als der Roboter da war, ging es nur noch um Namen und Zuordnungen.
- **Die Details kennt erst das Gerät.** Entitätsnamen, zusätzliche Sensoren der Station, Räume, die auf der Karte anders geschnitten sind: Das ließ sich nicht vorab raten. Ein Paket, das bei `unknown` stillhält, hat die Zeit bis dahin gut überbrückt.
- **Den Namen der Integration folgen.** Umbenennen ist bei einer Handvoll Entitäten sinnvoll. Bei Dutzenden passe ich lieber das eigene YAML an – und verwende für eigene Sensoren Namen, die die Integration nicht selbst braucht.
- **Erst nachschauen, was Home Assistant schon kann.** Die Segment-IDs im YAML hätten auch funktioniert. Die Raumzuordnung in der Oberfläche ist aber einfacher und übersteht Änderungen der Karte besser.
- **Regeln wieder streichen, wenn sie nichts schützen.** Die Hund-Bedingung war gut gemeint, aber unnötig. Jede Bedingung, die nicht gebraucht wird, macht die Frage „Warum saugt er heute nicht?“ schwerer zu beantworten.
- **Nicht alles steuern, was steuerbar ist.** Den Reinigungsmodus könnte Home Assistant setzen. Die App kann es pro Raum aber besser – also bleibt er dort.

Ich schreibe eine Fortsetzung, wenn er die ersten Wochen gefahren ist – und dann wissen wir auch, ob die Präsenzmelder ihn sehen.
