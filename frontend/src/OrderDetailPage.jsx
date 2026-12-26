import AccountLayout, { PageLink } from "./AccountLayout.jsx";
import { useResource } from "./useResource.js";

function OrderDetailPage({ id, navigate, message }) {
  const { data: order, loading, error } = useResource(`/orders/get/${encodeURIComponent(id)}`);

  return (
    <AccountLayout navigate={navigate} current="orders">
      <section className="panel detail-panel">
        <PageLink to="/orders" navigate={navigate} className="back-link">← Back to orders</PageLink>
        <h2>Order details</h2>
        {message && <p className="status-message" role="status">{message}</p>}
        {loading && <p>Loading order…</p>}
        {error && <p className="status-message" role="alert">{error}</p>}
        {order && !loading && (
          <>
            <span className="category-tag">{order.status}</span>
            <dl className="detail-list">
              <div><dt>Order ID</dt><dd>{order.id}</dd></div>
              <div><dt>Placed</dt><dd>{new Date(order.createdAt).toLocaleString()}</dd></div>
              <div><dt>Product</dt><dd>{order.item?.productName || "Unavailable"}</dd></div>
              <div><dt>Quantity</dt><dd>{order.item?.quantity}</dd></div>
              <div><dt>Unit price</dt><dd>${order.item?.unitPrice}</dd></div>
              <div><dt>Total</dt><dd>${order.total}</dd></div>
            </dl>
          </>
        )}
      </section>
    </AccountLayout>
  );
}

export default OrderDetailPage;
