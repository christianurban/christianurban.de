---
title: Gefunden werden – strukturierte Daten, RSS und llms.txt in Astro
description: Wie diese Seite Suchmaschinen, Feedreadern und KI-Assistenten sagt, was auf ihr steht – mit JSON-LD, einem RSS-Feed und einer llms.txt, alles beim Build erzeugt. Und was davon nachweislich etwas bringt.
date: 2026-12-26
tags: [astro, seo, ki]
draft: true
---

Eine Seite zu veröffentlichen heißt noch nicht, dass sie jemand findet. Sitemap, `robots.txt` und ein paar strukturierte Daten auf der Startseite hatte diese Seite schon. Dazugekommen sind drei Dinge: **strukturierte Daten für jeden Beitrag**, ein **RSS-Feed** und eine **`llms.txt`** für KI-Assistenten. Alle drei entstehen beim Build aus denselben Markdown-Dateien wie die Beiträge, ganz ohne zusätzliches Paket.

Der Aufwand war klein. Interessanter ist die Frage, was es bringt, und da fällt die Antwort je nach Baustein sehr unterschiedlich aus.

## Strukturierte Daten: sagen, was die Seite ist

Für Menschen ist klar, was auf einer Beitragsseite Titel, Autor und Datum ist. Eine Maschine muss es aus dem HTML erraten – oder man sagt es ihr. Dafür gibt es das Vokabular von [schema.org](https://schema.org/), eingebettet als JSON-LD im `<head>`. Alles Nötige steht schon im Frontmatter:

```astro
---
const articleData = {
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: title,
  description,
  datePublished: date.toISOString(),
  dateModified: (updated ?? date).toISOString(),
  inLanguage: 'de-DE',
  keywords: tags.join(', '),
  author,
};
---
<script type="application/ld+json" set:html={JSON.stringify(articleData)} />
```

Das ist gekürzt. Auf den Beitragsseiten kommt noch eine `BreadcrumbList` dazu, also der Pfad von der Startseite über die Rubrik zum Beitrag. Die Startseite beschreibt die Person und die Website.

## RSS: alt, aber nicht veraltet

Der [RSS-Feed](../../feed.xml) enthält alle Beiträge mit Titel, Beschreibung, Datum und Tags. Wer mitlesen möchte, braucht dafür keinen Algorithmus, keinen Newsletter und kein Konto.

Für Astro gibt es das fertige Paket `@astrojs/rss`. Hier reicht ein eigener Endpunkt mit rund 30 Zeilen: `src/pages/feed.xml.ts` läuft beim Build und schreibt eine Datei. Wichtig ist nur, Sonderzeichen wie `&` und `<` zu maskieren, sonst ist das XML kaputt. Damit Feedreader den Feed von selbst finden, steht im `<head>` ein Verweis:

```html
<link rel="alternate" type="application/rss+xml" title="Christian Urban" href="/feed.xml" />
```

## llms.txt: ein Inhaltsverzeichnis für KI

Die [`llms.txt`](https://llmstxt.org/) ist ein Vorschlag für eine Markdown-Datei, die einem Sprachmodell kompakt erklärt, was es auf einer Seite gibt: eine Überschrift, eine kurze Zusammenfassung, dann Listen mit Links. [Meine](../../llms.txt) sieht im Prinzip so aus:

```markdown
# Christian Urban

> Notizen und Gedanken zu Softwareentwicklung mit KI, GitHub und DevOps. …

## Notizen

- [Volltextsuche für statische Seiten mit Pagefind](https://…): Suche ohne Server, …
```

Auch sie ist ein kleiner Endpunkt, der alle Beiträge durchgeht. Ein neuer Beitrag steht damit automatisch drin, und Entwürfe bleiben draußen, weil dieselbe Funktion die Beiträge liefert wie für die Übersichtsseiten.

## Bringt das etwas?

**Strukturierte Daten: ja, mit Einschränkung.** Google schreibt in seinem [Leitfaden zu KI-Funktionen in der Suche](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), dass sie für KI-Antworten nicht nötig sind. Empfohlen werden sie trotzdem, weil sie Voraussetzung für erweiterte Suchergebnisse sein können.

**RSS: ja, für alle, die es nutzen.** Der Nutzen hängt nicht davon ab, ob eine Suchmaschine mitspielt.

**llms.txt: bisher kaum.** Im selben Leitfaden steht, dass die Google-Suche solche Dateien ignoriert; sie schaden nicht und helfen nicht. Dazu passt eine [Auswertung von Ahrefs](https://ahrefs.com/blog/llmstxt-study/) über rund 137.000 Domains: 97 % der vorhandenen `llms.txt`-Dateien wurden im Mai 2026 kein einziges Mal abgerufen. Von den Abrufen, die es gab, kam etwa ein Fünftel von KI-Bots. Unter den einzelnen KI-Bots lag GPTBot vorn, direkt dahinter Claude Code.

Das deutet an, wo die Datei sinnvoll sein kann: weniger für die Suche, eher für Agenten, die gezielt auf einer Seite nachschlagen. Für eine Produktdokumentation ist das ein gutes Argument. Für eine persönliche Seite ist es eher ein Experiment, das nichts kostet, weil niemand die Datei pflegen muss.

## Stolperfallen

- **JSON-LD braucht `set:html`.** Astro wertet Ausdrücke in geschweiften Klammern innerhalb von `<script>` nicht aus. Ohne `set:html` steht der Quelltext auf der Seite statt der Daten.
- **HTTP-Header gehen verloren.** Der Endpunkt setzt für den Feed `application/rss+xml`. Bei einer statischen Seite bleibt davon nur die Datei übrig, den Typ bestimmt der Webserver anhand der Endung. Ausgeliefert wird hier `application/xml`.
- **Absolute URLs.** Feed, `llms.txt` und JSON-LD werden außerhalb der Seite gelesen und brauchen vollständige Adressen. Mit `new URL(pfad, site)` stimmt die Domain, der [Basispfad](../astro-github-pages-basispfad/) muss aber schon im Pfad stecken.

## Mein Fazit

Strukturierte Daten und RSS würde ich bei jeder Seite mit Beiträgen einbauen. Die `llms.txt` ist eine Wette: billig genug, um sie einzugehen, aber nichts, wovon ich mir Besucher verspreche. Alle drei helfen Maschinen nur dabei, Inhalte zu verstehen. Lesenswert müssen die Beiträge schon selbst sein.
