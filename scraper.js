/**
 * Prospecting Wiki Minerals Scraper
 * Run: node scraper.js
 *
 * Requirements: npm install node-fetch cheerio
 */

const fs = require("fs");

// Use dynamic import for node-fetch (ESM module)
(async () => {
  const fetch = (await import("node-fetch")).default;
  const cheerio = require("cheerio");

  const WIKI_BASE = "https://prospecting.miraheze.org";
  const MINERALS_PAGE = `${WIKI_BASE}/wiki/Minerals`;

  // Rarity mapping from class names or text
  const rarityMap = {
    Common: "comun",
    Uncommon: "poco_comun",
    Rare: "raro",
    Epic: "epico",
    Legendary: "legendario",
    Mythic: "mitico",
    Exotic: "exotico",
  };

  console.log("🚀 Starting Prospecting Wiki Scraper...\n");

  /**
   * Fetch and parse a webpage
   */
  async function fetchPage(url) {
    console.log(`📥 Fetching: ${url}`);
    const response = await fetch(url);
    const html = await response.text();
    return cheerio.load(html);
  }

  /**
   * Parse location and chance from text like:
   * "Enchanted Ruins - 0.0000001167% (~1 in 856,598,464)"
   */
  function parseLocationChance(text) {
    // Example: "Enchanted Ruins - 0.0000001167% (~1 in 856,598,464)"
    const match = text.match(/^(.+?)\s*-\s*([\d.e-]+)%/);
    if (match) {
      return {
        location: match[1].trim(),
        chance_percent: parseFloat(match[2]),
      };
    }
    return null;
  }

  /**
   * Scrape individual mineral page for locations, chances, and rarity
   */
  async function scrapeMineralPage(mineralName) {
    const url = `${WIKI_BASE}/wiki/${encodeURIComponent(mineralName.replace(/ /g, "_"))}`;

    try {
      const $ = await fetchPage(url);
      const locations = [];
      let rarity = "comun"; // default

      // === SCRAPE RARITY FROM INFOBOX ===
      const infobox = $("table.infobox");
      if (infobox.length) {
        // Find the row with "Rarity:" in th
        infobox.find("tr").each((i, row) => {
          const th = $(row).find("th").first();
          if (th.text().trim().toLowerCase().includes("rarity")) {
            const td = $(row).find("td").first();
            const rarityText = td.text().trim();

            // Map to our rarity keys
            for (const [rarityName, rarityKey] of Object.entries(rarityMap)) {
              if (rarityText.toLowerCase().includes(rarityName.toLowerCase())) {
                rarity = rarityKey;
                break;
              }
            }
          }
        });
      }

      // === SCRAPE LOCATIONS & CHANCES ===
      let locationsList = null;

      // Method 1: Find h2 containing "Locations" and get next ul sibling
      const h2 = $('h2:contains("Locations")').first();
      if (h2.length) {
        const heading = h2.parent(".mw-heading");
        if (heading.length) {
          locationsList = heading.nextAll("ul").first();
        } else {
          locationsList = h2.nextAll("ul").first();
        }
      }

      // Method 2: Find by ID if method 1 fails
      if (!locationsList || !locationsList.length) {
        const headingById = $(
          "#Locations_\\&_Chances, #Locations_\\&amp\\;_Chances, #Locations",
        ).parent();
        if (headingById.length) {
          locationsList = headingById.nextAll("ul").first();
        }
      }

      if (locationsList && locationsList.length) {
        locationsList.find("li").each((i, elem) => {
          // Get location name from <a> text content (NOT title attribute)
          // Because title is the wiki page name, text is the actual location name
          const link = $(elem).find("a").first();
          const locationName = link.length ? link.text().trim() : null;
          const fullText = $(elem).text().trim();

          // Parse the percentage
          const percentMatch = fullText.match(/([\d.e-]+)%/);

          if (locationName && percentMatch) {
            locations.push({
              location: locationName,
              chance_percent: parseFloat(percentMatch[1]),
            });
          }
        });
      }

      return { locations, rarity };
    } catch (error) {
      console.error(`❌ Error scraping ${mineralName}:`, error.message);
      return { locations: [], rarity: "comun" };
    }
  }

  /**
   * Main scraper function
   */
  async function scrapeMinerals() {
    const $ = await fetchPage(MINERALS_PAGE);
    const minerals = [];
    const seenMinerals = new Set();

    console.log("📋 Scraping minerals list...\n");

    // Find all tabber sections (Common, Uncommon, Rare, etc.)
    const tables = $(".mineral-table");

    for (let tableIdx = 0; tableIdx < tables.length; tableIdx++) {
      const table = tables.eq(tableIdx);

      // Determine rarity from parent tabber section
      const tabberPanel = table.closest('[class*="tabber"]').prev();
      let rarity = "comun"; // default

      // Try to find rarity from context
      const parentText = table.parent().parent().text();
      for (const [rarityName, rarityKey] of Object.entries(rarityMap)) {
        if (parentText.includes(rarityName)) {
          rarity = rarityKey;
          break;
        }
      }

      console.log(`📊 Processing table (rarity: ${rarity})...`);

      // Process each row
      const rows = table.find("tbody tr");

      for (let i = 0; i < rows.length; i++) {
        const row = rows.eq(i);
        const nameCell = row.find("td").first();
        const mineralLink = nameCell.find("a[title]").first();

        if (mineralLink.length === 0) continue;

        const mineralName = mineralLink.attr("title").trim();

        // Skip if already processed
        if (seenMinerals.has(mineralName)) {
          console.log(`⏭️  Skipping duplicate: ${mineralName}`);
          continue;
        }

        seenMinerals.add(mineralName);
        console.log(`🔍 Processing: ${mineralName}`);

        // Scrape individual mineral page for locations, chances & rarity
        const { locations, rarity: scrapedRarity } =
          await scrapeMineralPage(mineralName);

        if (locations.length > 0) {
          minerals.push({
            mineral: mineralName,
            rarity: scrapedRarity,
            locations: locations,
          });
          console.log(
            `   ✅ Found ${locations.length} location(s) - Rarity: ${scrapedRarity}`,
          );
        } else {
          console.log(`   ⚠️  No locations found`);
        }

        // Small delay to avoid overwhelming the server
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }

    return minerals;
  }

  /**
   * Merge new data with existing minerals.json
   */
  function mergeWithExisting(newMinerals) {
    let existingData = { minerals: [] };

    try {
      if (fs.existsSync("minerals.json")) {
        const fileContent = fs.readFileSync("minerals.json", "utf8");
        existingData = JSON.parse(fileContent);
      }
    } catch (error) {
      console.log("⚠️  No existing minerals.json found, creating new file");
    }

    // Create a map of existing minerals
    const existingMap = new Map();
    existingData.minerals.forEach((mineral) => {
      existingMap.set(mineral.mineral, mineral);
    });

    // Merge/update with new data
    newMinerals.forEach((newMineral) => {
      existingMap.set(newMineral.mineral, newMineral);
    });

    // Convert back to array and sort
    const mergedMinerals = Array.from(existingMap.values()).sort((a, b) =>
      a.mineral.localeCompare(b.mineral),
    );

    return { minerals: mergedMinerals };
  }

  /**
   * Save data to file
   */
  function saveData(data, filename = "minerals.json") {
    fs.writeFileSync(filename, JSON.stringify(data, null, 2), "utf8");
    console.log(`\n💾 Saved to ${filename}`);
  }

  // Main execution
  try {
    const scrapedMinerals = await scrapeMinerals();

    console.log(`\n📊 Summary:`);
    console.log(`   Total minerals scraped: ${scrapedMinerals.length}`);

    const mergedData = mergeWithExisting(scrapedMinerals);
    console.log(`   Total minerals in database: ${mergedData.minerals.length}`);

    // Save backup
    const timestamp = new Date().toISOString().replace(/:/g, "-").split(".")[0];
    saveData(mergedData, `minerals_backup_${timestamp}.json`);

    // Save to main file
    saveData(mergedData, "minerals.json");

    console.log("\n✨ Scraping completed successfully!");
  } catch (error) {
    console.error("\n❌ Fatal error:", error);
    process.exit(1);
  }
})();
