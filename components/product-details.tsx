"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, ImageOff } from "lucide-react";
import { useMarketplace } from "@/lib/store";
import { appHref } from "@/lib/app-links";
import { money } from "@/lib/utils";
import { PageHeading } from "./page-heading";
import { Badge } from "./marketplace";
import { Empty } from "./empty";

function ProductImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  return !src || failed ? (
    <span className="rx-admin-image-empty">
      <ImageOff size={28} />
      <span>Image unavailable</span>
    </span>
  ) : (
    <img src={src} alt={alt} onError={() => setFailed(true)} />
  );
}

export function AdminProductDetails({ id }: { id: string }) {
  const { state, ready } = useMarketplace();
  const [selected, setSelected] = useState("");
  const back = (
    <Link className="rx-admin-detail-back" href="/admin/products">
      <ArrowLeft size={15} /> Back to products
    </Link>
  );
  if (!ready)
    return (
      <div className="ms-card" role="status">
        Loading product details...
      </div>
    );
  const product = state.products.find((item) => item.id === id);
  if (!product)
    return (
      <>
        {back}
        <Empty
          title="Product not found"
          description="This product is unavailable. Return to the product list to select another listing."
        />
      </>
    );
  const seller = state.sellers.find((item) => item.id === product.sellerId);
  const images = [
    ...new Set([product.image, ...(product.images || [])].filter(Boolean)),
  ];
  const currentImage = images.includes(selected) ? selected : images[0] || "";
  const specifications = Object.entries(product.specifications || {});
  return (
    <>
      <PageHeading
        title={product.name}
        description="Product listing details"
        action={back}
      />
      <section
        className="ms-card rx-admin-product-overview"
        aria-label="Product overview"
      >
        <div className="rx-admin-product-gallery">
          <div className="rx-admin-product-image">
            <ProductImage
              key={currentImage}
              src={currentImage}
              alt={product.name}
            />
          </div>
          {images.length > 1 && (
            <div
              className="rx-admin-product-thumbnails"
              aria-label="Product images"
            >
              {images.map((src, index) => (
                <button
                  type="button"
                  key={src}
                  aria-label={`View product image ${index + 1}`}
                  aria-pressed={currentImage === src}
                  onClick={() => setSelected(src)}
                >
                  <ProductImage
                    src={src}
                    alt={`${product.name}, image ${index + 1}`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="rx-admin-product-summary">
          <Badge
            tone={
              product.status === "Active"
                ? "green"
                : product.status === "Inactive"
                  ? "amber"
                  : ""
            }
          >
            {product.status}
          </Badge>
          <p className="rx-admin-product-price">
            {money(product.price)}
            {product.maximumPrice != null &&
            product.maximumPrice > product.price
              ? ` – ${money(product.maximumPrice)}`
              : ""}
            <small> / {product.unit}</small>
          </p>
          <dl className="rx-admin-product-facts">
            <div>
              <dt>Product ID</dt>
              <dd>{product.id}</dd>
            </div>
            <div>
              <dt>Category</dt>
              <dd>{product.category}</dd>
            </div>
            {product.subcategory && (
              <div>
                <dt>Subcategory</dt>
                <dd>{product.subcategory}</dd>
              </div>
            )}
            <div>
              <dt>Minimum order quantity</dt>
              <dd>
                {product.moq.toLocaleString("en-IN")} {product.unit}
              </dd>
            </div>
            <div>
              <dt>Unit</dt>
              <dd>{product.unit}</dd>
            </div>
          </dl>
          {product.status === "Deleted" && (
            <p className="ms-form-note">
              This product was deleted by its seller. Its record remains
              available for admin review.
            </p>
          )}
          {product.status === "Active" && seller?.active !== false && (
            <Link
              className="rx-admin-public-product"
              href={appHref(
                "buyer",
                "/products/" + encodeURIComponent(product.id),
              )}
              target="_blank"
              rel="noreferrer"
            >
              View public listing <ExternalLink size={14} />
            </Link>
          )}
        </div>
      </section>
      <div className="rx-admin-product-sections">
        <div>
          <section className="ms-card">
            <h2>Description</h2>
            <p className="rx-admin-product-description">
              {product.description || "No description provided."}
            </p>
          </section>
          <section className="ms-card">
            <h2>Specifications</h2>
            {specifications.length ? (
              <dl className="rx-admin-product-specs">
                {specifications.map(([name, value]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{String(value)}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p>No specifications provided.</p>
            )}
          </section>
        </div>
        <section className="ms-card rx-admin-product-seller">
          <h2>Seller information</h2>
          {seller ? (
            <>
              <Link
                className="rx-admin-seller-name"
                href={"/admin/sellers/" + encodeURIComponent(seller.id)}
              >
                {seller.company}
              </Link>
              <dl className="rx-admin-product-facts">
                <div>
                  <dt>Contact person</dt>
                  <dd>{seller.name || "Not provided"}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>
                    {seller.email ? (
                      <a href={"mailto:" + seller.email}>{seller.email}</a>
                    ) : (
                      "Not provided"
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>
                    {seller.phone ? (
                      <a href={"tel:" + seller.phone}>{seller.phone}</a>
                    ) : (
                      "Not provided"
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Location</dt>
                  <dd>
                    {[seller.city, seller.state].filter(Boolean).join(", ") ||
                      "Not provided"}
                  </dd>
                </div>
                <div>
                  <dt>Verification</dt>
                  <dd>{seller.kyc}</dd>
                </div>
                <div>
                  <dt>Account</dt>
                  <dd>{seller.active === false ? "Suspended" : "Active"}</dd>
                </div>
              </dl>
              <Link href={"/admin/sellers/" + encodeURIComponent(seller.id)}>
                View seller details
              </Link>
            </>
          ) : (
            <p>
              Seller information is unavailable. Seller ID: {product.sellerId}
            </p>
          )}
        </section>
      </div>
    </>
  );
}
