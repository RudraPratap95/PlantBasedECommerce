const products = [
  {
    id: 1,
    name: "Rose Plant",
    price: 160,
    image: "/images/rose.jpg",
    description:
      "Rose plants are classic flowering plants known for their beauty and fragrance.",
    sunlight: "Full sunlight (6–8 hours)",
    watering: "Water daily, avoid waterlogging",
    benefits: [
      "Beautiful flowers",
      "Pleasant fragrance",
      "Enhances garden aesthetics",
    ],
  },
  {
    id: 2,
    name: "Tulsi Plant",
    price: 100,
    image: "/images/tulsi.jpg",
    description:
      "Tulsi is a sacred medicinal plant widely used in Ayurveda.",
    sunlight: "Partial to full sunlight",
    watering: "Water every alternate day",
    benefits: [
      "Boosts immunity",
      "Air purifying",
      "Medicinal properties",
    ],
  },
  {
    id: 3,
    name: "Money Plant",
    price: 250,
    image: "/images/money-plant.jpg",
    description:
      "Money plants are popular indoor plants believed to bring prosperity.",
    sunlight: "Indirect sunlight",
    watering: "Twice a week",
    benefits: [
      "Improves indoor air quality",
      "Low maintenance",
      "Attractive foliage",
    ],
  },
  {
    id: 4,
    name: "Mango Tree",
    price: 180,
    image: "/images/mango.jpg",
    description:
      "Mango trees are fruit-bearing plants that thrive in warm climates.",
    sunlight: "Full sunlight",
    watering: "2–3 times a week",
    benefits: [
      "Produces delicious fruits",
      "Long-living tree",
      "Good shade provider",
    ],
  },

  // 🌿 NEW PLANTS START HERE

  {
    id: 5,
    name: "Aloe Vera",
    price: 140,
    image: "/images/aloe-vera.jpg",
    description:
      "Aloe Vera is a succulent plant known for its healing gel.",
    sunlight: "Indirect sunlight",
    watering: "Once a week",
    benefits: [
      "Medicinal gel",
      "Low maintenance",
      "Skin care benefits",
    ],
  },
  {
    id: 6,
    name: "Snake Plant",
    price: 220,
    image: "/images/snake-plant.jpg",
    description:
      "Snake plants are hardy indoor plants with upright leaves.",
    sunlight: "Low to indirect sunlight",
    watering: "Once every 10 days",
    benefits: [
      "Air purifier",
      "Very low maintenance",
      "Modern look",
    ],
  },
  {
    id: 7,
    name: "Areca Palm",
    price: 300,
    image: "/images/areca-palm.png",
    description:
      "Areca palms are decorative indoor plants with feathery leaves.",
    sunlight: "Bright indirect sunlight",
    watering: "Twice a week",
    benefits: [
      "Improves air humidity",
      "Decorative look",
      "Air purifying",
    ],
  },
  {
    id: 8,
    name: "Jasmine Plant",
    price: 190,
    image: "/images/jasmine.jpg",
    description:
      "Jasmine plants are flowering plants famous for their fragrance.",
    sunlight: "Full sunlight",
    watering: "Daily in summer",
    benefits: [
      "Fragrant flowers",
      "Stress relieving",
      "Attracts pollinators",
    ],
  },
  {
    id: 9,
    name: "Neem Tree",
    price: 210,
    image: "/images/neem.jpg",
    description:
      "Neem is a medicinal tree widely used in traditional remedies.",
    sunlight: "Full sunlight",
    watering: "2–3 times a week",
    benefits: [
      "Medicinal uses",
      "Natural pesticide",
      "Air purification",
    ],
  },
  {
    id: 10,
    name: "Peace Lily",
    price: 260,
    image: "/images/peace-lily.jpg",
    description:
      "Peace lilies are elegant indoor plants with white blooms.",
    sunlight: "Low to medium light",
    watering: "Twice a week",
    benefits: [
      "Air purifier",
      "Beautiful flowers",
      "Low maintenance",
    ],
  },
  {
    id: 11,
    name: "Bamboo Plant",
    price: 180,
    image: "/images/bamboo.jpg",
    description:
      "Lucky bamboo plants are believed to bring good fortune.",
    sunlight: "Indirect sunlight",
    watering: "Keep roots in water",
    benefits: [
      "Symbol of luck",
      "Low maintenance",
      "Decorative",
    ],
  },
  {
    id: 12,
    name: "Spider Plant",
    price: 150,
    image: "/images/spider-plant.jpg",
    description:
      "Spider plants are easy-to-grow indoor plants.",
    sunlight: "Indirect sunlight",
    watering: "Once a week",
    benefits: [
      "Air purifying",
      "Pet friendly",
      "Fast growing",
    ],
  },
  {
    id: 13,
    name: "Lavender Plant",
    price: 230,
    image: "/images/lavender.jpg",
    description:
      "Lavender plants are aromatic herbs with calming fragrance.",
    sunlight: "Full sunlight",
    watering: "Once a week",
    benefits: [
      "Stress relief",
      "Pleasant fragrance",
      "Medicinal uses",
    ],
  },
  {
    id: 14,
    name: "Mint Plant",
    price: 90,
    image: "/images/mint.jpg",
    description:
      "Mint plants are fast-growing herbs used in cooking and drinks.",
    sunlight: "Partial sunlight",
    watering: "Daily",
    benefits: [
      "Culinary use",
      "Refreshing aroma",
      "Easy to grow",
    ],
  },
  {
    id: 15,
    name: "Curry Leaf Plant",
    price: 120,
    image: "/images/curry-leaf.jpg",
    description:
      "Curry leaf plants are commonly used in Indian cooking.",
    sunlight: "Full sunlight",
    watering: "Alternate days",
    benefits: [
      "Cooking ingredient",
      "Medicinal benefits",
      "Easy maintenance",
    ],
  },
  {
    id: 16,
    name: "Hibiscus Plant",
    price: 170,
    image: "/images/hibiscus.jpg",
    description:
      "Hibiscus plants produce large colorful flowers.",
    sunlight: "Full sunlight",
    watering: "Daily",
    benefits: [
      "Attractive flowers",
      "Medicinal uses",
      "Garden beauty",
    ],
  },
  {
    id: 17,
    name: "Croton Plant",
    price: 200,
    image: "/images/croton.jpg",
    description:
      "Crotons are ornamental plants with colorful leaves.",
    sunlight: "Bright indirect sunlight",
    watering: "Twice a week",
    benefits: [
      "Colorful foliage",
      "Indoor decoration",
      "Easy care",
    ],
  },
  {
    id: 18,
    name: "Ficus Plant",
    price: 280,
    image: "/images/ficus.jpg",
    description:
      "Ficus plants are popular indoor decorative plants.",
    sunlight: "Indirect sunlight",
    watering: "Once a week",
    benefits: [
      "Indoor greenery",
      "Air purification",
      "Low maintenance",
    ],
  },
  {
    id: 19,
    name: "Guava Tree",
    price: 200,
    image: "/images/guava.jpg",
    description:
      "Guava trees produce nutritious tropical fruits.",
    sunlight: "Full sunlight",
    watering: "2–3 times a week",
    benefits: [
      "Fruit bearing",
      "Nutritious",
      "Long living",
    ],
  },
  {
    id: 20,
    name: "Papaya Plant",
    price: 190,
    image: "/images/papaya.jpg",
    description:
      "Papaya plants are fast-growing fruit plants.",
    sunlight: "Full sunlight",
    watering: "Regular watering",
    benefits: [
      "Fruit production",
      "Fast growth",
      "Healthy fruit",
    ],
  },
  {
    id: 21,
    name: "Cactus Plant",
    price: 130,
    image: "/images/cactus.jpg",
    description:
      "Cactus plants are drought-resistant succulents.",
    sunlight: "Bright sunlight",
    watering: "Once every 2 weeks",
    benefits: [
      "Very low maintenance",
      "Modern decor",
      "Long lasting",
    ],
  },
  {
    id: 22,
    name: "Fern Plant",
    price: 160,
    image: "/images/fern.jpg",
    description:
      "Ferns are lush green plants ideal for indoor spaces.",
    sunlight: "Indirect sunlight",
    watering: "Twice a week",
    benefits: [
      "Air humidifier",
      "Indoor beauty",
      "Soft foliage",
    ],
  },
  {
    id: 23,
    name: "Banana Plant",
    price: 220,
    image: "/images/banana.jpg",
    description:
      "Banana plants are tropical plants with large leaves.",
    sunlight: "Full sunlight",
    watering: "Frequent watering",
    benefits: [
      "Fast growing",
      "Fruit production",
      "Tropical look",
      "Tropical look",
    ],
  },
  {
    id: 24,
    name: "Rubber Plant",
    price: 260,
    image: "/images/rubber-plant.jpg",
    description:
      "Rubber plants are popular indoor plants with glossy leaves.",
    sunlight: "Indirect sunlight",
    watering: "Once a week",
    benefits: [
      "Air purification",
      "Indoor decor",
      "Low maintenance",
    ],
  },
];

export default products;
