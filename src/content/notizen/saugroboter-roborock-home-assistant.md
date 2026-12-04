---
title: Ein Saugroboter in Home Assistant – vorbereitet, bevor er da ist
description: Der Roborock Saros 20X kommt zu Weihnachten. Anbindung, Kachel, Hausstatus und das Saugen bei Abwesenheit stehen schon – und die Frage, wie er sich mit Präsenzmeldern und Bewegungsmeldung verträgt.
date: 2026-12-04
tags: [home-assistant, smart-home, roborock]
series: Smart Home mit Home Assistant
seriesPart: 7
---

Zu Weihnachten kommt ein Wisch-Saugroboter ins Haus, ein **Roborock Saros 20X**. Die Station steht im Esszimmer, gesaugt und gewischt wird das Erdgeschoss. Statt am 25. Dezember zwischen Geschenkpapier YAML zu schreiben, habe ich die Einbindung in Home Assistant schon jetzt vorbereitet. Wenn er da ist, sind nur noch ein paar Entitäten umzubenennen und ein paar IDs einzutragen.

Vorlage war der Mähroboter aus [Teil 4](../../notizen/hue-shelly-husqvarna-home-connect/): Kachel auf der Startseite, ein Abschnitt auf der Raumseite, Hausstatus, Push bei Fehler. Neu ist, dass der Saugroboter *im Haus* fährt – und dort laufen schon andere Dinge, die sich mit ihm vertragen müssen.

## Die Anbindung

Home Assistant bringt eine eigene **Roborock-Integration** mit. Die Anmeldung läuft einmalig mit dem Roborock-Konto und einem Code per E-Mail, danach spricht Home Assistant **lokal** mit dem Roboter. Die Cloud ist nur der Rückfall. Laut Berichten anderer Nutzer läuft der Saros 20 damit. Falls nicht, gibt es **Matter** als lokale Alternative, dann mit weniger Entitäten.

Dazu die üblichen Handgriffe: feste IP im Router, Gerät im Bereich „Essen“, und die Räume in der Roborock-App genauso benennen wie die Bereiche in Home Assistant. Dann heißt es auf der Kachel „Saugt Küche“ und nicht „Saugt Raum 17“.

## Zielnamen statt echter Entitäten

Ohne Roboter gibt es noch keine Entitäten. Ich habe deshalb festgelegt, wie sie heißen *sollen* – `vacuum.saugroboter`, `sensor.saugroboter_batterie`, `binary_sensor.saugroboter_wassermangel` und so weiter – und das ganze Paket gegen diese Namen geschrieben. Die Doku enthält eine Tabelle: Zielname, Bedeutung und wie die Entität in der Integration heißt. Nach dem Einrichten benenne ich um, und alles passt.

Damit bis dahin nichts Unsinniges passiert, prüfen alle Vorlagen auf `unknown` und `unavailable`. Die Kachel zeigt „nicht erreichbar“, der Wartungssensor zählt null, keine Automation löst aus. Das [Umbenennen nach einem festen Schema](../../notizen/hue-shelly-husqvarna-home-connect/) mache ich ohnehin bei jeder Integration – hier steht es eben vorher fest statt nachher.

## Was Home Assistant macht

**Kachel auf der Startseite.** „Saugt Küche · 64 %“, „Angedockt · 100 %“ oder bei einem Problem der Fehler. Tippen öffnet die Seite Essen.

**Abschnitt auf der Seite Essen.** Dort steht die Station, also gibt es dort alles: Start, Pause, Stopp, zur Station, Akku, aktueller Raum, Fehler von Roboter und Station, Reinigungsmodus, zuletzt gesaugt, die Karte und die Schalter für die Automatik.

**„Hier saugen“ auf jeder Raumseite im Erdgeschoss.** Ein Knopf, der genau diesen Raum reinigen lässt. Dahinter steckt ein Skript, das den Raum auf seine Segment-ID in der Roborock-Karte abbildet. Die IDs gibt es erst mit der Karte. Solange eine fehlt, erscheint eine Meldung statt eines stillen Fehlschlags.

