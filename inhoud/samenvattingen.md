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
labels: HTML, Web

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

---
vak: Besturingssystemen
datum: 2026-12-12
titel: Linux CLI Basics 3
labels: Linux, Terminal, Nano, Teksteditor

## In het kort
Tot nu toe zette je tekst in een bestand met `echo` en `>` of `>>`. Voor één regel werkt dat, maar voor bestanden met veel regels is het onhandig. Daarvoor gebruik je een teksteditor in de terminal. De makkelijkste om mee te beginnen is nano. Een krachtiger alternatief is Vim.

## Tekst bewerken met nano
Met `nano` open je een bestand om het te bewerken. Bestaat het bestand nog niet, dan maakt nano het aan.

```
nano <bestandsnaam>
```

```
$ nano notities.txt
  GNU nano 7.2                notities.txt                Modified

Hallo, dit is mijn eerste bestand.
Ik kan hier meerdere regels typen.


^G Help      ^O Write Out  ^W Where Is   ^K Cut       ^X Exit
```

Je kunt meteen typen. Met de pijltjes ga je naar een andere regel en met Enter begin je een nieuwe regel. Bovenaan zie je *Modified* zodra je iets hebt veranderd dat nog niet is opgeslagen.

Onderaan staan de sneltoetsen. Het teken `^` betekent Ctrl, dus `^X` is Ctrl + X. `M-` betekent Alt.

- `Ctrl + O`: Opslaan (*write out*). Druk daarna op Enter om de naam te bevestigen.
- `Ctrl + X`: Nano afsluiten. Heb je niet opgeslagen, dan vraagt nano of je dat nog wilt.
- `Ctrl + W`: Zoeken naar tekst (*where is*).
- `Ctrl + K`: De hele regel knippen.
- `Ctrl + U`: Plakken wat je hebt geknipt.
- `Ctrl + _`: Naar een regelnummer springen.
- `Ctrl + C`: Laten zien op welke regel je staat.
- `Alt + U`: Ongedaan maken.

Na het afsluiten controleer je met `cat notities.txt` of je tekst er echt in staat.

---
vak: Besturingssystemen 
datum: 2026-12-12
titel: Linux CLI Basics 2
labels: Linux, Terminal, SSH, Remote access, Netwerk

## In het kort
Servers staan meestal niet naast je, maar ergens in een datacenter of in de cloud. Om ze te beheren of te onderzoeken log je op afstand in met SSH. Je krijgt dan een terminal op die andere computer, via een versleutelde verbinding.

## Kernpunten
- Met SSH bedien je een andere computer via het netwerk, alsof je ervoor zit. Alles gaat via de command line.
- De verbinding is versleuteld: wachtwoorden en commando's zijn onderweg niet te lezen voor anderen.
- Om in te loggen heb je het IP-adres van de computer nodig en een gebruikersnaam en wachtwoord van een account dat daar bestaat.
- Na het inloggen draait elk commando op de andere computer, niet op je eigen. Aan de prompt zie je waar je zit.
- In cybersecurity gebruik je SSH overal: om servers te beheren, om in te loggen op oefenmachines in een CTF en om te controleren of een server goed beveiligd is.

## Begrippen
- **SSH**: Secure Shell: een protocol om veilig op afstand in te loggen op een computer.
- **Protocol**: Afspraken over hoe twee computers met elkaar communiceren.
- **IP-adres**: Het adres van een computer in een netwerk, zoals `10.10.12.34`.
- **Versleuteling**: Gegevens onleesbaar maken voor iedereen behalve de ontvanger.
- **Remote access**: Een computer op afstand gebruiken, via het netwerk.
- **Prompt**: De tekst voor je cursor, zoals `jamie@server:~$`. Die laat zien als wie en op welke computer je werkt.

## Inloggen op een andere computer (SSH)
SSH (Secure Shell) is een protocol waarmee twee computers veilig met elkaar praten over een netwerk. Alles wat je verstuurt wordt versleuteld, zodat niemand onderweg kan meelezen. Pas op de andere computer wordt het weer leesbaar. Dat idee, gegevens beschermen terwijl ze onderweg zijn, is een basis van cybersecurity.

Met SSH log je in op een computer op afstand en gebruik je hem alsof je ervoor zit. Veel Linux-servers hebben geen bureaublad, dus je werkt via de command line.

Je hebt twee dingen nodig:

- **IP-adres**: Het adres van de computer waarop je wilt inloggen.
- **Gebruiker en wachtwoord**: Een account dat op die computer bestaat.

```
ssh <gebruiker>@<ip-adres>
```

```
$ ssh jamie@10.10.12.34
jamie@10.10.12.34's password:
Welcome to Ubuntu 24.04.1 LTS
jamie@server:~$
```

Na het inloggen verandert de prompt: je ziet nu de naam van de andere computer. Elk commando dat je typt, draait vanaf dan op die computer en niet op je eigen. Met `exit` log je weer uit.

