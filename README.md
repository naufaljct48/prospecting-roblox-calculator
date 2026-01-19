# 🎮 Prospecting Calculator

A modern, responsive drop rate calculator for the Roblox game **Prospecting**. Calculate your chances of getting specific minerals based on your Luck and Capacity stats.

[![Live Demo](https://img.shields.io/badge/Live-Demo-blue?style=for-the-badge)](https://naufaljct48.github.io/prospecting-roblox-calculator/)
[![Last Updated](https://img.shields.io/badge/Last%20Updated-19%2F01%2F2026-green?style=for-the-badge)](https://github.com/naufaljct48/prospecting-roblox-calculator)

## ✨ Features

- 🎯 **Accurate Calculations** - Real-time drop rate calculations based on in-game mechanics
- 🌓 **Dark/Light Mode** - Automatic theme switching with localStorage persistence
- 🔍 **Advanced Filtering** - Search by mineral name, rarity, or location
- 📊 **Detailed Statistics** - See chances for 50% and 90% probability
- 🎨 **Semantic Color Coding** - Each rarity has distinct colors for easy identification
- 📱 **Fully Responsive** - Works seamlessly on desktop, tablet, and mobile
- ⚡ **Auto-Update Data** - Built-in web scraper to fetch latest mineral data from wiki

## 🎨 Rarity Colors

- ⚪ **Common** - Gray
- 🟢 **Uncommon** - Green
- 🔵 **Rare** - Blue
- 🟣 **Epic** - Purple
- 🟡 **Legendary** - Gold
- 🌈 **Mythic** - Rainbow Gradient
- 🔴 **Exotic** - Red

## 🚀 Usage

### Online Version

Simply visit the [**Live Demo**](https://naufaljct48.github.io/prospecting-roblox-calculator/) and start calculating!

### Local Development

1. **Clone the repository**

   ```bash
   git clone https://github.com/naufaljct48/prospecting-roblox-calculator.git
   cd prospecting-roblox-calculator
   ```

2. **Open with Live Server**
   - Use VS Code with Live Server extension, OR
   - Use Python's HTTP server:
     ```bash
     python -m http.server 8000
     ```
   - Open `http://localhost:8000` in your browser

3. **Or simply open `index.html`** (if you don't need to reload minerals.json)

## 🔄 Updating Mineral Data

The project includes an automated web scraper to fetch the latest mineral data from the [Prospecting Wiki](https://prospecting.miraheze.org/wiki/Minerals).

### Prerequisites

```bash
npm install
```

### Run Scraper

```bash
npm run scrape
```

The scraper will:

- ✅ Fetch all minerals from the wiki
- ✅ Extract location and drop rate data
- ✅ Automatically detect rarity from infoboxes
- ✅ Create timestamped backups
- ✅ Update `minerals.json` with latest data

## 🛠️ Tech Stack

- **Frontend**
  - HTML5
  - [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
  - Vanilla JavaScript (ES6+)
  - [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) - Modern font
  - [Lucide Icons](https://lucide.dev/) - Beautiful icon set

- **Data Scraper**
  - Node.js
  - [Cheerio](https://cheerio.js.org/) - HTML parsing
  - [node-fetch](https://www.npmjs.com/package/node-fetch) - HTTP requests

## 📁 Project Structure

```
prospecting-calculator/
├── index.html           # Main calculator UI
├── minerals.json        # Mineral data (auto-updated by scraper)
├── scraper.js          # Web scraper for wiki data
├── package.json        # NPM dependencies
├── .gitignore          # Git ignore rules
└── README.md           # This file
```

## 🎯 How It Works

The calculator uses the official Prospecting game formula:

```javascript
rolls_per_attempt = luck × 0.65 × √capacity
chance_per_attempt = 1 - (1 - base_chance)^rolls
```

This gives you:

- **Per Attempt %** - Chance per single prospecting attempt
- **Attempts for 50%** - How many attempts for 50% chance
- **Attempts for 90%** - How many attempts for 90% chance

## 📸 Screenshots

![Calculator Interface](https://via.placeholder.com/800x400?text=Add+Screenshot+Here)

## 🤝 Contributing

Contributions are welcome! Feel free to:

- Report bugs
- Suggest new features
- Submit pull requests
- Update mineral data

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🔗 Links

- [Prospecting Wiki](https://prospecting.miraheze.org/wiki/Minerals)
- [Report Issues](https://github.com/naufaljct48/prospecting-roblox-calculator/issues)

---

Made with ❤️ by [naufaljct48](https://github.com/naufaljct48)
