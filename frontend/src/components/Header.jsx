import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { gsap } from "gsap";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";

function Header() {
  const navigate = useNavigate();
  const location = useLocation();

  const [fadeOut, setFadeOut] = useState(false);
  const [fadeOutMobile, setFadeOutMobile] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const mobileMenuRef = useRef(null);

  // GSAP animation for mobile menu
  useEffect(() => {
    if (mobileMenuRef.current) {
      if (menuOpen) {
        gsap.fromTo(
          mobileMenuRef.current,
          { x: "100%", opacity: 0 },
          { x: "0%", opacity: 1, duration: 0.4, ease: "power3.out" }
        );
      } else {
        gsap.to(mobileMenuRef.current, {
          x: "100%",
          opacity: 0,
          duration: 0.3,
          ease: "power3.in",
        });
      }
    }
  }, [menuOpen]);

  // Navigation helpers with fade
  const handleNavigate = (path) => {
    setFadeOut(true);
    setTimeout(() => {
      navigate(path);
      setFadeOut(false);
    }, 250);
  };

  const handleNavigateMobile = (path) => {
    setFadeOutMobile(true);
    setMenuOpen(false);
    setTimeout(() => {
      navigate(path);
      setFadeOutMobile(false);
    }, 250);
  };

  // Check if route is active
  const isActive = (path) => location.pathname === path;

  const dropdownAnimation = {
    hidden: { opacity: 0, y: -10 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
  };

  return (
    <div className="w-full bg-linear-to-r from-blue-900 to-gray-800 shadow-md transition-all duration-300">
      <div className="flex items-center justify-between px-3 sm:px-6 md:px-8 h-16 sm:h-18 md:h-24">

        {/* LOGO */}
        <motion.div
          className="text-white flex items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <img
            src="/src/assets/SJL.png"
            alt="LGU San Jose Logo"
            className="h-10 sm:h-12 md:h-20 w-auto"
          />
          <div className="leading-tight overflow-hidden">
            <motion.h1
              className="text-[14px] sm:text-sm md:text-lg font-bold"
              initial={{ x: -200, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.8 }}
            >
              Municipality of San Jose - Partido
            </motion.h1>
            <motion.p
              className="text-[11px] sm:text-xs md:text-sm text-gray-300"
              initial={{ x: -200, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 1 }}
            >
              Province of Camarines Sur
            </motion.p>
          </div>
        </motion.div>

        {/* DESKTOP NAV */}
        <div className="hidden md:flex items-center gap-4">
          <Link
            to="/"
            className={`relative font-bold group ${
              isActive("/") ? "text-yellow-400" : "text-white"
            }`}
          >
            Home
            <span className="absolute left-0 bottom-0 w-0 h-0.5 bg-white transition-all duration-300 group-hover:w-full"></span>
          </Link>

          {/* Barangays Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="link"
                className={`relative font-bold group ${
                  ["/CentralSector","/GulfSector","/RangasSector","/NorthSector"].includes(location.pathname)
                    ? "text-yellow-400"
                    : "text-white"
                }`}
              >
                Barangays
                <span className="absolute left-0 bottom-0 w-0 h-0.5 bg-white transition-all duration-300 hover:w-full"></span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent asChild>
              <motion.div
                variants={dropdownAnimation}
                initial="hidden"
                animate={fadeOut ? "exit" : "visible"}
                transition={{ duration: 0.25 }}
                className="backdrop-blur-md bg-white/70 shadow-xl rounded-lg p-2"
              >
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    onClick={() => handleNavigate("/CentralSector")}
                    className={isActive("/CentralSector") ? "bg-gray-200 font-bold" : ""}
                  >
                    Central Sector
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleNavigate("/GulfSector")}
                    className={isActive("/GulfSector") ? "bg-gray-200 font-bold" : ""}
                  >
                    Gulf Sector
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleNavigate("/RangasSector")}
                    className={isActive("/RangasSector") ? "bg-gray-200 font-bold" : ""}
                  >
                    Rangas Sector
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleNavigate("/NorthSector")}
                    className={isActive("/NorthSector") ? "bg-gray-200 font-bold" : ""}
                  >
                    North Sector
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </motion.div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Tourism Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="link"
                className={`relative font-bold group ${
                  ["/TouristSpots","/Festivals","/Map"].includes(location.pathname)
                    ? "text-yellow-400"
                    : "text-white"
                }`}
              >
                Tourism
                <span className="absolute left-0 bottom-0 w-0 h-0.5 bg-white transition-all duration-300 hover:w-full"></span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent asChild>
              <motion.div
                variants={dropdownAnimation}
                initial="hidden"
                animate={fadeOut ? "exit" : "visible"}
                transition={{ duration: 0.25 }}
                className="backdrop-blur-md bg-white/70 shadow-xl rounded-lg p-2"
              >
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    onClick={() => handleNavigate("/TouristSpots")}
                    className={isActive("/TouristSpots") ? "bg-gray-200 font-bold" : ""}
                  >
                    Tourist Spots
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleNavigate("/Festivals")}
                    className={isActive("/Festivals") ? "bg-gray-200 font-bold" : ""}
                  >
                    Festivals
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleNavigate("/Map")}
                    className={isActive("/Map") ? "bg-gray-200 font-bold" : ""}
                  >
                    City Map
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </motion.div>
            </DropdownMenuContent>
          </DropdownMenu>

          <Link
            to="/Services"
            className={`relative font-bold group ${
              isActive("/Services") ? "text-yellow-400" : "text-white"
            }`}
          >
            Services
            <span className="absolute left-0 bottom-0 w-0 h-0.5 bg-white transition-all duration-300 group-hover:w-full"></span>
          </Link>

          {/* About Us Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="link"
                className={`relative font-bold group ${
                  ["/History","/OfficeOfTheMayor","/Executives","/Legislatives"].includes(location.pathname)
                    ? "text-yellow-400"
                    : "text-white"
                }`}
              >
                About Us
                <span className="absolute left-0 bottom-0 w-0 h-0.5 bg-white transition-all duration-300 hover:w-full"></span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent asChild>
              <motion.div
                variants={dropdownAnimation}
                initial="hidden"
                animate={fadeOut ? "exit" : "visible"}
                transition={{ duration: 0.25 }}
                className="backdrop-blur-md bg-white/70 shadow-xl rounded-lg p-2"
              >
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    onClick={() => handleNavigate("/History")}
                    className={isActive("/History") ? "bg-gray-200 font-bold" : ""}
                  >
                    History
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>LEADERSHIP</DropdownMenuLabel>
                  <DropdownMenuItem
                    onClick={() => handleNavigate("/OfficeOfTheMayor")}
                    className={isActive("/OfficeOfTheMayor") ? "bg-gray-200 font-bold" : ""}
                  >
                    Office of the Mayor
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleNavigate("/Executives")}
                    className={isActive("/Executives") ? "bg-gray-200 font-bold" : ""}
                  >
                    Executives
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleNavigate("/Legislatives")}
                    className={isActive("/Legislatives") ? "bg-gray-200 font-bold" : ""}
                  >
                    Legislatives
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </motion.div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* MOBILE HAMBURGER */}
        <div className="md:hidden relative">
          <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="text-white text-2xl">
                {menuOpen ? "✕" : "☰"}
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="mt-2 border-none p-0">
              <motion.div
                ref={mobileMenuRef}
                initial={{ opacity: 0, y: -10 }}
                animate={fadeOutMobile ? { opacity: 0, y: -10 } : { opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="bg-white rounded-md w-50 flex flex-col p-2"
              >
                {/* Home */}
                <DropdownMenuItem
                  onClick={() => handleNavigateMobile("/")}
                  className={isActive("/") ? "bg-gray-200 font-bold" : ""}
                >
                  Home
                </DropdownMenuItem>

                {/* Barangays Submenu */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="w-full text-left py-2 px-3 hover:bg-gray-200 rounded-md cursor-pointer">
                    Barangays
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="bg-white rounded-md flex flex-col p-1 mt-1">
                    {["CentralSector","GulfSector","RangasSector","NorthSector"].map((path) => (
                      <DropdownMenuItem
                        key={path}
                        onClick={() => handleNavigateMobile(`/${path}`)}
                        className={isActive(`/${path}`) ? "bg-gray-200 font-bold" : ""}
                      >
                        {path.replace("Sector", " Sector")}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                {/* Tourism Submenu */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="w-full text-left py-2 px-3 hover:bg-gray-200 rounded-md cursor-pointer">
                    Tourism
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="bg-white rounded-md flex flex-col p-1 mt-1">
                    {["TouristSpots","Festivals","Map"].map((path) => (
                      <DropdownMenuItem
                        key={path}
                        onClick={() => handleNavigateMobile(`/${path}`)}
                        className={isActive(`/${path}`) ? "bg-gray-200 font-bold" : ""}
                      >
                        {path === "Map" ? "City Map" : path.replace(/([A-Z])/g, " $1").trim()}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                {/* Services */}
                <DropdownMenuItem
                  onClick={() => handleNavigateMobile("/Services")}
                  className={isActive("/Services") ? "bg-gray-200 font-bold" : ""}
                >
                  Services
                </DropdownMenuItem>

                {/* About Us Submenu */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="w-full text-left py-2 px-3 hover:bg-gray-200 rounded-md cursor-pointer">
                    About Us
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="bg-white rounded-md flex flex-col p-1 mt-1">
                    {["History","OfficeOfTheMayor","Legislatives","Executives"].map((path) => (
                      <DropdownMenuItem
                        key={path}
                        onClick={() => handleNavigateMobile(`/${path}`)}
                        className={isActive(`/${path}`) ? "bg-gray-200 font-bold" : ""}
                      >
                        {path.replace(/([A-Z])/g, " $1").trim()}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              </motion.div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}

export default Header;