Let op: als je het wachtwoord typt, zie je niets verschijnen, ook geen sterretjes. Dat is een beveiliging. Typ het wachtwoord gewoon en druk op Enter.

## Opties meegeven aan een commando
Zonder extra's doet een commando alleen zijn basistaak. Met een optie verander je wat het doet. Een optie is een streepje met een letter, zoals `-a`, of twee streepjes met een woord, zoals `--all`. Zo'n optie heet ook een argument, flag of switch.

`ls` laat bijvoorbeeld geen verborgen bestanden zien. Met `-a` wel:

```
$ ls
folder1
$ ls -a
.verborgen  folder1
```

Bestanden en mappen waarvan de naam met een punt begint, zijn verborgen.

- `-a`: Korte vorm, één streepje en een letter.
- `--all`: Lange vorm van dezelfde optie, twee streepjes en een woord.

## Welke opties zijn er? (--help)
Veel commando's hebben de optie `--help`. Die laat alle opties zien, met een korte uitleg en hoe je het commando gebruikt.

```
$ ls --help
Usage: ls [OPTION]... [FILE]...
  -a, --all             do not ignore entries starting with .
  -A, --almost-all      do not list implied . and ..
  -l                    use a long listing format
...
```

## De handleiding lezen (man)
Met `man` (manual) open je de handleiding van een commando, net als de handleiding bij een nieuwe telefoon. Je ziet daar welke opties er zijn en wat ze doen, met meer uitleg dan bij `--help`.

```
$ man ls
```

- **Pijltjes of spatie**: Door de handleiding scrollen.
- **/woord**: Zoeken naar een woord in de handleiding.
- **q**: De handleiding sluiten.

## Bestanden en mappen beheren
Met deze vijf commando's maak, kopieer, verplaats en verwijder je bestanden en mappen.

- `touch`: Maakt een nieuw, leeg bestand.
- `mkdir`: Make directory: maakt een nieuwe map.
- `cp`: Copy: kopieert een bestand of map.
- `mv`: Move: verplaatst een bestand of map. Hiermee geef je een bestand ook een nieuwe naam.
- `rm`: Remove: verwijdert een bestand of map.

```
$ touch notitie.txt
$ mkdir oefenen
$ cp notitie.txt kopie.txt
$ mv kopie.txt oefenen/
$ mv notitie.txt nieuwe-naam.txt
$ rm nieuwe-naam.txt
$ ls oefenen
kopie.txt
```

Let op: `rm` verwijdert meteen, er is geen prullenbak. Voor een map gebruik je `rm -r` (recursive) en `cp -r`, zodat alles in de map meegaat.

## De mappenstructuur van Linux
Alles in Linux begint bij één map: `/`, de root. Alle andere mappen hangen daaronder, als takken aan een boom.

![De belangrijkste mappen onder de root](afbeeldingen/linux-mappen.png)

- `/bin`: Programma's die je als commando gebruikt, zoals `ls` en `cp`.
- `/etc`: Instellingen van het systeem, zoals `os-release` en `passwd`.
- `/home`: De thuismappen van de gebruikers, zoals `/home/jamie`.
- `/opt`: Extra software die je zelf installeert.
- `/tmp`: Tijdelijke bestanden. Iedereen mag hier schrijven en na een herstart is het leeg.
- `/usr`: Programma's en bestanden van gebruikers, de meeste software staat hier.
- `/var`: Bestanden die steeds veranderen, zoals logbestanden in `/var/log`.

In cybersecurity zijn vooral `/etc` (instellingen en gebruikers), `/var/log` (wat er is gebeurd) en `/tmp` (waar aanvallers vaak hun bestanden neerzetten) interessant.

---
vak: Besturingssystemen 
datum: 2026-12-11
titel: Linux CLI Basics 1
labels: Linux, Terminal, Bash, Commando's

## In het kort
In cybersecurity zit Linux overal: op servers, in securitytools en in hacking omgevingen. Maar voordat je iets kunt verdedigen of onderzoeken, moet je eerst weten hoe je je door Linux beweegt met de command line (CLI).

## Kernpunten
- De terminal is een tekstgebaseerde interface waarmee je een Linux-systeem bedient. In plaats van te klikken in een GUI typ je commando's die de computer vertellen wat hij moet doen.
- Professionals gebruiken de terminal omdat het sneller is dan klikken en omdat het meer controle geeft. Sommige securitytools werken bovendien alleen in de terminal.

## Begrippen
- **Terminal**: Het venster waarin je commando's typt.
- **CLI**: Command-line interface: een computer bedienen door tekst te typen.
- **GUI**: Graphical user interface: een computer bedienen met vensters, knoppen en de muis.
- **Shell**: Het programma dat je commando's leest en uitvoert, meestal Bash.
- **Map**: Een plek waar bestanden staan, in het Engels directory.

