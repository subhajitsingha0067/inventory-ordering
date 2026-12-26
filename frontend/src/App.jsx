import { useEffect, useState } from "react";
import AuthPage from "./AuthPage.jsx";
import ProductsPage from "./ProductsPage.jsx";
import ProductDetailPage from "./ProductDetailPage.jsx";
import OrdersPage from "./OrdersPage.jsx";
import OrderDetailPage from "./OrderDetailPage.jsx";

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [routeMessage, setRouteMessage] = useState("");
  const signedIn = Boolean(localStorage.getItem("token"));
  const authPage = path === "/login" || path === "/register";
  const productMatch = path.match(/^\/products\/([^/]+)$/);
  const orderMatch = path.match(/^\/orders\/([^/]+)$/);
  const privatePage = path === "/products" || path === "/orders" || productMatch || orderMatch;

  function navigate(nextPath, message = "", replace = false) {
    if (replace) window.history.replaceState({}, "", nextPath);
    else window.history.pushState({}, "", nextPath);
    setPath(nextPath);
    setRouteMessage(message);
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    function handlePopState() {
      setPath(window.location.pathname);
      setRouteMessage("");
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (authPage && signedIn) navigate("/products", "", true);
    else if (privatePage && !signedIn) navigate("/login", "Please log in to continue.", true);
    else if (!authPage && !privatePage) navigate(signedIn ? "/products" : "/login", "", true);
  }, [path, signedIn]);

  if (authPage && !signedIn) {
    return <AuthPage key={path} mode={path === "/register" ? "register" : "login"} navigate={navigate} initialMessage={routeMessage} />;
  }
  if (!signedIn) return null;
  if (path === "/products") return <ProductsPage navigate={navigate} />;
  if (productMatch) return <ProductDetailPage key={productMatch[1]} id={productMatch[1]} navigate={navigate} />;
  if (path === "/orders") return <OrdersPage navigate={navigate} />;
  if (orderMatch) return <OrderDetailPage key={orderMatch[1]} id={orderMatch[1]} navigate={navigate} message={routeMessage} />;
  return null;
}

export default App;
