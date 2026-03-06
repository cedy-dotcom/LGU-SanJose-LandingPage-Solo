import "@fortawesome/fontawesome-free/css/all.min.css";
import bgImage from "/src/assets/test.jpg";

function Login() {
  return (
    <div
      className="relative min-h-screen flex items-center justify-center 
      bg-cover bg-center bg-no-repeat px-4 sm:px-6"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/50"></div>

      {/* Glass Card */}
      <div
        className="relative w-full 
        max-w-sm sm:max-w-md md:max-w-lg 
        backdrop-blur-lg sm:backdrop-blur-xl
        bg-white/10 border border-white/20 
        rounded-2xl shadow-2xl 
        p-6 sm:p-8 md:p-10 
        text-white"
      >
        <form className="space-y-4 sm:space-y-5">
          
          {/* Title */}
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-4 sm:mb-5">
            WELCOME
          </h1>
          <h3 className= "text-small text-sm sm:text-base text-center">
            Enter your credentials to access your account.
          </h3>

          {/* Username */}
          <div className="relative">
            <input
              type="text"
              placeholder="Username"
              className="w-full p-3 sm:p-4 
              bg-white/20 border border-white/30 
              rounded-lg placeholder-white/70 text-white 
              text-sm sm:text-base
              focus:outline-none focus:ring-2 focus:ring-white/50"
            />
            <i className="fa-solid fa-user absolute right-4 top-1/2 -translate-y-1/2 text-white/70"></i>
          </div>

          {/* Password */}
          <div className="relative">
            <input
              type="password"
              placeholder="Password"
              className="w-full p-3 sm:p-4 
              bg-white/20 border border-white/30 
              rounded-lg placeholder-white/70 text-white 
              text-sm sm:text-base
              focus:outline-none focus:ring-2 focus:ring-white/50"
            />
            <i className="fa-solid fa-lock absolute right-4 top-1/2 -translate-y-1/2 text-white/70"></i>
          </div>

          {/* Forgot */}
          <div className="text-right text-xs sm:text-sm">
            <a href="#" className="hover:underline text-white/80">
              Forgot password?
            </a>
          </div>

          {/* Button */}
          <button
            type="submit"
            className="w-full py-2.5 sm:py-3 
            bg-white/20 hover:bg-white/30 
            backdrop-blur-md border border-white/30 
            text-white text-sm sm:text-base
            rounded-lg transition duration-300"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;