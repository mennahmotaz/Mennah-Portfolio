import { useState } from "react";
import { authAPI } from "../../services/api";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("mennahmotaz@gmail.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const result = await authAPI.login({
        email,
        password,
      });

      onLogin(result.admin);
    } catch (err) {
      setError(err.message || "Unable to login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#E8D7C5] flex items-center justify-center p-5">
      <div className="w-full max-w-md bg-[#24251D] rounded-3xl p-8 md:p-10 shadow-2xl text-[#E8D7C5]">
        <div className="mb-10">
          <p className="text-xs tracking-[0.35em] text-[#B58D70] uppercase">
            Mennah Portfolio
          </p>

          <h1 className="text-3xl font-semibold mt-6">Welcome back.</h1>

          <p className="text-sm text-[#E8D7C5]/60 mt-2">
            Sign in to manage your portfolio.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm mb-2">Email Address</label>

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 outline-none focus:border-[#B58D70]"
              placeholder="Email address"
            />
          </div>

          <div>
            <label className="block text-sm mb-2">Password</label>

            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 outline-none focus:border-[#B58D70]"
              placeholder="Enter your password"
            />
          </div>

          {error && <p className="text-red-300 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#B58D70] text-[#24251D] font-semibold rounded-xl py-3 hover:bg-[#c69c7e] transition disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="text-xs text-center text-white/30 mt-10">
          Private Administration Portal
        </p>
      </div>
    </main>
  );
}
