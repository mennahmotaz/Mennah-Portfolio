import { useEffect, useState } from "react";

import Login from "./components/auth/Login";
import Dashboard from "./pages/Dashboard";
import PublicPortfolio from "./pages/PublicPortfolio";

import { authAPI } from "./services/api";

function AdminApp() {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;

    authAPI
      .me()
      .then((result) => {
        if (mounted) setAdmin(result.admin);
      })
      .catch(() => {
        if (mounted) setAdmin(null);
      })
      .finally(() => {
        if (mounted) setChecking(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } finally {
      setAdmin(null);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#E8D7C5]">
        Checking authentication...
      </div>
    );
  }

  if (!admin) {
    return <Login onLogin={setAdmin} />;
  }

  return <Dashboard admin={admin} onLogout={handleLogout} />;
}

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";

  if (path === "/admin" || path.startsWith("/admin/")) {
    return <AdminApp />;
  }

  return <PublicPortfolio />;
}
