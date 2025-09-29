import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const categories = [
  { name: 'Technology', slug: 'technology', description: 'Tech, software, gadgets, and digital services' },
  { name: 'Business', slug: 'business', description: 'Business services, B2B, finance, and corporate' },
  { name: 'Entertainment', slug: 'entertainment', description: 'Movies, music, games, and media' },
  { name: 'Sports', slug: 'sports', description: 'Sports, fitness, and athletic content' },
  { name: 'News', slug: 'news', description: 'News, current events, and journalism' },
  { name: 'Lifestyle', slug: 'lifestyle', description: 'Lifestyle, personal development, and culture' },
  { name: 'Health', slug: 'health', description: 'Health, wellness, medical, and fitness' },
  { name: 'Education', slug: 'education', description: 'Education, learning, and academic content' },
  { name: 'Travel', slug: 'travel', description: 'Travel, tourism, and hospitality' },
  { name: 'Food', slug: 'food', description: 'Food, cooking, restaurants, and culinary' },
  { name: 'Fashion', slug: 'fashion', description: 'Fashion, beauty, and style' },
  { name: 'Gaming', slug: 'gaming', description: 'Video games, esports, and gaming culture' },
  { name: 'Automotive', slug: 'automotive', description: 'Cars, vehicles, and automotive industry' },
  { name: 'Real Estate', slug: 'real-estate', description: 'Property, real estate, and housing' },
  { name: 'Finance', slug: 'finance', description: 'Banking, investments, and financial services' }
]

export async function seedCategories() {
  console.log('📂 Seeding categories...')

  const createdCategories = await Promise.all(
    categories.map(category =>
      prisma.category.upsert({
        where: { slug: category.slug },
        update: category,
        create: category
      })
    )
  )

  console.log(`✅ Created ${createdCategories.length} categories`)
  return createdCategories
}

if (require.main === module) {
  seedCategories()
    .catch(console.error)
    .finally(() => prisma.$disconnect())
}