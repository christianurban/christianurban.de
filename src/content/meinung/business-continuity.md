---
title: Business Continuity ist spannend, wichtig – und komplexer, als man denkt
description: Ein Tag Workshop zu Business Continuity hat gezeigt, wie viel hinter „Wir haben doch ein Backup“ steckt. Warum ich mich auf unseren neuen Managed Service freue und warum mich die Frage nach einer Cloud in Deutschland ohne Azure besonders reizt.
date: 2026-12-04
tags: [business-continuity, cloud, managed-services, azure]
---

Heute haben wir uns einen ganzen Tag lang in einem Workshop mit Business Continuity beschäftigt. Am Ende stand die Grundlage für einen neuen Managed Service, den wir gerade entwickeln. Mein Fazit nach diesem Tag: Das Thema ist unglaublich spannend, es ist wichtig – und es ist deutlich komplexer, als es auf den ersten Blick wirkt.

## „Wir haben doch ein Backup“

Fragt man in einem Unternehmen nach dem Notfallkonzept, hört man oft diesen Satz. Ein Backup ist aber nur der Anfang. Die eigentlichen Fragen kommen danach:

- **Funktioniert die Wiederherstellung?** Eine Sicherung, die nie zurückgespielt wurde, ist eine Hoffnung, kein Nachweis.
- **Wohin stelle ich wieder her?** Wenn der Serverraum abgebrannt ist, hilft das beste Backup nichts ohne eine Umgebung, in der es laufen kann.
- **In welcher Reihenfolge?** Kein Fileserver ohne Domain Controller, kein Druck ohne Datenbank. Wir haben im Workshop eine Wand voller Abhängigkeiten gezeichnet – und dabei sogar eine Abhängigkeit gefunden, die wir bisher falsch eingeschätzt hatten.
- **Wer darf überhaupt noch etwas tun?** Wenn die Anmeldung über die Cloud nicht geht, braucht es Notfallzugänge – im Zweifel auf Papier, versiegelt im Tresor.
- **Wo liegt die Anleitung?** Ein Runbook, das nur im ausgefallenen System liegt, nützt im Ernstfall niemandem.

Jede dieser Fragen ist für sich lösbar. Komplex wird es, weil alle zusammenhängen.

## Die Szenarien machen es greifbar

Was mir im Workshop besonders gefallen hat: Wir haben nicht abstrakt über „Ausfälle“ gesprochen, sondern über konkrete Szenarien. Ransomware verschlüsselt alles. Ein Admin-Konto wird übernommen und löscht die Sicherungen gleich mit. Der Cloud-Tenant ist gesperrt. Eine Lizenz läuft ab. Die einzige Person, die den Wiederanlauf kennt, ist im Urlaub. Ein Zertifikat ist abgelaufen, und niemand hat es gemerkt.

Am Ende standen über zwanzig solcher Szenarien auf der Liste – technische, organisatorische und menschliche. Für jedes haben wir überlegt, was dagegen hilft. Und jedes Mal fiel auf: Die Technik ist selten das Schwierigste. Schwierig sind die Entscheidungen. Wie lange darf ein Ausfall dauern? Wie viele Daten dürfen verloren gehen? Wer entscheidet im Notfall, dass jetzt umgeschaltet wird? Und was kostet das alles?

## Testen, üben, testen

Der vielleicht wichtigste Grundsatz, den wir festgehalten haben: **Eine Sicherung zählt erst, wenn die Wiederherstellung getestet ist.** Deshalb gehören zum Service automatische Restore-Tests mit Protokoll und regelmäßige Notfallübungen mit den Kunden. Nach jeder Übung werden die Runbooks aktualisiert – Pflicht, nicht Kür.

Das klingt nach Aufwand, und das ist es auch. Aber genau das unterscheidet ein Notfallkonzept, das im Ordner steht, von einem, das im Ernstfall trägt. Spätestens mit NIS2 wollen Prüfer genau diesen Nachweis sehen.

## Eine zweite Sicherung in Deutschland

Der Teil, der mich persönlich am meisten reizt: eine **redundante Zweitsicherung in einem deutschen Rechenzentrum**. Unser Notbetrieb läuft in Azure. Was aber, wenn genau dort das Problem liegt – ein kompromittierter Tenant, eine Störung beim Hyperscaler, ein gesperrtes Konto? Dann braucht es eine Kopie, die davon völlig unabhängig ist: unveränderbar, mit eigenen Zugängen, an einem Ort, den ein Angreifer mit Admin-Rechten in der Cloud nicht erreicht.

Und dann kommt die eigentlich spannende Frage: **Bekommen wir dort auch alles zum Laufen – ganz ohne Azure?** Eine Kopie zu haben ist das eine. Aus dieser Kopie heraus tatsächlich wiederherzustellen, ohne auf ein einziges Werkzeug, Skript oder Konto in Azure angewiesen zu sein, ist das andere. Ich bin gespannt, wie weit wir damit kommen. Das wäre echte Unabhängigkeit, nicht nur eine zweite Ablage.

Dass das Thema gerade jetzt so viel Aufmerksamkeit bekommt, ist kein Zufall. Die Frage, wie abhängig wir von einzelnen großen Cloud-Anbietern sind, stellt sich gerade vielen. Business Continuity ist ein sehr praktischer Weg, sie ehrlich zu beantworten.

## Mein Fazit

Business Continuity ist kein Projekt, das man einmal abschließt. Es ist ein Kreislauf aus Sichern, Wiederherstellen, Testen und Üben – und aus vielen Entscheidungen, die man lieber vor dem Ernstfall trifft als mittendrin. Genau deshalb finde ich es richtig, das als Managed Service anzubieten: Die wenigsten Unternehmen haben die Zeit, das selbst dauerhaft sauber zu betreiben.

Ich freue mich auf die nächsten Monate. Der Weg bis zum Pilot ist lang, und auf dem Plan stehen einige offene Fragen. Aber selten hat sich ein Thema gleichzeitig so wichtig und so spannend angefühlt.
