import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import {
  ChevronUp,
  House,
  MapPinHouse,
  Plane,
  HandCoins,
  Info,
  ChevronDown,
  LogOut,
  X
} from "lucide-react";
import { useState, useRef } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useSignout } from "../Hooks/useAuth";

const Dashboard = ({ isOpen, onClose }) => {

  const navigate = useNavigate();
  const location = useLocation();
const { mutate: logout } = useSignout();

  const handleLogout = () => {
  logout(undefined, {
    onSuccess: () => {
      navigate("/login");
    }
  });
};

  const homepageRef = useRef(null);
  const homeRef = useRef(null);
  const tourismRef = useRef(null);
  const serviceRef = useRef(null);
  const aboutRef = useRef(null);

  useGSAP(() => {

    gsap.fromTo(
      ".admin",
      { y: -40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: "power3.out"
      }
    );

    gsap.fromTo(
      ".menu-list li",
      { x: -40, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        stagger: 0.1,
        duration: 0.6,
        ease: "power2.out"
      }
    );

  }, []);

  const toggleDropdown = (state, setState, ref) => {

    if (!state) {
      gsap.fromTo(
        ref.current,
        { height: 0, opacity: 0 },
        { height: "auto", opacity: 1, duration: 0.4, ease: "power2.out" }
      );
    } else {
      gsap.to(ref.current, {
        height: 0,
        opacity: 0,
        duration: 0.3,
        ease: "power2.in"
      });
    }

    setState(!state);
  };

  const [homepageOpen, setHomepageOpen] = useState(false);
  const [homeOpen, setHomeOpen] = useState(false);
  const [tourismOpen, setTourismOpen] = useState(false);
  const [serviceOpen, setServiceOpen] = useState(false);
  const [aboutusOpen, setAboutUsOpen] = useState(false);

  // Helper function to check if a sector is active
  const isSectorActive = (sector) => {
    const path = location.pathname;
    switch(sector) {
      case "central":
        return path.includes("central-sector") || path.includes("CentralOfficials");
      case "gulf":
        return path.includes("gulf-sector") || path.includes("GulfOfficials");
      case "north":
        return path.includes("north-sector") || path.includes("NorthOfficials");
      case "rangas":
        return path.includes("rangas-sector") || path.includes("RangasOfficials");
      default:
        return false;
    }
  };

  const baseLink =
    "group relative w-full py-2 px-2 sm:px-3 flex items-center space-x-2 rounded-md font-medium transition-all duration-300 text-sm sm:text-base";

  const hoverGlow =
    "hover:bg-primary/10 hover:shadow-[0_0_10px_rgba(59,130,246,0.4)]";

  const dropdownLink =
    "block px-2 sm:px-3 py-1 rounded-md hover:bg-primary/10 hover:text-primary transition text-xs sm:text-sm";

  const activeDropdown =
    "text-primary font-semibold border-l-2 border-primary pl-1 sm:pl-2";

  return (
    <div
      className={`
        fixed lg:static top-0 left-0 z-50 min-h-screen w-56 sm:w-64 lg:w-80
        bg-white border-r border-base-300 shadow-xl overflow-hidden
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0 lg:block lg:shadow-none
      `}
    >

      {/* Admin Title */}
      <div className="admin sticky top-0 z-50 bg-white pt-6 pb-4 sm:pt-8 sm:pb-6 border-b border-base-300">

        <div className="relative flex flex-col items-center px-2">
          {/* Close Button (Mobile Only) */}
          <button
            onClick={onClose}
            className="lg:hidden absolute top-2 right-2 btn btn-ghost btn-sm btn-circle"
            aria-label="Close sidebar"
          >
            <X className="size-5" />
          </button>

          <div className="text-xs uppercase tracking-[4px] sm:tracking-[6px] text-base-content/50">
            Control Panel
          </div>

          <div className="text-2xl sm:text-3xl font-bold tracking-wide bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
            Admin
          </div>

        </div>

      </div>


      <div className="mb-4 sm:mb-8 flex justify-center w-full">

        <ul className="menu-list mt-4 sm:mt-6 flex flex-col space-y-2 sm:space-y-4 mb-4 sm:mb-6 overflow-y-auto max-h-[calc(100vh-180px)] sm:max-h-[calc(100vh-160px)] lg:max-h-[calc(100vh-180px)] pr-1 sm:pr-2 w-full px-1 sm:px-0">

          {/* Homepage */}
          <li>

            <button
              onClick={() =>
                toggleDropdown(homepageOpen, setHomepageOpen, homepageRef)
              }
              className={`${baseLink} ${hoverGlow}`}
            >
              <House className="size-4 sm:size-5 shrink-0" />
              <span className="grow text-left truncate">Homepage</span>

              <ChevronDown
                size={18}
                className={`transition-transform duration-300 shrink-0 ${
                  homepageOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <ul
              ref={homepageRef}
              className="overflow-hidden ml-5 sm:ml-7 space-y-1 sm:space-y-2"
              style={{ height: 0 }}
            >

              <li>
                <NavLink
                  to="/Dashboard/hero"
                  onClick={onClose}
                  className={({ isActive }) =>
                    `${dropdownLink} ${isActive ? activeDropdown : ""}`
                  }
                >
                  Hero Section
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/Dashboard/events"
                  onClick={onClose}
                  className={({ isActive }) =>
                    `${dropdownLink} ${isActive ? activeDropdown : ""}`
                  }
                >
                  Events
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/Dashboard/blog"
                  onClick={onClose}
                  className={({ isActive }) =>
                    `${dropdownLink} ${isActive ? activeDropdown : ""}`
                  }
                >
                  Blog
                </NavLink>
              </li>

            </ul>

          </li>

          {/* Barangay */}
          <li>

            <button
              onClick={() =>
                toggleDropdown(homeOpen, setHomeOpen, homeRef)
              }
              className={`${baseLink} ${hoverGlow}`}
            >
              <MapPinHouse className="size-4 sm:size-5 shrink-0" />
              <span className="grow text-left truncate">Barangay</span>

              <ChevronDown
                size={18}
                className={`transition-transform duration-300 shrink-0 ${
                  homeOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <ul
              ref={homeRef}
              className="overflow-hidden ml-5 sm:ml-7 space-y-1 sm:space-y-2"
              style={{ height: 0 }}
            >

              <li>
                <NavLink
                  to="/Dashboard/central-sector"
                  onClick={onClose}
                  className={isSectorActive("central") ? `${dropdownLink} ${activeDropdown}` : dropdownLink}
                >
                  Central Sector
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/Dashboard/gulf-sector"
                  onClick={onClose}
                  className={isSectorActive("gulf") ? `${dropdownLink} ${activeDropdown}` : dropdownLink}
                >
                  Gulf Sector
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/Dashboard/north-sector"
                  onClick={onClose}
                  className={isSectorActive("north") ? `${dropdownLink} ${activeDropdown}` : dropdownLink}
                >
                  North Sector
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/Dashboard/rangas-sector"
                  onClick={onClose}
                  className={isSectorActive("rangas") ? `${dropdownLink} ${activeDropdown}` : dropdownLink}
                >
                  Rangas Sector
                </NavLink>
              </li>

            </ul>

          </li>

          {/* Tourism */}
          <li>

            <button
              onClick={() =>
                toggleDropdown(tourismOpen, setTourismOpen, tourismRef)
              }
              className={`${baseLink} ${hoverGlow}`}
            >
              <Plane className="size-4 sm:size-5 shrink-0" />
              <span className="grow text-left truncate">Tourism</span>

              <ChevronDown
                size={18}
                className={`transition-transform duration-300 shrink-0 ${
                  tourismOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <ul
              ref={tourismRef}
              className="overflow-hidden ml-5 sm:ml-7 space-y-1 sm:space-y-2"
              style={{ height: 0 }}
            >

              <li>
                <NavLink
                  to="/Dashboard/TouristSpots"
                  onClick={onClose}
                  className={({ isActive }) =>
                    `${dropdownLink} ${isActive ? activeDropdown : ""}`
                  }
                >
                  Tourist Spots
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/Dashboard/Festivals"
                  onClick={onClose}
                  className={({ isActive }) =>
                    `${dropdownLink} ${isActive ? activeDropdown : ""}`
                  }
                >
                  Festivals
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/Dashboard/CityMap"
                  onClick={onClose}
                  className={({ isActive }) =>
                    `${dropdownLink} ${isActive ? activeDropdown : ""}`
                  }
                >
                  City Map
                </NavLink>
              </li>

            </ul>

          </li>

          {/* Services */}
          <li>

            <button
              onClick={() =>
                toggleDropdown(serviceOpen, setServiceOpen, serviceRef)
              }
              className={`${baseLink} ${hoverGlow}`}
            >
              <HandCoins className="size-4 sm:size-5 shrink-0" />
              <span className="grow text-left truncate">Services</span>

              <ChevronDown
                size={18}
                className={`transition-transform duration-300 shrink-0 ${
                  serviceOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <ul
              ref={serviceRef}
              className="overflow-hidden ml-5 sm:ml-7 space-y-1 sm:space-y-2"
              style={{ height: 0 }}
            >

              <li>
                <NavLink
                  to=""
                  className={dropdownLink}
                >
                  Online
                </NavLink>
              </li>

              <li>
                <NavLink
                  to=""
                  className={dropdownLink}
                >
                  Not Online
                </NavLink>
              </li>

              <li>
                <NavLink
                  to=""
                  className={dropdownLink}
                >
                  Tasks Used During Services
                </NavLink>
              </li>

              <li>
                <NavLink
                  to=""
                  className={dropdownLink}
                >
                  Evaluation Conclusion
                </NavLink>
              </li>

            </ul>

          </li>

          {/* About Us */}
          <li>

            <button
              onClick={() =>
                toggleDropdown(aboutusOpen, setAboutUsOpen, aboutRef)
              }
              className={`${baseLink} ${hoverGlow}`}
            >
              <Info className="size-4 sm:size-5 shrink-0" />
              <span className="grow text-left truncate">About Us</span>

              <ChevronDown
                size={18}
                className={`transition-transform duration-300 shrink-0 ${
                  aboutusOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <ul
              ref={aboutRef}
              className="overflow-hidden ml-5 sm:ml-7 space-y-1 sm:space-y-2"
              style={{ height: 0 }}
            >

              <li>
                <NavLink
                  to="/Dashboard/mayor"
                  onClick={onClose}
                  className={({ isActive }) =>
                    `${dropdownLink} ${isActive ? activeDropdown : ""}`
                  }
                >
                  Office of the Mayor
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/Dashboard/executives"
                  onClick={onClose}
                  className={({ isActive }) =>
                    `${dropdownLink} ${isActive ? activeDropdown : ""}`
                  }
                >
                  Executives
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/Dashboard/legislative"
                  onClick={onClose}
                  className={({ isActive }) =>
                    `${dropdownLink} ${isActive ? activeDropdown : ""}`
                  }
                >
                  Legislative
                </NavLink>
              </li>

            </ul>

          </li>

          <li>
            <button
              onClick={handleLogout}
              className={`${baseLink} ${hoverGlow} text-base-content cursor-pointer`}
            >
              <LogOut className="size-4 sm:size-5 shrink-0" />
              <span className="grow text-left truncate">LogOut</span>
            </button>
          </li>

        </ul>

      </div>

    </div>
  );
};

export default Dashboard;