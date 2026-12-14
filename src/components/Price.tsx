import { aed } from "@/data/offers";
import { wasPrice, type Product } from "@/data/products";

/** A product's price, with its original price crossed out before it when it is on offer. */
export default function Price({ product }: { product: Product }) {
  const was = wasPrice(product);
  if (!was) return <>{aed(product.price)}</>;
  return (
    <>
      <s className="font-normal text-ink/55 decoration-pink-deep decoration-2">
        <span className="sr-only">Was </span>
        {aed(was)}
      </s>{" "}
      <span className="text-pink-deep">
        <span className="sr-only">now </span>
        {aed(product.price)}
      </span>
    </>
  );
}
