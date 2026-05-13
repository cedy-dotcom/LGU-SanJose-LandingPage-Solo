import { useState } from "react";
import {
  FaUser,
  FaLock,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";

export default function AuthSlider() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPass, setShowPass] = useState(false);

  const [regFullname, setRegFullname] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");

  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [message, setMessage] = useState(null);

  const API = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

  const handleLogin = async () => {
    try {
      const res = await fetch(`${API}/auth/user-login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUsername, password: loginPassword }),
      });

      const data = await res.json();
      if (!res.ok) return setMessage(data?.message || data?.error || 'Login failed');
      setMessage('Login successful');
    } catch (err) {
      setMessage('Network error');
    }
  };

  const handleRegister = async () => {
    try {
      const res = await fetch(`${API}/auth/user-register`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: regUsername, password: regPassword, confirmPassword: regPassword }),
      });

      const data = await res.json();
      if (!res.ok) return setMessage(data?.message || data?.error || 'Registration failed');
      setMessage('Registration successful');
    } catch (err) {
      setMessage('Network error');
    }
  };

  return (
    <div className="min-h-80vh flex items-center justify-center bg-linear-to-r from-teal-200 to-gray-200 p-4">
      <div className="relative w-full max-w-5xl min-h-110 bg-white rounded-3xl shadow-2xl overflow-hidden">

        {/* FORMS CONTAINER */}
        <div className="flex h-full">

          {/* LOGIN */}
          <div
            className={`w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center transition-all duration-700 z-20
            ${isLogin ? "translate-x-0 opacity-100" : "-translate-x-full opacity-0 hidden md:flex"}
          `}
          >
            <h2 className="text-3xl font-bold mb-8">Login</h2>

            <div className="relative mb-4">
              <FaUser className="absolute left-4 top-4 text-gray-400" />
              <input
                type="text"
                placeholder="Username"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border bg-gray-50 focus:ring-2 focus:ring-teal-400 outline-none"
              />
            </div>

            <div className="relative mb-6">
              <FaLock className="absolute left-4 top-4 text-gray-400" />
              <input
                type={showPass ? "text" : "password"}
                placeholder="Password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full pl-12 pr-12 py-3 rounded-xl border bg-gray-50 focus:ring-2 focus:ring-teal-400 outline-none"
              />

              <button
                onClick={() => setShowPass(!showPass)}
                className="absolute right-4 top-4 text-gray-400"
              >
                {showPass ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>

            <button className="w-full py-3 rounded-full bg-linear-to-r from-teal-700 to-cyan-400 text-white font-semibold hover:scale-105 transition">
              <span onClick={handleLogin}>Login</span>
            </button>
          </div>

          {/* REGISTER */}
          <div
            className={`w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center transition-all duration-700 z-20
            ${!isLogin ? "translate-x-0 opacity-100" : "translate-x-full opacity-0 hidden md:flex"}
          `}
          >
            <h2 className="text-3xl font-bold mb-8">Register</h2>

            <div className="relative mb-4">
              <FaUser className="absolute left-4 top-4 text-gray-400" />
              <input
                type="text"
                placeholder="Full Name"
                value={regFullname}
                onChange={(e) => setRegFullname(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border bg-gray-50 focus:ring-2 focus:ring-teal-400 outline-none"
              />
            </div>

            <div className="relative mb-4">
              <FaUser className="absolute left-4 top-4 text-gray-400" />
              <input
                type="text"
                placeholder="Username"
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border bg-gray-50 focus:ring-2 focus:ring-teal-400 outline-none"
              />
            </div>

            <div className="relative mb-6">
              <FaLock className="absolute left-4 top-4 text-gray-400" />
              <input
                type={showPass ? "text" : "password"}
                placeholder="Password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                className="w-full pl-12 pr-12 py-3 rounded-xl border bg-gray-50 focus:ring-2 focus:ring-teal-400 outline-none"
              />

              <button
                onClick={() => setShowPass(!showPass)}
                className="absolute right-4 top-4 text-gray-400"
              >
                {showPass ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>

            <button className="w-full py-3 rounded-full bg-linear-to-r from-teal-700 to-cyan-400 text-white font-semibold hover:scale-105 transition">
              <span onClick={handleRegister}>Register</span>
            </button>
          </div>
        </div>

        {/* SLIDING PANEL */}
        <div
          className={`hidden md:flex absolute top-0 left-0 w-1/2 h-full bg-linear-to-r from-teal-700 to-cyan-400 text-white items-center justify-center text-center px-10 transition-all duration-700 z-10
          ${isLogin ? "translate-x-full rounded-l-[120px]" : "translate-x-0 rounded-r-[120px]"}
        `}
        >
          <div>
            {isLogin ? (
              <>
                <h2 className="text-3xl font-bold mb-4">Hello, Friend!</h2>
                <p className="mb-6">Don't have an account yet?</p>
                <button
                  onClick={() => setIsLogin(false)}
                  className="px-8 py-3 border rounded-full hover:bg-white hover:text-teal-700 transition"
                >
                  Register
                </button>
              </>
            ) : (
              <>
                <h2 className="text-3xl font-bold mb-4">Welcome Back!</h2>
                <p className="mb-6">Already have an account?</p>
                <button
                  onClick={() => setIsLogin(true)}
                  className="px-8 py-3 border rounded-full hover:bg-white hover:text-teal-700 transition"
                >
                  Login
                </button>
              </>
            )}
          </div>
        </div>

        {/* MOBILE SWITCH */}
        <div className="md:hidden p-4 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-teal-700 underline"
          >
            {isLogin
              ? "Don't have an account? Register"
              : "Already have account? Login"}
          </button>
        </div>
        {message && <div className="p-4 text-center text-sm text-teal-700">{message}</div>}
      </div>
    </div>
  );
}