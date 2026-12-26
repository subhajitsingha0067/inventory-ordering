import { apiRequest, clearSession, readSavedUser } from "./api.js";

export function PageLink({ to, navigate, children, className = "" }) {
  return (
    <a className={className} href={to} onClick={(event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate(to);
    }}>
      {children}
    </a>
  );
}

function AccountLayout({ navigate, current, children }) {
  const user = readSavedUser();

  async function logout() {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      // The local session can still be cleared if the API is unavailable.
    } finally {
      clearSession();
      navigate("/login", "You have logged out.", true);
    }
  }

  return (
    <main className="app-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">INVENTORY MANAGEMENT</p>
          <h1>Products and orders</h1>
          {user && <p className="page-intro">Signed in as {user.name}</p>}
        </div>
        <nav className="account-actions" aria-label="Account navigation">
          <PageLink to="/products" navigate={navigate} className={current === "products" ? "button button-primary" : "button button-secondary"}>Products</PageLink>
          <PageLink to="/orders" navigate={navigate} className={current === "orders" ? "button button-primary" : "button button-secondary"}>My orders</PageLink>
          <button className="button button-secondary" onClick={logout}>Log out</button>
        </nav>
      </header>
      {children}
    </main>
  );
}

export default AccountLayout;