## Waar ben ik?
Met `pwd` (print working directory) zie je in welke map je nu staat.

```
$ pwd
/home/jamie
```

## Wie ben ik?
Met `whoami` zie je met welke gebruiker je bent ingelogd. Bij een onderzoek of CTF is dit vaak het eerste wat je checkt: ben je een gewone gebruiker of `root`?

```
$ whoami
jamie
```

## Op welk systeem zit ik?
Met `uname -a` (all) krijg je in één regel alle informatie over het systeem.

```
$ uname -a
Linux laptop 6.8.0-45-generic #45-Ubuntu SMP x86_64 x86_64 x86_64 GNU/Linux
```

- **Linux**: Het systeem draait op de Linux-kernel.
- **laptop**: De hostnaam, de naam van de computer.
- **6.8.0-45-generic**: De versie van de kernel. Handig om op te zoeken of er bekende lekken in zitten.
- **x86_64**: Het type processor, hier 64-bit.
- **GNU/Linux**: Het soort besturingssysteem: de Linux-kernel plus de GNU-tools.

Met alleen `uname` zie je alleen de naam: `Linux`.

## Wat staat er in deze map?
Met `ls` (list) zie je welke bestanden en mappen er in de map staan waar je nu bent.

```
$ ls
Bureaublad  Documenten  Downloads  notities.txt
```

Met extra opties zie je meer:

- `ls -l`: Laat alles onder elkaar zien, met rechten, eigenaar, grootte en datum.
- `ls -a`: Laat ook verborgen bestanden zien, dat zijn bestanden die met een punt beginnen, zoals `.bashrc`.
- `ls -la`: Combineert de twee: alles, ook verborgen bestanden, met details.

```
$ ls -la
drwxr-xr-x  5 jamie jamie 4096 dec 11 10:12 .
drwxr-xr-x  3 root  root  4096 dec  1 09:00 ..
-rw-r--r--  1 jamie jamie  220 dec  1 09:00 .bashrc
drwxr-xr-x  2 jamie jamie 4096 dec 11 10:05 Documenten
-rw-r--r--  1 jamie jamie   42 dec 11 10:12 notities.txt
```

## Waar staat dit bestand?
Met `find` zoek je een bestand op naam, in een map en alle mappen daaronder.

```
find <beginpunt> -name <bestandsnaam>
```

- `~`: Je eigen thuismap, bijvoorbeeld `/home/jamie`. Een handig beginpunt.
- `-name`: Zoek op de precieze naam van het bestand.

```
$ find ~ -name mission_brief.txt
/home/jamie/Documenten/missie/mission_brief.txt
```

Linux doorzoekt elke map onder het beginpunt, dus het kan even duren. Vindt hij het bestand, dan krijg je het volledige pad terug.

## Naar een map gaan
Met `cd` (change directory) ga je naar een andere map. Gebruik het pad uit `find`, maar zonder de bestandsnaam aan het eind. Met `ls` controleer je daarna of het bestand er echt staat.

```
$ cd /home/jamie/Documenten/missie
$ ls
mission_brief.txt
```

- `cd ~`: Terug naar je thuismap.
- `cd ..`: Eén map omhoog.

## Hoeveel ruimte is er nog?
Met `df -h` zie je hoe vol de schijven zijn. Handig voordat je grote tools draait of logbestanden gaat bekijken. De `-h` staat voor *human readable*: je ziet `2G` of `500M` in plaats van lange getallen in bytes.

```
$ df -h
Filesystem      Size  Used Avail Use% Mounted on
/dev/root        70G   12G   58G  17% /
tmpfs           1.9G     0  1.9G   0% /dev/shm
tmpfs           774M  1.2M  773M   1% /run
```

- `/dev/root`: De hoofdschijf. Hier 70G groot, 12G gebruikt en 17% vol.
- `tmpfs`: Tijdelijke opslag in het werkgeheugen (RAM), niet op de schijf. Na een herstart is het leeg.
- `/dev/shm`: Gedeeld geheugen dat programma's gebruiken om gegevens uit te wisselen.

## Een systeembestand lezen
In de map `/etc` bewaart Linux instellingen en informatie over het systeem. Met `cat` laat je de inhoud van een bestand zien.

```
$ cd /etc
$ ls
fstab  hosts  os-release  passwd  resolv.conf  ...
$ cat os-release
PRETTY_NAME="Ubuntu 24.04.1 LTS"
NAME="Ubuntu"
VERSION_ID="24.04"
VERSION="24.04.1 LTS (Noble Numbat)"
ID=ubuntu
ID_LIKE=debian
```

`os-release` vertelt welke Linux-versie (distributie) er draait, duidelijker dan `uname`. Hier is het Ubuntu 24.04, gebaseerd op Debian.

- `/etc`: De map met instellingen van het systeem.
- `cat`: Laat de inhoud van een bestand zien.
- `os-release`: Bestand met de naam en versie van de distributie.
