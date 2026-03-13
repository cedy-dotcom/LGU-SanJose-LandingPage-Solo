import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion"
import { useRef, useEffect } from "react";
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
  const [fadeOut, setFadeOut] = useState(false);
  const [fadeOutMobile, setFadeOutMobile] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const mobileMenuRef = useRef(null);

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

  const handleNavigate = (path) => {
    setFadeOut(true);
    setTimeout(() => {
      navigate(path);
      setFadeOut(false);
    }, 250);
  };

  const handleNavigateMobile = (path) => {
    setFadeOutMobile(true);
    setMenuOpen(false); // Close menu when navigating
    setTimeout(() => {
      navigate(path);
      setFadeOutMobile(false);
    }, 250);
  };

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
              Municipality of San Jose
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
          <Link to="/" className="relative text-white font-bold group">
            Home
            <span className="absolute left-0 bottom-0 w-0 h-0.5 bg-white transition-all duration-300 group-hover:w-full"></span>
          </Link>

          {/* Barangays Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="link" className="relative text-white font-bold group">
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
                  <DropdownMenuItem onClick={() => handleNavigate("/CentralSector")}>Central Sector</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleNavigate("/GulfSector")}>Gulf Sector</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleNavigate("/RangasSector")}>Rangas Sector</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleNavigate("/NorthSector")}>North Sector</DropdownMenuItem>
                </DropdownMenuGroup>
              </motion.div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Tourism Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="link" className="relative text-white font-bold group">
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
                  <DropdownMenuItem onClick={() => handleNavigate("/TouristSpots")}>Tourist Spots</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleNavigate("/Festivals")}>Festivals</DropdownMenuItem>
                </DropdownMenuGroup>
              </motion.div>
            </DropdownMenuContent>
          </DropdownMenu>

          <Link to="/Services" className="relative text-white font-bold group">
            Services
            <span className="absolute left-0 bottom-0 w-0 h-0.5 bg-white transition-all duration-300 group-hover:w-full"></span>
          </Link>

          {/* About Us Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="link" className="relative text-white font-bold group">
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
                  <DropdownMenuItem onClick={() => handleNavigate("/History")}>History</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>LEADERSHIP</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => handleNavigate("/OfficeOfTheMayor")}>Office of the Mayor</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleNavigate("/Legislatives")}>Legislatives</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleNavigate("/Executives")}>Executives</DropdownMenuItem>
                </DropdownMenuGroup>
              </motion.div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* MOBILE HAMBURGER */}
        <div className="md:hidden relative">
          <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            {/* Hamburger Button */}
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="text-white text-2xl">
                {menuOpen ? "✕" : "☰"}
              </Button>
            </DropdownMenuTrigger>

            {/* Dropdown Content */}
            <DropdownMenuContent align="end" className="mt-2 border-none p-0">
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={fadeOutMobile ? { opacity: 0, y: -10 } : { opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="bg-white rounded-md w-50 flex flex-col p-2"
              >
                {/* Home */}
                <DropdownMenuItem onClick={() => handleNavigateMobile("/")}>
                  Home
                </DropdownMenuItem>

                {/* Barangays Submenu */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="w-full text-left py-2 px-3 hover:bg-gray-200 rounded-md cursor-pointer">
                    Barangays
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="bg-white rounded-md flex flex-col p-1 mt-1">
                    <DropdownMenuItem onClick={() => handleNavigateMobile("/CentralSector")}>Central Sector</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleNavigateMobile("/GulfSector")}>Gulf Sector</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleNavigateMobile("/RangasSector")}>Rangas Sector</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleNavigateMobile("/NorthSector")}>North Sector</DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                {/* Tourism Submenu */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="w-full text-left py-2 px-3 hover:bg-gray-200 rounded-md cursor-pointer">
                    Tourism
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="bg-white rounded-md flex flex-col p-1 mt-1">
                    <DropdownMenuItem onClick={() => handleNavigateMobile("/TouristSpots")}>Tourist Spots</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleNavigateMobile("/Festivals")}>Festivals</DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                {/* Services */}
                <DropdownMenuItem onClick={() => handleNavigateMobile("/Services")}>Services</DropdownMenuItem>

                {/* About Us Submenu */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="w-full text-left py-2 px-3 hover:bg-gray-200 rounded-md cursor-pointer">
                    About Us
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="bg-white rounded-md flex flex-col p-1 mt-1">
                    <DropdownMenuItem onClick={() => handleNavigateMobile("/History")}>History</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleNavigateMobile("/OfficeOfTheMayor")}>Office of the Mayor</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleNavigateMobile("/Legislatives")}>Legislatives</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleNavigateMobile("/Executives")}>Executives</DropdownMenuItem>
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