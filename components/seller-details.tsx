"use client";
import Link from "next/link";
import { useMarketplace } from "@/lib/store";
import { appHref } from "@/lib/app-links";
import { PageHeading } from "./page-heading";
import { Documents } from "./live-workspace";
import { Empty } from "./empty";
import { Badge } from "./marketplace";
import { money } from "@/lib/utils";

export function SellerDetails({ id }: { id: string }) {
  const { state, ready } = useMarketplace();
  if (!ready)
    return <div className="ms-loading">Loading supplier details...</div>;
  const seller = state.sellers.find((item) => item.id === id);
  if (!seller)
    return (
      <Empty
        title="Supplier not found"
        description="Return to supplier management to choose an existing supplier."
      />
    );
  const products = state.products.filter((product) => product.sellerId === id);
  return (
    <>
      <PageHeading
        title={seller.company}
        description="Supplier account and business details"
        action={<Link href="/admin/sellers">Back to suppliers</Link>}
      />
      <section className="ms-card">
        {seller.profileImage && (
          <img
            src={seller.profileImage}
            alt={seller.company}
            style={{
              width: 96,
              height: 96,
              borderRadius: 12,
              objectFit: "cover",
            }}
          />
        )}
        <h2>Business profile</h2>
        <dl className="rx-seller-details">
          {(
            [
              "name",
              "email",
              "phone",
              "category",
              "city",
              "state",
              "address",
              "pincode",
              "gst",
              "pan",
              "years",
              "kyc",
              "kycNote",
              "credits",
              "subscriptionExpiresAt",
            ] as const
          ).map((key) => (
            <div key={key}>
              <dt>{key.replace(/([A-Z])/g, " $1")}</dt>
              <dd>{seller[key] ?? "Not provided"}</dd>
            </div>
          ))}
          <div>
            <dt>Account</dt>
            <dd>{seller.active ? "Active" : "Suspended"}</dd>
          </div>
          <div>
            <dt>Plan</dt>
            <dd>
              {state.plans.find((plan) => plan.id === seller.plan)?.name ||
                "Free"}
            </dd>
          </div>
        </dl>
        <Link
          href={appHref("buyer", "/suppliers/" + id)}
          target="_blank"
          rel="noreferrer"
        >
          View public storefront
        </Link>
        <p>
          <Link href={"/admin/kyc/" + id}>Review verification documents</Link>
        </p>
      </section>
      <section className="ms-card">
        <h2>Products ({products.length})</h2>
        <div className="ms-table-wrap">
          <table className="ms-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <Link
                      href={"/admin/products/" + encodeURIComponent(product.id)}
                    >
                      {product.name}
                    </Link>
                  </td>
                  <td>{product.category}</td>
                  <td>{money(product.price)}</td>
                  <td>
                    <Badge>{product.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!products.length && <p>No products listed yet.</p>}
      </section>
      {seller.userId && <Documents ownerId={seller.userId} purpose="KYC" />}
    </>
  );
}
