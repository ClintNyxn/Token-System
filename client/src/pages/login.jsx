import { useState } from "react";
import { useNavigate } from "react-router";


function Login() {
  const [urn, setUrn] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ urn, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      setMessage(data.message);
      setMessageType("success");
      navigate("/home");

    } catch (err) {
      setMessage(err.message);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-sm bg-white p-8 rounded-xl shadow-sm border border-gray-200"
      >
        <h1 className="text-2xl font-semibold mb-2 text-gray-900">
          Welcome back
        </h1>

        <p className="text-sm text-gray-500 mb-8">
          Login to your Token System account.
        </p>

        <div className="flex flex-col gap-2 mb-5">
          <label className="text-sm font-medium text-gray-700">
            University Roll Number
          </label>
          <input
            type="text"
            value={urn}
            onChange={(e) => setUrn(e.target.value)}
            placeholder="Enter your URN"
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:border-black"
          />
        </div>

        <div className="flex flex-col gap-2 mb-6">
          <label className="text-sm font-medium text-gray-700">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:border-black"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white rounded-lg py-2.5 font-medium hover:bg-gray-800 disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        {message && (
          <p className={`text-sm text-center mt-5 ${
            messageType === "success" ? "text-green-600" : "text-red-600"
          }`}>
            {message}
          </p>
        )}
      </form>
    </div>
  );
}

export default Login;