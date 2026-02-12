import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { Link } from "react-router-dom"

function Header() {
  return (
    <>
      <div className="w-full h-24 bg-gradient-to-r from-gray-900 to-gray-800 px-8 flex items-center justify-between shadow-md">
        <div className="text-white flex items-center gap-2">
            <img 
              src="/src/assets/SJL.png" 
              alt="LGU San Jose Logo" 
              className="h-20 w-auto" 
            />

            <div className="leading-tight">
              <h1 className="text-lg font-bold tracking-wide">
                Municipality of San Jose
              </h1>
              <p className="text-sm text-gray-300">
                Province of Camarines Sur
              </p>
            </div>

        </div>

        <div >
          <Button variant="link" className=" text-white font-bold bg-transparent border-none">
            <Link to="/">Home</Link>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger >
              <Button variant="link" className=" text-white font-bold bg-transparent border-none">
                Barangay
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuGroup>
                <DropdownMenuItem> <Link to="/CentralSector">Central Sector</Link></DropdownMenuItem>
                <DropdownMenuItem> <Link to="/GulfSector">Gulf Sector</Link></DropdownMenuItem>
                <DropdownMenuItem> <Link to="/RangasSector">Rangas Sector</Link></DropdownMenuItem>
                <DropdownMenuItem> <Link to="/NorthSector">North Sector</Link></DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>


    </>
  );
}

export default Header;