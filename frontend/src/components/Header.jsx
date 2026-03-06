import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu"

import { Link } from "react-router-dom"
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion"

function Header() {
  return (
    <>
      <div className="w-full h-16 sm:h-18 md:h-24 bg-linear-to-r from-blue-900 to-gray-800 px-3 sm:px-6 md:px-8 flex items-center justify-between shadow-md transition-all duration-300">

        {/* LOGO + TEXT */}
        <motion.div
          className="text-white flex items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        >

          {/* Logo ) */}
          <img
            src="/src/assets/SJL.png"
            alt="LGU San Jose Logo"
            className="h-12 sm:h-12 md:h-20 lg:h-24 w-auto"
          />

          {/* Loading Text */}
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
        <div className="hidden md:flex items-center gap-2">
          <Button variant="link" className="text-white font-bold bg-transparent border-none">
            <Link to="/">Home</Link>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="link" className="text-white font-bold bg-transparent border-none">
                Barangays
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuGroup>
                <DropdownMenuItem><Link to="/CentralSector">Central Sector</Link></DropdownMenuItem>
                <DropdownMenuItem><Link to="/GulfSector">Gulf Sector</Link></DropdownMenuItem>
                <DropdownMenuItem><Link to="/RangasSector">Rangas Sector</Link></DropdownMenuItem>
                <DropdownMenuItem><Link to="/NorthSector">North Sector</Link></DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="link" className="text-white font-bold bg-transparent border-none">
                Tourism
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuGroup>
                <DropdownMenuItem><Link to="/TouristSpots">Tourist Spots</Link></DropdownMenuItem>
                <DropdownMenuItem><Link to="/Festivals">Festivals</Link></DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="link" className="text-white font-bold bg-transparent border-none">
            <Link to="/Services">Services</Link>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="link" className="text-white font-bold bg-transparent border-none">
                About Us
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuGroup>
                <DropdownMenuItem><Link to="/History">History</Link></DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuLabel>LEADERSHIP</DropdownMenuLabel>
                <DropdownMenuItem><Link to="/OfficeOfTheMayor">Office of the MAYOR</Link></DropdownMenuItem>
                <DropdownMenuItem><Link to="/Legislatives">Legistatives</Link></DropdownMenuItem>
                <DropdownMenuItem><Link to="/Executives">Executives</Link></DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* MOBILE HAMBURGER */}
      <div className="md:hidden relative">
        <DropdownMenu>
          {/* Hamburger Button */}
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="text-white text-2xl">
              ☰
            </Button>
          </DropdownMenuTrigger>

          {/* Dropdown Block */}
          <DropdownMenuContent
            align="start"
            className=" mt-2 bg-white border-none rounded-md w-50 flex flex-col p-2"
          >
            <DropdownMenuItem><Link to="/">Home</Link></DropdownMenuItem>

            {/* Barangays Submenu */}
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className="w-full text-left py-2 px-3 hover:bg-gray-700 rounded-md cursor-pointer">
                Barangays
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="bg-white rounded-md flex flex-col p-1">
                <DropdownMenuItem><Link to="/CentralSector">Central Sector</Link></DropdownMenuItem>
                <DropdownMenuItem><Link to="/GulfSector">Gulf Sector</Link></DropdownMenuItem>
                <DropdownMenuItem><Link to="/RangasSector">Rangas Sector</Link></DropdownMenuItem>
                <DropdownMenuItem><Link to="/NorthSector">North Sector</Link></DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            {/* Tourism Submenu */}
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className="w-full text-left py-2 px-3 hover:bg-gray-700 rounded-md cursor-pointer">
                Tourism
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="bg-white rounded-md flex flex-col p-1">
                <DropdownMenuItem><Link to="/TouristSpots">Tourist Spots</Link></DropdownMenuItem>
                <DropdownMenuItem><Link to="/Festivals">Festivals</Link></DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            <DropdownMenuItem><Link to="/Services">Services</Link></DropdownMenuItem>

            {/* About Us Submenu */}
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className="w-full text-left py-2 px-3 hover:bg-gray-700 rounded-md cursor-pointer">
                About Us
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="bg-white rounded-md flex flex-col p-1">
                <DropdownMenuItem><Link to="/History">History</Link></DropdownMenuItem>
                <DropdownMenuItem><Link to="/OfficeOfTheMayor">Office of the MAYOR</Link></DropdownMenuItem>
                <DropdownMenuItem><Link to="/Legislatives">Legistatives</Link></DropdownMenuItem>
                <DropdownMenuItem><Link to="/Executives">Executives</Link></DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>

          </DropdownMenuContent>
        </DropdownMenu>
      </div>



      </div>
    </>
  );
}

export default Header;
