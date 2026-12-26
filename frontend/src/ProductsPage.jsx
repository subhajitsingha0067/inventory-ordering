import { useState } from "react";
import AccountLayout, { PageLink } from "./AccountLayout.jsx";
import ProductForm from "./ProductForm.jsx";
import { apiRequest, readSavedUser } from "./api.js";
import { useResource } from "./useResource.js";

function ProductsPage({ navigate }) {
  const user = readSavedUser();
  const { data: products, loading, error, reload } = useResource("/products");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  async function saveProduct(body, id) {
    try {
      await apiRequest(id ? `/products/update/${id}` : "/products/add", {
        method: id ? "PATCH" : "POST",
        body: JSON.stringify(body),
      });
      setMessage(id ? "Product updated." : "Product added.");
      setEditingId("");
      setShowAdd(false);
      reload();
      return true;
    } catch (err) {
      setMessage(err.message);
      return false;
    }
  }

  async function deactivate(id) {
    if (!window.confirm("Deactivate this product?")) return;
    try {
      await apiRequest(`/products/delete/${id}`, { method: "DELETE" });
      setMessage("Product deactivated.");
      reload();
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <AccountLayout navigate={navigate} current="products">
      <section className="catalog-section">
        <div className="section-heading">
          <div><p className="eyebrow">AVAILABLE NOW</p><h2>Product catalog</h2></div>
          <div className="card-actions">
            <button className="button button-secondary" onClick={reload} disabled={loading}>Refresh</button>
            <button className="button button-primary" onClick={() => setShowAdd(!showAdd)}>{showAdd ? "Close form" : "Add product"}</button>
          </div>
        </div>
        {message && <p className="status-message" role="status">{message}</p>}
        {showAdd && <div className="panel"><h3>Add a product</h3><ProductForm onSave={(body) => saveProduct(body)} /></div>}
        {loading && <p>Loading products…</p>}
        {error && <p className="status-message" role="alert">{error}</p>}
        {!loading && !error && products?.length === 0 && <p className="empty-state">There are no active products yet.</p>}
        <div className="product-grid">
          {products?.map((product) => (
            <article className="product-card" key={product.id}>
              {editingId === product.id ? (
                <>
                  <h3>Edit product</h3>
                  <ProductForm product={product} onSave={(body) => saveProduct(body, product.id)} onCancel={() => setEditingId("")} />
                </>
              ) : (
                <>
                  <div className="product-card-top">
                    <span className="category-tag">{product.category}</span>
                    <span className={product.stock > 0 ? "stock-label" : "stock-label out-of-stock"}>{product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}</span>
                  </div>
                  <h3>{product.name}</h3>
                  <p className="seller-label">Sold by <strong>{product.sellerName}</strong></p>
                  <div className="product-card-bottom">
                    <span className="product-price">${product.price}</span>
                    <PageLink className="button button-primary" to={`/products/${product.id}`} navigate={navigate}>View details</PageLink>
                  </div>
                  {user?.id === product.sellerId && (
                    <div className="card-actions seller-actions">
                      <button className="button button-secondary" onClick={() => setEditingId(product.id)}>Edit</button>
                      <button className="button button-danger" onClick={() => deactivate(product.id)}>Deactivate</button>
                    </div>
                  )}
                </>
              )}
            </article>
          ))}
        </div>
      </section>
    </AccountLayout>
  );
}

export default ProductsPage;
