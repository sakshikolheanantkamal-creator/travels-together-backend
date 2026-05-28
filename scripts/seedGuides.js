const { sequelize } = require('../config/db');
const Guide = require('../models/Guide');

const megaMenuRegions = [
  { 
    id: "TRENDING", 
    categories: [
      { title: "POPULAR", items: ["NORWAY", "FINLAND", "ICELAND", "JAPAN", "ITALY", "VIETNAM", "GREECE", "THAILAND"] },
      { title: "TRAVEL GUIDES", items: ["TROMSO NORTHERN LIGHTS", "SCANDINAVIA WINTER", "FINNISH LAPLAND", "NORTHERN LIGHTS SECRETS", "BEST OF ASIA", "EUROPE PACKING GUIDE"] }
    ]
  },
  { 
    id: "EUROPE", 
    categories: [
      { title: "POPULAR", items: ["FRANCE", "GERMANY", "GREECE", "ITALY", "NORWAY", "SPAIN", "SWITZERLAND", "ICELAND"] },
      { title: "TRAVEL GUIDES", items: ["EUROPE WINTER PACKING", "SCANDINAVIA SECRETS", "MEDITERRANEAN GEMS", "ALPINE ADVENTURES", "PARIS CITY GUIDE"] }
    ]
  },
  { 
    id: "ASIA", 
    categories: [
      { title: "POPULAR", items: ["JAPAN", "THAILAND", "BALI", "INDIA", "VIETNAM", "SOUTH KOREA", "SRI LANKA", "SINGAPORE"] },
      { title: "TRAVEL GUIDES", items: ["DISCOVER JAPAN", "SOUTHEAST ASIA SECRETS", "HIMALAYAN TREKKING", "BALI EXPLORER", "INDIA CULTURAL GUIDE"] }
    ]
  },
  { 
    id: "NORTH AMERICA", 
    categories: [
      { title: "POPULAR", items: ["USA", "CANADA", "MEXICO", "NEW YORK", "CALIFORNIA", "BANFF", "FLORIDA", "ALASKA"] },
      { title: "TRAVEL GUIDES", items: ["USA NATIONAL PARKS", "CANADIAN ROCKIES", "MEXICO BEACH GUIDE", "NYC INSIDER", "ALASKA WILDERNESS"] }
    ]
  },
  { 
    id: "SOUTH AMERICA", 
    categories: [
      { title: "POPULAR", items: ["BRAZIL", "ARGENTINA", "PERU", "CHILE", "COLOMBIA", "ECUADOR"] },
      { title: "TRAVEL GUIDES", items: ["MACHU PICCHU GUIDE", "AMAZON SURVIVAL", "PATAGONIA TREKS", "RIO CARNIVAL TIPS"] }
    ]
  },
  { 
    id: "AFRICA", 
    categories: [
      { title: "POPULAR", items: ["SOUTH AFRICA", "EGYPT", "MOROCCO", "KENYA", "TANZANIA", "NAMIBIA"] },
      { title: "TRAVEL GUIDES", items: ["SAFARI SECRETS", "PYRAMIDS OF GIZA", "MARRAKECH INSIDER", "KILIMANJARO TREK"] }
    ]
  },
  { 
    id: "AUSTRALIA", 
    categories: [
      { title: "POPULAR", items: ["SYDNEY", "MELBOURNE", "BRISBANE", "PERTH", "ADELAIDE", "CAIRNS"] },
      { title: "TRAVEL GUIDES", items: ["OUTBACK ADVENTURES", "GREAT BARRIER REEF", "TASMANIA GUIDE", "COASTAL DRIVES"] }
    ]
  },
  { 
    id: "ANTARCTICA", 
    categories: [
      { title: "POPULAR", items: ["DRAKE PASSAGE", "SOUTH POLE", "KING GEORGE ISLAND"] },
      { title: "TRAVEL GUIDES", items: ["EXPEDITION GEAR", "WILDLIFE SPOTTING", "PHOTOGRAPHY TIPS"] }
    ]
  }
];

async function seed() {
  try {
    await sequelize.authenticate();
    console.log('Database connected.');
    await sequelize.sync({ alter: true });

    for (const region of megaMenuRegions) {
      for (const cat of region.categories) {
        for (const label of cat.items) {
          const slug = label.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
          
          const [guide, created] = await Guide.findOrCreate({
            where: { slug: slug },
            defaults: {
              id: `seed-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
              title: label,
              slug: slug,
              region: region.id,
              category: cat.title,
              intro: [],
              sections: []
            }
          });

          if (created) {
            console.log(`Created: ${label} in ${region.id} (${cat.title})`);
          } else {
            // Update region and category if already exists to match legacy data
            guide.region = region.id;
            guide.category = cat.title;
            await guide.save();
            console.log(`Updated: ${label}`);
          }
        }
      }
    }
    console.log("Seeding completed successfully!");
  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    process.exit();
  }
}

seed();
