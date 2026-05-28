require('dotenv').config();
const { sequelize } = require('../config/db');
const Guide = require('../models/Guide');

const tromsoGuideData = {
  id: 'tromso-northern-lights',
  slug: 'tromso-northern-lights',
  country: 'Norway',
  title: 'Tromso Northern Lights',
  subtitle: 'The Complete Arctic Experience in Norway',
  heroImage: 'https://res.cloudinary.com/dwt48llcd/image/upload/v1234567890/travels-together/tromso-hero.jpg',
  region: 'EUROPE',
  category: 'TRAVEL GUIDES',
  
  intro: [
    'TROMSO is a must-visit destination in NORWAY.',
    'Explore our curated list of tips and tricks for your next voyage to this beautiful place.',
    'From local secrets to hidden gems, we\'ve got you covered.'
  ],

  quickOverview: [
    {
      label: 'Location Under Auroral Oval',
      value: [
        'Sits directly under the auroral oval',
        'Higher chances of seeing aurora than many other locations',
        'Frequent activity even at moderate geomagnetic levels'
      ]
    },
    {
      label: 'Accessibility',
      value: [
        'Direct flights available',
        'Wide range of accommodations',
        'Strong tourism infrastructure'
      ]
    },
    {
      label: 'Guided Aurora Chasing',
      value: [
        'Professional tours operate daily',
        'Guides actively chase clear skies',
        'Significantly improves aurora chances'
      ]
    },
    {
      label: 'Scenic Landscapes',
      value: [
        'Mountains, fjords, and coastal views',
        'Stunning backdrops for photography',
        'Arctic wilderness'
      ]
    }
  ],

  sections: [
    {
      title: 'Best Time to See Northern Lights in Tromso',
      cards: [
        {
          title: 'October to November',
          items: [
            'Moderate temperatures',
            'Increasing aurora activity',
            'Less snow but good viewing conditions'
          ]
        },
        {
          title: 'December to January',
          items: [
            'Polar Night period',
            'Minimal daylight',
            'Long hours of darkness',
            'Higher chances of aurora sightings'
          ]
        },
        {
          title: 'February to March',
          items: [
            'Best overall months',
            'Better weather conditions',
            'More daylight for activities',
            'High aurora probability'
          ]
        }
      ],
      insight: 'Clear skies matter more than high KP in Tromso. Cloud cover is the biggest challenge for aurora viewing.'
    },
    {
      title: 'How to See Northern Lights in Tromso',
      cards: [
        {
          title: 'Join a Guided Tour',
          items: [
            'Most reliable option',
            'Guides monitor weather and solar data',
            'They drive to clear sky locations'
          ]
        },
        {
          title: 'Self Chasing',
          items: [
            'Check cloud forecasts daily',
            'Monitor aurora activity levels',
            'Drive away from city lights'
          ]
        },
        {
          title: 'Best Locations Near Tromso',
          items: [
            'Kvaløya Island',
            'Sommarøy',
            'Lyngen Alps region'
          ]
        }
      ]
    },
    {
      title: 'Northern Lights Viewing Strategy',
      list: [
        'Stay at least 3 to 5 nights',
        'Check cloud cover daily',
        'Use guided tours for higher success',
        'Move to clearer areas if possible',
        'Peak viewing time is late evening'
      ]
    },
    {
      title: 'Winter Activities in Tromso',
      cards: [
        {
          title: 'Dog Sledding',
          items: ['Ride through Arctic landscapes with huskies']
        },
        {
          title: 'Snowmobiling',
          items: ['Explore remote snow-covered areas']
        },
        {
          title: 'Whale Watching',
          items: ['Available from November to January']
        },
        {
          title: 'Fjord Tours',
          items: ['Experience frozen coastal landscapes']
        }
      ]
    },
    {
      title: 'What to Pack for Tromso',
      list: [
        'Thermal base layers',
        'Insulated jacket',
        'Waterproof outerwear',
        'Snow boots',
        'Gloves and hat',
        'Wind protection (important due to coastal conditions)'
      ]
    },
    {
      title: 'Travel Tips for Tromso',
      list: [
        'Book tours early during peak season',
        'Do not rely on one night for aurora',
        'Stay flexible with plans',
        'Check weather forecasts frequently',
        'Avoid city lights when viewing aurora'
      ]
    }
  ],

  faqs: [
    {
      q: 'Is Tromso the best place to see Northern Lights?',
      a: 'Yes, Tromso is one of the best places due to its location under the auroral oval, accessibility, and strong tourism infrastructure with professional aurora chasing tours.'
    },
    {
      q: 'Can you see Northern Lights every night in Tromso?',
      a: 'No, visibility depends on cloud cover and aurora activity. Staying 3-5 nights significantly increases your chances of seeing them.'
    },
    {
      q: 'How many days are needed in Tromso?',
      a: 'A minimum of 3-5 nights is recommended to maximize your chances of seeing the Northern Lights and experiencing other winter activities.'
    },
    {
      q: 'Is Tromso very cold in winter?',
      a: 'Temperatures range from -5°C to -15°C, but coastal winds can make it feel colder. Proper layering is essential.'
    },
    {
      q: 'Do you need a tour to see Northern Lights in Tromso?',
      a: 'Not required, but highly recommended. Guides monitor weather and drive to clear sky locations, significantly improving your chances.'
    }
  ]
};

async function addTromsoGuide() {
  try {
    console.log('🔄 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connected\n');

    console.log('📝 Adding Tromso Northern Lights Guide...');
    
    // Check if guide already exists
    const existing = await Guide.findOne({ where: { slug: 'tromso-northern-lights' } });
    
    if (existing) {
      console.log('⚠️  Guide already exists. Updating...');
      await Guide.update(tromsoGuideData, { where: { slug: 'tromso-northern-lights' } });
      console.log('✅ Guide updated successfully!');
    } else {
      await Guide.create(tromsoGuideData);
      console.log('✅ Guide created successfully!');
    }

    console.log('\n📊 Guide Details:');
    console.log('   Country:', tromsoGuideData.country);
    console.log('   Title:', tromsoGuideData.title);
    console.log('   Region:', tromsoGuideData.region);
    console.log('   Category:', tromsoGuideData.category);
    console.log('   Quick Overview Cards:', tromsoGuideData.quickOverview.length);
    console.log('   Content Sections:', tromsoGuideData.sections.length);
    console.log('   FAQs:', tromsoGuideData.faqs.length);

    console.log('\n✅ Tromso Northern Lights Guide added successfully!');
    console.log('🌐 View it at: http://localhost:5173/travel-guide/tromso-northern-lights');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

addTromsoGuide();
