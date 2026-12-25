import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const CATEGORIES = ["cloth", "stationery", "food"];

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [isRegistering, setIsRegistering] = useState(false);
  const [products, setProducts] = useState([]);
  const [message, setMessage] = useState("");
  const [authMessage, setAuthMessage] = useState("Log in to place an order.");
  const [loading, setLoading] = useState(false);

  async function request(path, options = {}) {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Request failed");
    return result.data;
  }

  async function loadProducts() {
    setLoading(true);
    try {
      const result = await request("/products");
      setProducts(result);
      setMessage("");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function handleAuth(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const body = {
      email: form.get("email"),
      password: form.get("password"),
    };
    if (isRegistering) body.name = form.get("name");

    try {
      const result = await request(isRegistering ? "/auth/register" : "/auth/login", {
        method: "POST",
        body: JSON.stringify(body),
      });
      setToken(result.token);
      localStorage.setItem("token", result.token);
      setAuthMessage(`Signed in as ${result.user.name}.`);
      formElement.reset();
    } catch (error) {
      setAuthMessage(error.message);
    }
  }

  async function placeOrder(product) {
    if (!token) {
      setMessage("Log in before placing an order.");
      return;
    }
    const quantity = Number(window.prompt("Quantity", "1"));
    if (!Number.isInteger(quantity) || quantity < 1) return;

    try {
      const order = await request("/orders", {
        method: "POST",
        body: JSON.stringify({ productId: product.id, quantity }),
      });
      setMessage(`Order ${order.id} created. Total: $${order.total}`);
      await loadProducts();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function addProduct(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const body = {
      name: form.get("name"),
      price: Number(form.get("price")),
      stock: Number(form.get("stock")),
      category: form.get("category"),
    };
    try {
      await request("/products", { method: "POST", body: JSON.stringify(body) });
      setMessage("Product added successfully.");
      formElement.reset();
      await loadProducts();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function logout() {
    setToken("");
    localStorage.removeItem("token");
    setAuthMessage("Logged out.");
  }

  return (
    <main className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">INVENTORY MANAGEMENT</p>
          <h1>Inventory Store</h1>
          <p className="intro">Browse available products and place an order.</p>
        </div>
      </header>

      <section className="account-panel">
        <form className="auth-form" onSubmit={handleAuth}>
          <h2>{isRegistering ? "Create an account" : "Login"}</h2>
          {isRegistering && <input name="name" placeholder="Name" required />}
          <input name="email" type="email" placeholder="Email" required />
          <input name="password" type="password" placeholder="Password" minLength="6" required />
          <button type="submit" className="primary-button">
            {isRegistering ? "Register" : "Login"}
          </button>
          <button
            type="button"
            className="text-button"
            onClick={() => setIsRegistering(!isRegistering)}
          >
            {isRegistering ? "Already have an account? Login" : "Need an account? Register"}
          </button>
        </form>
        <div className="session-info">
          <h2>Account</h2>
          <p>{authMessage}</p>
          {token && <button className="secondary-button" onClick={logout}>Log out</button>}
        </div>
      </section>

      {token && (
        <section className="add-product-panel">
          <h2>Add a product</h2>
          <form className="product-form" onSubmit={addProduct}>
            <input name="name" placeholder="Product name" required />
            <input name="price" type="number" min="0" step="1" placeholder="Price" required />
            <input name="stock" type="number" min="0" step="1" placeholder="Stock" required />
            <select name="category" required defaultValue="">
              <option value="" disabled>Choose a category</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>{category[0].toUpperCase() + category.slice(1)}</option>
              ))}
            </select>
            <button className="primary-button" type="submit">Add product</button>
          </form>
        </section>
      )}

      <section className="products-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE CATALOG</p>
            <h2>Products</h2>
          </div>
          <button className="secondary-button" onClick={loadProducts} disabled={loading}>
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>
        {message && <p className="notice">{message}</p>}
        {!loading && products.length === 0 && !message && <p className="empty-state">No products yet.</p>}
        <div className="product-grid">
          {products.map((product) => (
            <article className="product-card" key={product.id}>
              <div className="product-topline">
                <span className="product-category">{product.category}</span>
                <span className={product.stock > 0 ? "stock available" : "stock unavailable"}>
                  {product.stock > 0 ? `${product.stock} available` : "Out of stock"}
                </span>
              </div>
              <h3>{product.name}</h3>
              <p className="seller-name">Sold by {product.sellerName}</p>
              <div className="product-bottomline">
                <strong>${product.price}</strong>
                <button
                  className="primary-button"
                  onClick={() => placeOrder(product)}
                  disabled={product.stock < 1}
                >
                  Order
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default App;
