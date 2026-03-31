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
  LogOut
} from "lucide-react";
import { useState, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useSignout } from "../Hooks/useAuth";

const Dashboard = ({ isOpen }) => {

  const navigate = useNavigate();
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

  const baseLink =
    "group relative w-65 py-2 px-3 flex items-center space-x-2 rounded-md font-medium transition-all duration-300";

  const hoverGlow =
    "hover:bg-primary/10 hover:shadow-[0_0_10px_rgba(59,130,246,0.4)]";

  const dropdownLink =
    "block px-3 py-1 rounded-md hover:bg-primary/10 hover:text-primary transition";

  const activeDropdown =
    "text-primary font-semibold border-l-2 border-primary pl-2";

  return (
    <div
      className={`
        fixed top-0 left-0 z-50 min-h-screen w-70 md:w-80
        bg-base-100 border-r border-base-300 shadow-xl overflow-hidden
        transform transition-transform duration-300
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0 lg:static lg:block
      `}
    >

      {/* Admin Title */}
      <div className="admin sticky top-0 z-50 bg-base-100 pt-8 pb-6 border-b border-base-300">

        <div className="flex flex-col items-center">

          <div className="text-xs uppercase tracking-[6px] text-base-content/50">
            Control Panel
          </div>

          <div className="text-3xl font-bold tracking-wide bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
            Admin
          </div>

        </div>

      </div>


      <div className="mb-8 flex justify-center">

        <ul className="menu-list mt-6 flex flex-col space-y-4 mb-6 overflow-y-auto max-h-[calc(100vh-140px)] pr-2">

          {/* Homepage 
          <li>
            <NavLink
              to="/Dashboard/Homepage"
              onClick={onLinkClick}
              className={({ isActive }) =>
                `${baseLink} ${hoverGlow} ${isActive ? activeLink : "text-base-content"}`
              }
            >
              <House className="size-5" />
              <span className="grow text-left">Homepage</span>
            </NavLink>
          </li>
          */}

          {/* Homepage */}
          <li>

            <button
              onClick={() =>
                toggleDropdown(homepageOpen, setHomepageOpen, homepageRef)
              }
              className={`${baseLink} ${hoverGlow}`}
            >
              <House className="size-5" />
              <span className="grow text-left">Homepage</span>

              <ChevronDown
                size={20}
                className={`transition-transform duration-300 ${
                  homepageOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <ul
              ref={homepageRef}
              className="overflow-hidden ml-7 text-sm space-y-2"
              style={{ height: 0 }}
            >

              <li>
                <NavLink
                  to="/Dashboard/hero"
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
                  className={({ isActive }) =>
                    `${dropdownLink} ${isActive ? activeDropdown : ""}`
                  }
                >
                  Events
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
              <MapPinHouse className="size-5" />
              <span className="grow text-left">Barangay</span>

              <ChevronDown
                size={20}
                className={`transition-transform duration-300 ${
                  homeOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <ul
              ref={homeRef}
              className="overflow-hidden ml-7 text-sm space-y-2"
              style={{ height: 0 }}
            >

              <li>
                <NavLink
                  to="/Dashboard/central-sector"
                  className={({ isActive }) =>
                    `${dropdownLink} ${isActive ? activeDropdown : ""}`
                  }
                >
                  Central Sector
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/Dashboard/gulf-sector"
                  className={({ isActive }) =>
                    `${dropdownLink} ${isActive ? activeDropdown : ""}`
                  }
                >
                  Gulf Sector
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/Dashboard/north-sector"
                  className={({ isActive }) =>
                    `${dropdownLink} ${isActive ? activeDropdown : ""}`
                  }
                >
                  North Sector
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/Dashboard/rangas-sector"
                  className={({ isActive }) =>
                    `${dropdownLink} ${isActive ? activeDropdown : ""}`
                  }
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
              <Plane className="size-5" />
              <span className="grow text-left">Tourism</span>

              <ChevronDown
                size={20}
                className={`transition-transform duration-300 ${
                  tourismOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <ul
              ref={tourismRef}
              className="overflow-hidden ml-7 text-sm space-y-2"
              style={{ height: 0 }}
            >

              <li>
                <NavLink
                  to="/Dashboard/TouristSpots"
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
                  className={({ isActive }) =>
                    `${dropdownLink} ${isActive ? activeDropdown : ""}`
                  }
                >
                  Festivals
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
              <HandCoins className="size-5" />
              <span className="grow text-left">Services</span>

              <ChevronDown
                size={20}
                className={`transition-transform duration-300 ${
                  serviceOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <ul
              ref={serviceRef}
              className="overflow-hidden ml-7 text-sm space-y-2"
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
              <Info className="size-5" />
              <span className="grow text-left">About Us</span>

              <ChevronDown
                size={20}
                className={`transition-transform duration-300 ${
                  aboutusOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <ul
              ref={aboutRef}
              className="overflow-hidden ml-7 text-sm space-y-2"
              style={{ height: 0 }}
            >

              <li>
                <NavLink
                  to="/Dashboard/mayor"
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
                  className={({ isActive }) =>
                    `${dropdownLink} ${isActive ? activeDropdown : ""}`
                  }
                >
                  Executives
                </NavLink>
              </li>

            </ul>

          </li>

          <li>
            <button
              onClick={handleLogout}
              className={`${baseLink} ${hoverGlow} text-base-content cursor-pointer`}
            >
              <LogOut className="size-5" />
              <span className="grow text-left">LogOut</span>
            </button>
          </li>

        </ul>

      </div>

    </div>
  );
};

export default Dashboard;