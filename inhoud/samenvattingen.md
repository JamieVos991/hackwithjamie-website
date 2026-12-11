<!--
  SAMENVATTINGEN
  Elke samenvatting begint met een regel met alleen drie streepjes: ---
  Daaronder een paar regels met  naam: waarde  en dan je tekst.

  ---
  vak: Webontwikkeling          (samenvattingen met hetzelfde vak komen bij elkaar)
  datum: 2026-12-10              (mag weg, JJJJ-MM-DD)
  titel: De basis van HTML       (verplicht)
  labels: html, web              (mag weg; woorden om op te zoeken)
  afbeelding: afbeeldingen/schema.png   (mag weg; grote afbeelding onder de titel)
  onderschrift: Hoe de DOM eruitziet    (mag weg)

  ## In het kort                 (elke ## kop wordt een eigen vak)
  Gewone tekst.

  ## Begrippen
  - **Begrip**: uitleg            (een lijst met **begrip**: uitleg wordt een begrippenlijst)

  ![Wat er op de afbeelding staat](afbeeldingen/voorbeeld.png)

  Afbeeldingen zet je in de map afbeeldingen/.
-->

---
vak: Webontwikkeling
datum: 2026-12-10
titel: De basis van HTML
labels: html, web

## In het kort
HTML (HyperText Markup Language) beschrijft de structuur en inhoud van een webpagina. De browser leest de HTML en bouwt daaruit de pagina. CSS bepaalt hoe het eruitziet, JavaScript wat het doet.

## Kernpunten
- Een pagina bestaat uit elementen: meestal een openingstag, inhoud en een sluittag, zoals `<p>tekst</p>`.
- Elementen staan in elkaar genest. Samen vormen ze een boom, de DOM, die JavaScript kan lezen en aanpassen.
- Attributen geven een element extra informatie, zoals `href` bij een link of `alt` bij een afbeelding.
- Elke pagina begint met `<!DOCTYPE html>` en heeft een `<head>` met informatie over de pagina en een `<body>` met wat je ziet.
- Kies het element dat bij de betekenis past (`<nav>`, `<main>`, `<article>`, `<button>`), niet alleen `<div>`. Zo begrijpen zoekmachines en schermlezers je pagina.
- Koppen gaan op volgorde: één `<h1>` per pagina, daaronder `<h2>`, dan `<h3>`.

## Begrippen
- **Tag**: De code tussen punthaken, zoals `<p>` en `</p>`.
- **Element**: Een tag met alles wat erbij hoort: openingstag, inhoud en sluittag.
- **Attribuut**: Extra instelling in de openingstag, als naam en waarde: `href="/contact"`.
- **Leeg element**: Een element zonder inhoud en sluittag, zoals `<img>`, `<br>` en `<input>`.
- **DOM**: Document Object Model: de boom van elementen die de browser van je HTML maakt.
- **Semantische HTML**: Elementen gebruiken om wat ze betekenen, niet om hoe ze eruitzien.

## Voorbeeld
Een complete, kleine pagina.

```
<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <title>Mijn pagina</title>
</head>
<body>
  <h1>Hallo!</h1>
  <p>Lees meer op <a href="https://hackwithjamie.nl">mijn site</a>.</p>
  <img src="foto.jpg" alt="Ik achter mijn laptop">
</body>
</html>
```
