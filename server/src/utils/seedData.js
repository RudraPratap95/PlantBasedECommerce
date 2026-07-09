const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('../models/Category');
const Product = require('../models/Product');
const connectDB = require('../config/database');

// Load env vars (adjust path if needed, assuming running from server root)
dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    console.log('✅ Database connected');

    // Clear existing data
    await Category.deleteMany({});
    await Product.deleteMany({});
    console.log('✅ Old data cleared');

    // 1. Create Categories
    const categoriesData = [
      { name: 'Indoor Plants', description: 'Plants suitable for indoor environments' },
      { name: 'Outdoor Plants', description: 'Plants that thrive outdoors' },
      { name: 'Succulents', description: 'Drought-resistant plants with thickened parts' },
      { name: 'Flowering Plants', description: 'Plants that produce flowers' },
      { name: 'Air Purifying Plants', description: 'Plants known to clean the air' },
      { name: 'Low Maintenance Plants', description: 'Easy to care for plants' },
      { name: 'Pet-Friendly Plants', description: 'Safe for pets' }
    ];

    const createdCategories = await Category.insertMany(categoriesData);
    console.log(`✅ ${createdCategories.length} categories created`);

    // Map category names to IDs for easy access
    const categoryMap = {};
    createdCategories.forEach(cat => {
      categoryMap[cat.name] = cat._id;
    });

    // 2. Create Products
    const productsData = [
      {
        name: "Rose Plant",
        price: 160,
        imageUrl: "/images/rose.jpg",
        description: "Rose plants are classic flowering plants known for their beauty and fragrance.",
        sunlight: "Full sunlight (6–8 hours)",
        watering: "Water daily, avoid waterlogging",
        benefits: ["Beautiful flowers", "Pleasant fragrance", "Enhances garden aesthetics"],
        stock: 50,
        category: categoryMap['Flowering Plants']
      },
      {
        name: "Tulsi Plant",
        price: 100,
        imageUrl: "/images/tulsi.jpg",
        description: "Tulsi is a sacred medicinal plant widely used in Ayurveda.",
        sunlight: "Partial to full sunlight",
        watering: "Water every alternate day",
        benefits: ["Boosts immunity", "Air purifying", "Medicinal properties"],
        stock: 100,
        category: categoryMap['Outdoor Plants']
      },
      {
        name: "Money Plant",
        price: 250,
        imageUrl: "/images/money-plant.jpg",
        description: "Money plants are popular indoor plants believed to bring prosperity.",
        sunlight: "Indirect sunlight",
        watering: "Twice a week",
        benefits: ["Improves indoor air quality", "Low maintenance", "Attractive foliage"],
        stock: 75,
        category: categoryMap['Indoor Plants']
      },
      {
        name: "Mango Tree",
        price: 180,
        imageUrl: "/images/mango.jpg",
        description: "Mango trees are fruit-bearing plants that thrive in warm climates.",
        sunlight: "Full sunlight",
        watering: "2–3 times a week",
        benefits: ["Produces delicious fruits", "Long-living tree", "Good shade provider"],
        stock: 30,
        category: categoryMap['Outdoor Plants']
      },
      {
        name: "Aloe Vera",
        price: 140,
        imageUrl: "/images/aloe-vera.jpg",
        description: "Aloe Vera is a succulent plant known for its healing gel.",
        sunlight: "Indirect sunlight",
        watering: "Once a week",
        benefits: ["Medicinal gel", "Low maintenance", "Skin care benefits"],
        stock: 50,
        category: categoryMap['Succulents']
      },
      {
        name: "Snake Plant",
        price: 220,
        imageUrl: "/images/snake-plant.jpg",
        description: "Snake plants are hardy indoor plants with upright leaves.",
        sunlight: "Low to indirect sunlight",
        watering: "Once every 10 days",
        benefits: ["Air purifier", "Very low maintenance", "Modern look"],
        stock: 50,
        category: categoryMap['Indoor Plants']
      },
      {
        name: "Areca Palm",
        price: 300,
        imageUrl: "/images/areca-palm.png",
        description: "Areca palms are decorative indoor plants with feathery leaves.",
        sunlight: "Bright indirect sunlight",
        watering: "Twice a week",
        benefits: ["Improves air humidity", "Decorative look", "Air purifying"],
        stock: 40,
        category: categoryMap['Air Purifying Plants']
      },
      {
        name: "Jasmine Plant",
        price: 190,
        imageUrl: "/images/jasmine.jpg",
        description: "Jasmine plants are flowering plants famous for their fragrance.",
        sunlight: "Full sunlight",
        watering: "Daily in summer",
        benefits: ["Fragrant flowers", "Stress relieving", "Attracts pollinators"],
        stock: 60,
        category: categoryMap['Flowering Plants']
      },
      {
        name: "Neem Tree",
        price: 210,
        imageUrl: "/images/neem.jpg",
        description: "Neem is a medicinal tree widely used in traditional remedies.",
        sunlight: "Full sunlight",
        watering: "2–3 times a week",
        benefits: ["Medicinal uses", "Natural pesticide", "Air purification"],
        stock: 30,
        category: categoryMap['Outdoor Plants']
      },
      {
        name: "Peace Lily",
        price: 260,
        imageUrl: "/images/peace-lily.jpg",
        description: "Peace lilies are elegant indoor plants with white blooms.",
        sunlight: "Low to medium light",
        watering: "Twice a week",
        benefits: ["Air purifier", "Beautiful flowers", "Low maintenance"],
        stock: 40,
        category: categoryMap['Air Purifying Plants']
      },
      {
        name: "Bamboo Plant",
        price: 180,
        imageUrl: "/images/bamboo.jpg",
        description: "Lucky bamboo plants are believed to bring good fortune.",
        sunlight: "Indirect sunlight",
        watering: "Keep roots in water",
        benefits: ["Symbol of luck", "Low maintenance", "Decorative"],
        stock: 100,
        category: categoryMap['Indoor Plants']
      },
      {
        name: "Spider Plant",
        price: 150,
        imageUrl: "/images/spider-plant.jpg",
        description: "Spider plants are easy-to-grow indoor plants.",
        sunlight: "Indirect sunlight",
        watering: "Once a week",
        benefits: ["Air purifying", "Pet friendly", "Fast growing"],
        stock: 80,
        category: categoryMap['Indoor Plants']
      },
      {
        name: "Lavender Plant",
        price: 230,
        imageUrl: "/images/lavender.jpg",
        description: "Lavender plants are aromatic herbs with calming fragrance.",
        sunlight: "Full sunlight",
        watering: "Once a week",
        benefits: ["Stress relief", "Pleasant fragrance", "Medicinal uses"],
        stock: 60,
        category: categoryMap['Flowering Plants']
      },
      {
        name: "Mint Plant",
        price: 90,
        imageUrl: "/images/mint.jpg",
        description: "Mint plants are fast-growing herbs used in cooking and drinks.",
        sunlight: "Partial sunlight",
        watering: "Daily",
        benefits: ["Culinary use", "Refreshing aroma", "Easy to grow"],
        stock: 100,
        category: categoryMap['Outdoor Plants']
      },
      {
        name: "Curry Leaf Plant",
        price: 120,
        imageUrl: "/images/curry-leaf.jpg",
        description: "Curry leaf plants are commonly used in Indian cooking.",
        sunlight: "Full sunlight",
        watering: "Alternate days",
        benefits: ["Cooking ingredient", "Medicinal benefits", "Easy maintenance"],
        stock: 90,
        category: categoryMap['Outdoor Plants']
      },
      {
        name: "Hibiscus Plant",
        price: 170,
        imageUrl: "/images/hibiscus.jpg",
        description: "Hibiscus plants produce large colorful flowers.",
        sunlight: "Full sunlight",
        watering: "Daily",
        benefits: ["Attractive flowers", "Medicinal uses", "Garden beauty"],
        stock: 50,
        category: categoryMap['Flowering Plants']
      },
      {
        name: "Croton Plant",
        price: 200,
        imageUrl: "/images/croton.jpg",
        description: "Crotons are ornamental plants with colorful leaves.",
        sunlight: "Bright indirect sunlight",
        watering: "Twice a week",
        benefits: ["Colorful foliage", "Indoor decoration", "Easy care"],
        stock: 45,
        category: categoryMap['Indoor Plants']
      },
      {
        name: "Ficus Plant",
        price: 280,
        imageUrl: "/images/ficus.jpg",
        description: "Ficus plants are popular indoor decorative plants.",
        sunlight: "Indirect sunlight",
        watering: "Once a week",
        benefits: ["Indoor greenery", "Air purification", "Low maintenance"],
        stock: 35,
        category: categoryMap['Indoor Plants']
      },
      {
        name: "Guava Tree",
        price: 200,
        imageUrl: "/images/guava.jpg",
        description: "Guava trees produce nutritious tropical fruits.",
        sunlight: "Full sunlight",
        watering: "2–3 times a week",
        benefits: ["Fruit bearing", "Nutritious", "Long living"],
        stock: 40,
        category: categoryMap['Outdoor Plants']
      },
      {
        name: "Papaya Plant",
        price: 190,
        imageUrl: "/images/papaya.jpg",
        description: "Papaya plants are fast-growing fruit plants.",
        sunlight: "Full sunlight",
        watering: "Regular watering",
        benefits: ["Fruit production", "Fast growth", "Healthy fruit"],
        stock: 60,
        category: categoryMap['Outdoor Plants']
      },
      {
        name: "Cactus Plant",
        price: 130,
        imageUrl: "/images/cactus.jpg",
        description: "Cactus plants are drought-resistant succulents.",
        sunlight: "Bright sunlight",
        watering: "Once every 2 weeks",
        benefits: ["Very low maintenance", "Modern decor", "Long lasting"],
        stock: 70,
        category: categoryMap['Succulents']
      },
      {
        name: "Fern Plant",
        price: 160,
        imageUrl: "/images/fern.jpg",
        description: "Ferns are lush green plants ideal for indoor spaces.",
        sunlight: "Indirect sunlight",
        watering: "Twice a week",
        benefits: ["Air humidifier", "Indoor beauty", "Soft foliage"],
        stock: 55,
        category: categoryMap['Indoor Plants']
      },
      {
        name: "Banana Plant",
        price: 220,
        imageUrl: "/images/banana.jpg",
        description: "Banana plants are tropical plants with large leaves.",
        sunlight: "Full sunlight",
        watering: "Frequent watering",
        benefits: ["Fast growing", "Fruit production", "Tropical look"],
        stock: 25,
        category: categoryMap['Outdoor Plants']
      },
      {
        name: "Rubber Plant",
        price: 260,
        imageUrl: "/images/rubber-plant.jpg",
        description: "Rubber plants are popular indoor plants with glossy leaves.",
        sunlight: "Indirect sunlight",
        watering: "Once a week",
        benefits: ["Air purification", "Indoor decor", "Low maintenance"],
        stock: 40,
        category: categoryMap['Indoor Plants']
      }
    ];

    const createdProducts = await Product.insertMany(productsData);
    console.log(`✅ ${createdProducts.length} products created`);

    console.log('✅ Seeding complete!');
    process.exit();
  } catch (error) {
    console.error(`❌ Error with seeding: ${error.message}`);
    process.exit(1);
  }
};

seedData();
