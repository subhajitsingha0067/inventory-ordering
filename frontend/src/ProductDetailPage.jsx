import { useState } from "react";
import AccountLayout, { PageLink } from "./AccountLayout.jsx";
import { apiRequest } from "./api.js";
import { useResource } from "./useResource.js";

function ProductDetailPage({ id, navigate }) {
  const { data: product, loading, error, reload } = useResource(`/products/${encodeURIComponent(id)}`);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [placing, setPlacing] = useState(false);

  async function placeOrder(event) {
    event.preventDefault();
    setPlacing(true);
    setMessage("");
    try {
      const order = await apiRequest("/orders/add", {
        method: "POST",
        body: JSON.stringify({ productId: id, quantity: Number(quantity) }),
      });
      navigate(`/orders/${order.id}`, "Order created.");
    } catch (err) {
      setMessage(err.message);
      reload();
    } finally {
      setPlacing(false);
    }
  }

  return (
    <AccountLayout navigate={navigate} current="products">
      <section className="panel detail-panel">
        <PageLink to="/products" navigate={navigate} className="back-link">← Back to products</PageLink>
        {loading && <p>Loading product…</p>}
        {error && <p className="status-message" role="alert">{error}</p>}
        {product && !loading && (
          <>
            <div className="product-card-top">
              <span className="category-tag">{product.category}</span>
              <span className="stock-label">{product.stock} in stock</span>
            </div>
            <h2>{product.name}</h2>
            <p className="seller-label">Sold by <strong>{product.sellerName}</strong></p>
            <p className="product-price">${product.price}</p>
            <form className="order-lookup" onSubmit={placeOrder}>
              <label>Quantity<input type="number" min="1" max={product.stock} step="1" value={quantity}
                onChange={(event) => setQuantity(event.target.value)} required /></label>
              <button className="button button-primary" disabled={placing || product.stock < 1} type="submit">
                {placing ? "Placing order…" : "Place order"}
              </button>
            </form>
            {message && <p className="status-message" role="alert">{message}</p>}
          </>
        )}
      </section>
    </AccountLayout>
  );
}

export default ProductDetailPage;