**Wartung.** Ein Sensor zählt, was ansteht: Fehler der Station (Staubbeutel, Absaugkanal), Frischwasser leer, Schmutzwasser voll, Hauptbürste, Seitenbürste, Filter, Sensoren reinigen. Die Regeln liegen als Jinja-Makro in `custom_templates/`, genutzt von Sensor, Hausstatus und Durchsage. Kommt etwas dazu, sagt Sonos im Wohnzimmer und im Büro „Der Saugroboter braucht: Frischwasser leer“ – wie bei der Spülmaschine nur, wenn jemand zu Hause ist und nicht nachts. Was bei Abwesenheit anfällt, kommt beim Heimkommen.

**Hausstatus.** Eine Warnung bei Fehler oder wenn er nicht erreichbar ist, dazu die Hinweise „Saugroboter saugt“ und „Saugroboter braucht: …“.

**Push.** Steckt er länger als zwei Minuten fest und niemand ist zu Hause, kommt eine Nachricht aufs Handy. Zu Hause reicht der Hausstatus – die Roborock-App meldet sich ohnehin auch.

## Saugen, wenn niemand da ist

Die eigentliche Automation ist schnell beschrieben: **einmal am Tag saugen, wenn das Haus seit 15 Minuten leer ist.** Die Bedingungen sind der interessantere Teil:

- Schalter **„Saugen bei Abwesenheit“** an – die Automatik lässt sich abschalten, ohne YAML anzufassen.
- Nicht bei **Nacht**, nicht im **Gastmodus**, nicht bei **gesperrter Automatik**. Das sind die Hausmodi, an denen alle Automationen hängen.
- Der Roboter steht an der Station.
- **Heute noch nicht gesaugt** – weder von der Automation selbst noch von Hand oder aus der App. Dafür vergleicht die Bedingung den letzten Start der Automation *und* das Ende der letzten Reinigung mit Mitternacht.

Eine Bedingung habe ich vor dem Merge wieder gestrichen: **nicht saugen, wenn der Hund allein zu Hause ist.** Die Sorge war Stress für den Hund. Dafür gab es schon einen Schalter „Saugen auch mit Hund“ und eine Automation, die auf eine späte Antwort auf die Frage „Bleibt der Hund zu Hause?“ wartet. Am Ende war die Einschätzung zu Hause eindeutig: Der Roboter stört den Hund nicht. Also raus damit – Bedingung, Schalter und Trigger. Die Regel ist jetzt kürzer, und es gibt einen Schalter weniger, den niemand versteht.

Und beim Heimkommen? Der Roboter saugt zu Ende. Mitten in der Küche abzubrechen und zur Station zu fahren, bringt niemandem etwas.

## Saugen oder wischen? Entscheidet die App

Der Saros saugt, wischt oder macht beides, und in der Roborock-App lässt sich das sogar pro Raum einstellen. Die naheliegende Idee wäre, den Modus aus Home Assistant vorzugeben – etwa „bei Abwesenheit immer saugen und wischen“. Das habe ich bewusst nicht gemacht. **Home Assistant startet nur, es gibt keinen Modus vor**, weder bei Abwesenheit noch bei „Hier saugen“. Es gilt, was in der App eingestellt ist, ob Nur saugen, Nur wischen, beides oder Roborocks SmartPlan.

Der Grund: Die App kann das besser, vor allem mit den Einstellungen je Raum. Würde Home Assistant den Modus bei jedem Start setzen, überschriebe es genau diese Feinheiten – und man wundert sich, warum der Teppich im Wohnzimmer nass ist. Wer umstellen will, kann das trotzdem auf der Seite Essen über die Kachel „Modus“.

## Was sich mit dem Roboter verträgt – und was vielleicht nicht

