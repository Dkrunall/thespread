import Image from "next/image";
import Cutout from "./Cutout";
import { artSizes } from "@/data/art-sizes";
import { productPhotos } from "@/data/product-photos";
import { productArt, type Product } from "@/data/products";

export const hasPhoto = (id: string) => id in productPhotos;
const hasJar = (id: string) => `jars/${id}` in artSizes;

/**
 * Fills a positioned box with the product: the real photo when we have one,
 * otherwise the illustrated jar on the product colour.
 * "tile" adds the ingredient cut-outs around an illustrated jar; "thumb" is the jar alone.
 */
export default function ProductArt({
  product,
  variant = "tile",
  sizes,
  eager = false,
  hover = false,
}: {
  product: Product;
  variant?: "tile" | "thumb";
  sizes: string;
  eager?: boolean;
  hover?: boolean;
}) {
  const loading = eager ? "eager" : "lazy";

  if (hasPhoto(product.id)) {
    return (
      <Image
        src={`/photos/${product.id}.webp`}
        alt={`${product.name} jar and box`}
        fill
        sizes={sizes}
        loading={loading}
        draggable={false}
        className={`object-cover ${variant === "thumb" ? "object-[50%_66%]" : "object-[50%_62%]"} ${hover ? "transition-transform duration-500 group-hover:scale-[1.04]" : ""}`}
      />
    );
  }

  // A product only Shopify knows about: show its Shopify photo.
  if (!hasJar(product.id)) {
    return product.image ? (
      <Image
        src={product.image}
        alt={product.name}
        fill
        sizes={sizes}
        loading={loading}
        draggable={false}
        className={`object-cover ${hover ? "transition-transform duration-500 group-hover:scale-[1.04]" : ""}`}
      />
    ) : (
      <span className="absolute inset-0" style={{ background: product.color }} />
    );
  }

  if (variant === "thumb") {
    return (
      <span className="absolute inset-0 grid place-items-center" style={{ background: product.color }}>
        <Cutout name={`jars/${product.id}`} alt={`Jar of ${product.name}`} className="h-[86%] w-auto" sizes={sizes} eager={eager} />
      </span>
    );
  }

  const [a, b] = productArt[product.id] ?? ["toast", "knife"];
  return (
    <span className="absolute inset-0" style={{ background: product.color }}>
      <Cutout
        name={`art/${a}`}
        sizes={sizes}
        eager={eager}
        className={`absolute -left-[8%] bottom-[4%] w-[46%] h-auto -rotate-12 ${hover ? "transition-transform duration-500 group-hover:-translate-x-2 group-hover:translate-y-2 group-hover:-rotate-[20deg]" : ""}`}
      />
      <Cutout
        name={`art/${b}`}
        sizes={sizes}
        eager={eager}
        className={`absolute -right-[10%] top-[6%] w-[42%] h-auto rotate-12 ${hover ? "transition-transform duration-500 group-hover:translate-x-2 group-hover:-translate-y-2 group-hover:rotate-[22deg]" : ""}`}
      />
      <Cutout
        name={`jars/${product.id}`}
        alt={`Jar of ${product.name}`}
        sizes={sizes}
        eager={eager}
        className={`absolute left-1/2 top-1/2 h-[72%] w-auto max-w-none -translate-x-1/2 -translate-y-1/2 ${hover ? "transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-[1.04]" : ""}`}
      />
    </span>
  );
}
