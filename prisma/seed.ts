import { PrismaClient } from '@prisma/client';
import { withAccelerate } from '@prisma/extension-accelerate';
import 'dotenv/config';

const prisma = new PrismaClient({
  // @ts-ignore
  accelerateUrl: process.env.DATABASE_URL,
}).$extends(withAccelerate());

async function main() {
  console.log('Start seeding ...');

  // Clean up existing data
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  // Create Users
  const user1 = await prisma.user.create({
    data: {
      name: 'Alice Johnson',
      email: 'alice@example.com',
      emailVerified: true,
      role: 'USER',
      phoneNumber: '+1234567890',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
    },
  });

  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@example.com',
      emailVerified: true,
      role: 'ADMIN',
      phoneNumber: '+1987654321',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin',
    },
  });

  console.log('Created users:', { user1, admin });

  // Create Products
  const products = [
    {
      name: 'Limited Edition Sneakers',
      description: 'Exclusive new arrival sneakers with premium materials and unique design.',
      price: '189.99',
      quantity: 20,
      category: 'New Arrival',
      images: ['https://images.unsplash.com/photo-1552346154-21d32810aba3?w=800&q=80'],
    },
    {
      name: 'Monte Cristo Classic',
      description: 'Hand-rolled premium cigar with a smooth, medium-bodied flavor profile.',
      price: '45.00',
      quantity: 100,
      category: 'Cigar',
      images: ['https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800&q=80'],
    },
    {
      name: 'Single Malt Scotch Whiskey',
      description: 'Aged 12 years in oak barrels, this scotch offers notes of peat, honey, and vanilla.',
      price: '85.00',
      quantity: 40,
      category: 'Spirits',
      images: ['https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=800'],
    },
    {
      name: 'Cabernet Sauvignon 2019',
      description: 'Full-bodied red wine with rich dark fruit flavors and a long finish.',
      price: '32.50',
      quantity: 60,
      category: 'Wines',
      images: ['https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800&q=80'],
    },
    {
      name: 'Wireless Noise-Canceling Headphones',
      description: 'Experience immersive sound with our premium noise-canceling headphones.',
      price: '299.99',
      quantity: 50,
      category: 'New Arrival',
      images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80'],
    },
  ];

  for (const product of products) {
    await prisma.product.create({
      data: product,
    });
  }

  console.log(`Created ${products.length} products`);

  // Create a Cart for the User
  const cart = await prisma.cart.create({
    data: {
      userId: user1.id,
    },
  });

  // Add items to Cart
  const firstProduct = await prisma.product.findFirst({ where: { name: 'Wireless Noise-Canceling Headphones' } });
  const secondProduct = await prisma.product.findFirst({ where: { name: 'Smart Fitness Watch' } });

  if (firstProduct && secondProduct) {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: firstProduct.id,
        quantity: 1,
      },
    });

    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: secondProduct.id,
        quantity: 2,
      },
    });
    console.log('Created cart items for user1');
  }

  console.log('Seeding finished.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
