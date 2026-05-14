import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import {
  FaUser,
  FaLock,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";

export default function AuthSlider() {
  const navigate = useNavigate();
  const { login, register, error: authError } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [regError, setRegError] = useState("");
  const [loginError, setLoginError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [regFullname, setRegFullname] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");

  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError("");
    setSuccessMessage("");
    
    if (!regFullname.trim() || !regUsername.trim() || !regPassword || !regConfirmPassword) {
      setRegError("All fields are required");
      return;
    }

    if (regFullname.trim().length < 3) {
      setRegError("Full name must be at least 3 characters");
      return;
    }

    if (regUsername.trim().length < 3) {
      setRegError("Username must be at least 3 characters");
      return;
    }

    if (regPassword.length < 6) {
      setRegError("Password must be at least 6 characters");
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setRegError("Passwords don't match");
      return;
    }

    try {
      setIsLoading(true);
      await register(
        regFullname.trim(),
        regUsername.trim(),
        regPassword,
        regConfirmPassword
      );

      setSuccessMessage("Registration successful! Switching to login...");
      setRegFullname("");
      setRegUsername("");
      setRegPassword("");
      setRegConfirmPassword("");
      
      setTimeout(() => {
        setIsLogin(true);
        setSuccessMessage("");
      }, 2000);
    } catch (err) {
      setRegError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setSuccessMessage("");
    
    if (!loginUsername.trim() || !loginPassword) {
      setLoginError("Username and password are required");
      return;
    }

    try {
      setIsLoading(true);
      await login(loginUsername.trim(), loginPassword);

      setSuccessMessage("Login successful! Redirecting...");
      setLoginUsername("");
      setLoginPassword("");
      
      // Redirect to home page with openChat parameter after 2 seconds
      setTimeout(() => {
        navigate("/?openChat=true");
      }, 2000);
    } catch (err) {
      setLoginError(err.response?.data?.message || "Login failed. Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full h-full flex items-center justify-center p-4">
      <div className="relative w-full bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col">

        {/* FORMS CONTAINER */}
        <div className="flex flex-col lg:flex-row h-full overflow-hidden">

          {/* LOGIN */}
          <div
            className={`w-full lg:w-1/2 p-4 sm:p-6 flex flex-col justify-center transition-all duration-700 z-20 overflow-y-auto max-h-[400px] sm:max-h-full
            ${isLogin ? "translate-x-0 opacity-100 block lg:block" : "-translate-x-full opacity-0 hidden lg:flex"}
          `}
          >
            <h2 className="text-xl sm:text-2xl font-bold mb-3">Login</h2>

            {loginError && <div className="mb-2 p-2 bg-red-100 text-red-700 rounded text-xs">{loginError}</div>}
            {successMessage && <div className="mb-2 p-2 bg-green-100 text-green-700 rounded text-xs">{successMessage}</div>}

            <form onSubmit={handleLogin} className="flex flex-col space-y-2">
              <div className="relative">
                <FaUser className="absolute left-4 top-3 text-gray-400 text-sm" />
                <input
                  type="text"
                  placeholder="Username"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  className="w-full pl-12 pr-4 py-2 rounded-xl border bg-gray-50 focus:ring-2 focus:ring-inset focus:ring-teal-400 outline-none text-sm box-border"
                />
              </div>

              <div className="relative">
                <FaLock className="absolute left-4 top-3 text-gray-400 text-sm" />
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="Password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full pl-12 pr-12 py-2 rounded-xl border bg-gray-50 focus:ring-2 focus:ring-inset focus:ring-teal-400 outline-none text-sm box-border"
                />

                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-3 text-gray-400 text-sm"
                >
                  {showPass ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full py-2 rounded-full bg-linear-to-r from-teal-700 to-cyan-400 text-white font-semibold text-sm hover:scale-105 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? "Logging in..." : "Login"}
              </button>
            </form>
          </div>

          {/* REGISTER */}
          <div
            className={`w-full lg:w-1/2 p-4 sm:p-6 flex flex-col justify-center transition-all duration-700 z-20 overflow-y-auto max-h-[400px] sm:max-h-full
            ${!isLogin ? "translate-x-0 opacity-100 block lg:block" : "translate-x-full opacity-0 hidden lg:flex"}
          `}
          >
            <h2 className="text-xl sm:text-2xl font-bold mb-3">Register</h2>

            {regError && <div className="mb-2 p-2 bg-red-100 text-red-700 rounded text-xs">{regError}</div>}
            {successMessage && <div className="mb-2 p-2 bg-green-100 text-green-700 rounded text-xs">{successMessage}</div>}

            <form onSubmit={handleRegister} className="flex flex-col space-y-2">
              <div className="relative">
                <FaUser className="absolute left-4 top-3 text-gray-400 text-sm" />
                <input
                  type="text"
                  placeholder="Full Name"
                  value={regFullname}
                  onChange={(e) => setRegFullname(e.target.value)}
                  className="w-full pl-12 pr-4 py-2 rounded-xl border bg-gray-50 focus:ring-2 focus:ring-inset focus:ring-teal-400 outline-none text-sm box-border"
                />
              </div>

              <div className="relative">
                <FaUser className="absolute left-4 top-3 text-gray-400 text-sm" />
                <input
                  type="text"
                  placeholder="Username"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  className="w-full pl-12 pr-4 py-2 rounded-xl border bg-gray-50 focus:ring-2 focus:ring-inset focus:ring-teal-400 outline-none text-sm box-border"
                />
              </div>

              <div className="relative">
                <FaLock className="absolute left-4 top-3 text-gray-400 text-sm" />
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="Password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full pl-12 pr-12 py-2 rounded-xl border bg-gray-50 focus:ring-2 focus:ring-inset focus:ring-teal-400 outline-none text-sm box-border"
                />

                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-3 text-gray-400 text-sm"
                >
                  {showPass ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>

              <div className="relative">
                <FaLock className="absolute left-4 top-3 text-gray-400 text-sm" />
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="Confirm Password"
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  className="w-full pl-12 pr-12 py-2 rounded-xl border bg-gray-50 focus:ring-2 focus:ring-inset focus:ring-teal-400 outline-none text-sm box-border"
                />

                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-3 text-gray-400 text-sm"
                >
                  {showPass ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full py-2 rounded-full bg-linear-to-r from-teal-700 to-cyan-400 text-white font-semibold text-sm hover:scale-105 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? "Registering..." : "Register"}
              </button>
            </form>
          </div>
        </div>

        {/* SLIDING PANEL */}
        <div
          className={`hidden lg:flex absolute top-0 left-0 w-1/2 h-full bg-linear-to-r from-teal-700 to-cyan-400 text-white items-center justify-center text-center px-4 transition-all duration-700 z-10
          ${isLogin ? "translate-x-full rounded-l-[120px]" : "translate-x-0 rounded-r-[120px]"}
        `}
        >
          <div>
            {isLogin ? (
              <>
                <h2 className="text-lg sm:text-2xl font-bold mb-2 sm:mb-4">Hello, Friend!</h2>
                <p className="mb-2 sm:mb-4 text-xs sm:text-sm">Don't have an account yet?</p>
                <button
                  onClick={() => setIsLogin(false)}
                  className="px-4 sm:px-6 py-1 sm:py-2 border rounded-full hover:bg-white hover:text-teal-700 transition text-xs sm:text-sm"
                >
                  Register
                </button>
              </>
            ) : (
              <>
                <h2 className="text-lg sm:text-2xl font-bold mb-2 sm:mb-4">Welcome Back!</h2>
                <p className="mb-2 sm:mb-4 text-xs sm:text-sm">Already have an account?</p>
                <button
                  onClick={() => setIsLogin(true)}
                  className="px-4 sm:px-6 py-1 sm:py-2 border rounded-full hover:bg-white hover:text-teal-700 transition text-xs sm:text-sm"
                >
                  Login
                </button>
              </>
            )}
          </div>
        </div>

        {/* MOBILE SWITCH */}
        <div className="lg:hidden p-2 text-center bg-teal-50 border-t border-gray-100">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-teal-700 underline text-xs font-medium hover:text-teal-900"
          >
            {isLogin
              ? "No account? Register"
              : "Have account? Login"}
          </button>
        </div>
      </div>
    </div>
  );
}