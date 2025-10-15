# Bankjämförelse - Handelsbanken vs SEB

En interaktiv webbapplikation för att jämföra banktjänster och priser mellan Handelsbanken och SEB för både företag och privatpersoner.

## 🏦 Om projektet

Detta projekt är en omfattande jämförelse mellan två av Sveriges största banker - Handelsbanken och SEB. Applikationen ger användare möjlighet att enkelt jämföra priser och tjänster för både företagskunder och privatpersoner.

## ✨ Funktioner

- **Interaktiv jämförelse**: Dynamisk jämförelse mellan Handelsbanken och SEB
- **Dubbel kundtyp**: Separata jämförelser för företag och privatpersoner
- **Sökfunktion**: Möjlighet att söka efter specifika tjänster och priser
- **Kostnadskalkylator**: Separat sida för att beräkna totala kostnader
- **Responsiv design**: Fungerar på både desktop och mobil
- **Tillgänglighet**: ARIA-labels och semantisk HTML för bättre tillgänglighet

## 📁 Projektstruktur

```
bank_comparer/
├── index.html              # Huvudsida med bankjämförelse
├── calculator.html          # Kostnadskalkylator
├── app.js                  # Huvudapplikationslogik
├── styles.css              # CSS-stilar
├── bank_template.json      # Mall för bankdata
├── generell_bankstruktur.md # Översiktlig jämförelse
├── handelsbanken_företag.json      # Handelsbanken företagsdata
├── handelsbanken_privatpersoner.json # Handelsbanken privatdata
├── handelsbanken_privatpersoner.md  # Handelsbanken privatdokumentation
├── handelsbanken.md        # Handelsbanken dokumentation
├── seb_foretag.json       # SEB företagsdata
├── seb_företag.md         # SEB företagsdokumentation
├── seb_privatpersoner.json # SEB privatdata
└── seb_privatpersoner.md  # SEB privatdokumentation
```

## 🚀 Kom igång

### Förutsättningar

- En modern webbläsare med stöd för ES6+
- Lokal webbserver (för att läsa JSON-filer)

### Installation

1. Klona repositoryt:
```bash
git clone https://github.com/dege96/bank_comparer.git
cd bank_comparer
```

2. Starta en lokal webbserver (t.ex. med Python):
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

3. Öppna webbläsaren och gå till `http://localhost:8000`

## 📊 Datastruktur

Projektet använder JSON-filer för att lagra bankdata strukturerat:

- **Företagsdata**: Omfattande priser för företagskunder
- **Privatdata**: Priser och tjänster för privatpersoner
- **Dokumentation**: Markdown-filer med detaljerade beskrivningar

## 🛠️ Teknisk implementation

- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Data**: JSON-baserad datalagring
- **Arkitektur**: Modulär JavaScript-klassstruktur
- **Responsivitet**: CSS Grid och Flexbox
- **Tillgänglighet**: ARIA-attribut och semantisk HTML

## 📈 Framtida utveckling

- [ ] Lägg till fler banker (Swedbank, Nordea, etc.)
- [ ] Implementera databas för dynamisk datauppdatering
- [ ] Lägg till användarautentisering
- [ ] Skapa adminpanel för datahantering
- [ ] Implementera API för externa integrationer

## 🤝 Bidrag

Bidrag är välkomna! Vänligen:

1. Forka projektet
2. Skapa en feature branch (`git checkout -b feature/ny-funktion`)
3. Commita dina ändringar (`git commit -am 'Lägg till ny funktion'`)
4. Pusha till branchen (`git push origin feature/ny-funktion`)
5. Skapa en Pull Request

## 📄 Licens

Detta projekt är öppet källkod och tillgängligt under [MIT License](LICENSE).

## 📞 Kontakt

För frågor eller förslag, öppna gärna en issue på GitHub.

---

**Obs**: Priser och villkor kan ändras. Kontrollera alltid med respektive bank för aktuell information.
