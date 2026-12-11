import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../api";

const CustomerAuthContext = createContext(null);

export function CustomerAuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const clearSession = () => setCustomer(null);
    window.addEventListener("arzovia:customer-session-cleared", clearSession);
    api.get("/auth/customer/me")
      .then((response) => setCustomer(response.data))
      .catch((error) => {
        if (error.response?.status !== 401 && error.response?.status !== 403) {
          console.error("Could not restore customer session", error);
        }
        setCustomer(null);
      })
      .finally(() => setReady(true));
    return () => window.removeEventListener("arzovia:customer-session-cleared", clearSession);
  }, []);

  async function login(credentials) {
    const response = await api.post("/auth/customer/login", credentials);
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("storage"));
    setCustomer(response.data.user);
    return response.data.user;
  }

  async function authenticate(credentials) {
    const response = await api.post("/auth/login", credentials);
    const user = response.data.user;
    if (user.role === "buyer") {
      localStorage.removeItem("user");
      setCustomer(user);
    } else if (user.role === "admin") {
      localStorage.setItem("user", JSON.stringify(user));
      setCustomer(null);
      window.dispatchEvent(new Event("arzovia:customer-session-cleared"));
    } else {
      throw new Error("Unable to complete sign in.");
    }
    window.dispatchEvent(new Event("storage"));
    return user;
  }

  async function register(details) {
    const response = await api.post("/auth/customer/register", details);
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("storage"));
    setCustomer(response.data.user);
    return response.data.user;
  }

  async function logout() {
    await api.post("/auth/logout");
    setCustomer(null);
  }

  const value = useMemo(() => ({ customer, ready, login, authenticate, register, logout }), [customer, ready]);
  return <CustomerAuthContext.Provider value={value}>{children}</CustomerAuthContext.Provider>;
}

export function useCustomerAuth() {
  const context = useContext(CustomerAuthContext);
  if (!context) throw new Error("useCustomerAuth must be used within CustomerAuthProvider");
  return context;
}