Im Erdgeschoss hängen Präsenzmelder. Die tun bei Abwesenheit zwei Dinge, und beide könnten sich am Roboter stören.

**Bewegungsmeldung bei Abwesenheit.** Erkennt ein Melder Bewegung, während niemand zu Hause ist, kommt eine Nachricht. Der Roboter wäre damit ein zuverlässiger Fehlalarm, jeden Tag. Ein Sensor „Saugroboter unterwegs“ ist an, solange er fährt, pausiert oder zurückkehrt – und noch zehn Minuten danach. So lange meldet das Erdgeschoss nichts. Das Obergeschoss bleibt scharf, dort fährt er nicht.

**Licht über Präsenzmelder.** Ob die Melder einen flachen Roboter überhaupt sehen, weiß ich erst, wenn er da ist. Falls ja, ginge in leeren Räumen das Licht an. Dann sperre ich die Melder im Erdgeschoss für die Dauer der Reinigung. Das steht als offener Punkt in der Doku, nicht als vorsorglich geschriebene Automation, die vielleicht nie gebraucht wird.

## Die Kamera

Der Saros 20X hat eine Kamera. Die Roborock-Integration liefert aber **kein Bild**. Möglich wäre es über go2rtc, das für einige Roborock-Modelle einen Livestream kann. Der Saros 20 gehört noch nicht dazu, das Issue dazu ist offen. Nach der Ankunft probiere ich es aus. Klappt es, kommt das Bild auf die Seite Sicherheit, neben die Kamera für den Hund. Sonst bleibt es offen – ein Muss ist das nicht.

## Was noch fehlt

Die Liste für Weihnachten steht in der Doku, als Checkliste:

- Integration einrichten, Entitäten auf die Zielnamen umbenennen
- Segment-IDs der Räume aus der Karte holen und eintragen – und prüfen, in welchem Format der Saros sie will; manche neuere Modelle erwarten eine andere Struktur
- „Hier saugen“ in der Küche: Fährt er nur in die Küche?
- Abwesend: Startet er nach 15 Minuten? Bleibt die Bewegungsmeldung im Erdgeschoss ruhig?
- Roboter anheben: Fehler im Hausstatus, Push nach zwei Minuten?
- Präsenzmelder und Kamera testen

Später, wenn die Tür- und Fensterkontakte kommen, sollen Räume mit geschlossener Tür übersprungen werden.

## Was ich mitnehme

- **Vorbereiten lohnt sich.** Die Entscheidungen – wann saugt er, wann nicht, wer wird wie benachrichtigt – hängen nicht vom Gerät ab. Die konnte ich in Ruhe treffen, ohne einen Roboter, der schon im Weg steht.
- **Zielnamen sind ein Vertrag.** Wenn die Namen vorher feststehen, ist das Umbenennen nach dem Einrichten eine Liste zum Abhaken statt einer Suche durch Dashboards und Automationen.
- **Neue Geräte treffen auf alte Regeln.** Der Roboter selbst war schnell beschrieben. Mehr Gedanken brauchte, was er mit dem auslöst, was schon da ist: Bewegungsmeldung und Präsenzlicht.
- **Regeln wieder streichen, wenn sie nichts schützen.** Die Hund-Bedingung war gut gemeint, aber unnötig. Jede Bedingung, die nicht gebraucht wird, macht die Frage „Warum saugt er heute nicht?“ schwerer zu beantworten.
- **Nicht alles steuern, was steuerbar ist.** Den Reinigungsmodus könnte Home Assistant setzen. Die App kann es pro Raum aber besser – also bleibt er dort.
- **Offenes offen lassen.** Präsenzmelder und Kamera stehen als Fragen in der Doku, nicht als Code auf Verdacht.

Ich schreibe eine Fortsetzung, wenn er die ersten Wochen gefahren ist – und dann wissen wir auch, ob die Präsenzmelder ihn sehen.
