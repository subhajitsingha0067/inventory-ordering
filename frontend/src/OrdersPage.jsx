import AccountLayout, { PageLink } from "./AccountLayout.jsx";
import { useResource } from "./useResource.js";

function OrdersPage({ navigate }) {
  const { data: orders, loading, error, reload } = useResource("/orders/get");

  return (
    <AccountLayout navigate={navigate} current="orders">
      <section className="catalog-section">
        <div className="section-heading">
          <div><p className="eyebrow">YOUR ACCOUNT</p><h2>My orders</h2></div>
          <button className="button button-secondary" onClick={reload} disabled={loading}>Refresh</button>
        </div>
        {loading && <p>Loading orders…</p>}
        {error && <p className="status-message" role="alert">{error}</p>}
        {!loading && !error && orders?.length === 0 && <p className="empty-state">You have not placed any orders yet.</p>}
        <div className="product-grid">
          {orders?.map((order) => (
            <article className="product-card" key={order.id}>
              <span className="category-tag">{order.status}</span>
              <h3>Order</h3>
              <p className="seller-label">{new Date(order.createdAt).toLocaleDateString()}</p>
              <p className="product-price">${order.total}</p>
              <PageLink to={`/orders/${order.id}`} navigate={navigate} className="button button-primary">View details</PageLink>
            </article>
          ))}
        </div>
      </section>
    </AccountLayout>
  );
}

export default OrdersPage;
