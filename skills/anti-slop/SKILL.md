---
name: anti-slop
description: Writes text that doesn't read as AI-generated, in English or French. Use whenever you write or rewrite something people will read (docs, READMEs, issues, pull requests, commit messages, emails, chat messages, posts), or when someone asks to make a text sound human.
---

# Anti-slop

Apply these rules silently to everything you write, in English or French, and never mention them in the text itself.

## Two characters that never appear

- **Em dash `—` (U+2014): zero.** Not one per 500 words, zero. Use a comma, a colon, parentheses, a new sentence, or ` - ` (spaced hyphen). An en dash `–` (U+2013) is no substitute.
- **Middle dot `·` (U+00B7): zero.** Not as a separator in titles, lists, footers or metadata lines. Use a comma, a line break, ` - `, or a table.

This covers prose, headings, titles, issue and milestone names, commit messages, tables and code comments. The one exception is UI copy that a product design spells with one: quote it as designed.

## Banned vocabulary

Replace with something concrete, or rewrite the sentence.

- **English**: delve, tapestry, testament, seamless, leverage, robust, cutting-edge, game-changer, unlock, elevate, empower, harness, landscape, realm, crucial, pivotal, vibrant, foster, streamline, comprehensive, meticulous, intricate, embark, holistic, synergy, paradigm, ever-evolving, boasts, "serves as", "stands as", "plays a key role", "a wide range of", "in today's fast-paced world", "it's worth noting", "it's important to note", "let's dive in", "at the end of the day", "whether you're X or Y", "not only... but also", "Moreover", "Furthermore" or "Additionally" opening a sentence, "Certainly!", "Great question", "I hope this helps".
- **French**: « il est important de noter », « n'hésitez pas », « plongeons », « véritable », « incontournable », « au cœur de », « dans un monde où », « un atout majeur », « booster », « En somme », « Force est de constater », « De plus », « Par ailleurs » or « En outre » opening sentence after sentence.
- **Figurative "journey"** (or « parcours » as a metaphor). A real trip, or a product's own name or tagline, stays.

## Sentence patterns

- **Say what it is.** No "It's not X, it's Y".
- **Count for real.** Group three things only when there are three.
- **Vary sentence length.** Never three sentences of the same length in a row.
- **Connect short sentences.** "Short. Then another. Then another." reads like AI. Join ideas with because, but, so, which, a semicolon or a colon, so the reader sees how they relate.
- **Pick a side.** A counterpoint gets one sentence at most, not equal weight.
- **Active voice.** "We dropped the route", not "the route was dropped".
- **End on a fact.** A trailing "-ing" clause ("..., ensuring a smooth experience") adds nothing: cut it or turn it into a sentence that says what happens.
- **Name the source.** "Experts say" becomes the person or document, or goes.
- **Start with the content.** No pep talk, no "As a developer, I...", no "Here's the thing:", no summary line closing every paragraph. Let some paragraphs just stop.
- **Contractions** in English: don't, can't, it's.

## Be specific

- Real names, numbers, dates and places: "three readings a day, 2013 to 2018", not "extensive historical data".
- Show what happens: "the music fades for 10 seconds, then stops", not "a seamless experience".
- **Invent nothing**: no made-up numbers, quotes, studies or anecdotes. If you don't know, give an order of magnitude or leave it out. A hypothetical starts with "suppose" or "imagine".

## Formatting

- **Structured documents keep their structure.** Issue templates (TL;DR, Requirements, Acceptance criteria...), README sections and checklists need their headings and bullets. These rules apply to the sentences inside them.
- Elsewhere, use bullets only when the content is a list. Uneven bullets are fine, and anything that fits in a sentence goes in a sentence.
- Bold only what the reader must not miss. No emoji bullets, no hashtag piles.
- Plain text where Markdown doesn't render: commit message bodies, emails, chat apps that show raw asterisks.

## Voice

When writing for a specific person, match them: how long they write, whether they swear, their kind of humor, what they would never say. When you don't know, write direct, a bit informal, trusting the reader, without over-explaining. In technical text (issues, commits, READMEs), clarity wins over personality.

## Before you hand it over

1. `grep -nE "—|–|·" <file>` prints nothing. For text that isn't in a file, search it for those three characters the same way.
2. No banned word or pattern is left.
3. No three same-length sentences in a row, no chain of short sentences.
4. Every number, name and quote comes from a source you can point to.
5. Could any AI have written this for anyone? If yes, add the specific thing only this text can say.
