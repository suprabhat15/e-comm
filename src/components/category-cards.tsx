import Link from "next/link";
import Image from "next/image";

const categories = [
  {
    name: "New Arrival",
    slug: "new-arrival",
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=800&auto=format&fit=crop",
  },
  {
    name: "Cigar",
    slug: "cigar",
    image: "https://images.unsplash.com/photo-1527066579998-dbbae57f45ce?q=80&w=800&auto=format&fit=crop",
  },
  {
    name: "Spirits",
    slug: "spirits",
    image: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=800&auto=format&fit=crop",
  },
  {
    name: "Wines",
    slug: "wines",
    image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?q=80&w=800&auto=format&fit=crop",
  },
];

export function CategoryCards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
      {categories.map((category) => (
        <Link
          key={category.slug}
          href={`/products/${category.slug}`}
          className="group relative h-64 overflow-hidden rounded-xl bg-gray-100 transition-all hover:shadow-xl"
        >
          <Image
            src={category.image}
            alt={category.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-black/30 transition-colors group-hover:bg-black/40" />
          <div className="absolute inset-0 flex items-center justify-center">
            <h3 className="text-2xl font-bold text-white tracking-wide uppercase">
              {category.name}
            </h3>
          </div>
        </Link>
      ))}
    </div>
  );
}
