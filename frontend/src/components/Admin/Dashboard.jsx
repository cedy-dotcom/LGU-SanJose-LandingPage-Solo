import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import {
  ChevronUp,
  House,
  MapPinHouse,
  Plane,
  HandCoins,
  PencilRuler,
  Info,
  ChevronDown
} from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";

const Dashboard = ({ isOpen, onLinkClick }) => {

  useGSAP(() => {
    gsap.fromTo(
      ".group1",
      { y: -50, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        stagger: 0.2,
        duration: 1,
        ease: "power2.inOut"
      }
    );

    gsap.fromTo(
      ".menu-list",
      { x: -50, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        stagger: 0.2,
        duration: 1,
        ease: "power2.inOut"
      }
    );
  }, []);

  const [homeOpen, setHomeOpen] = useState(false);
  const [tourismOpen, setTourismOpen] = useState(false);
  const [serviceOpen, setServiceOpen] = useState(false);
  const [aboutusOpen, setAboutUsOpen] = useState(false);
  return (
    <div
      className={`
        fixed top-0 left-0 z-50 h-screen w-70 md:w-80 
        bg-base-100 border-r-2 border-base-200 shadow-2xl overflow-y-auto
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0 lg:static lg:block
      `}
    >
      {/* Header */}
      <div className="sticky top-0 z-40 bg-base-100 w-68 pt-6 pb-6 border-base-300 mx-auto">
        <span className="uppercase font-mono text-2xl text-center block text-base-content">
          Admin
        </span>
      </div>

      <div className="mb-8 flex justify-center">
        <ul className="menu-list mt-6 flex flex-col space-y-5 mb-6">

          {/* Homepage */}
          <li>
            <NavLink
              to="/Dashboard/homepage"
              onClick={onLinkClick}
              className="w-65 hover:bg-base-content/30 py-2 px-3 rounded-sm flex items-center space-x-2 text-base-content font-medium"
            >
              <House className="size-5" />
              <span className="grow text-left">Homepage</span>
            </NavLink>
          </li>

          {/* Barangay */}
          <li>
            <button
              onClick={() => setHomeOpen(!homeOpen)}
              className="w-65 hover:bg-base-content/30 py-2 px-3 rounded-sm flex items-center space-x-2 text-base-content font-medium"
            >
              <MapPinHouse className="size-5" />
              <span className="grow text-left">Barangay</span>
              {homeOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>

            {homeOpen && (
              <ul className="mt-2 space-y-2 ml-7 text-sm w-48">
                <li>
                  <NavLink to="/Dashboard/central-sector">Central Sector</NavLink>
                </li>
                <li>
                  <NavLink to="/Dashboard/gulf-sector">Gulf Sector</NavLink>
                </li>
                <li>
                  <NavLink to="/Dashboard/north-sector">North Sector</NavLink>
                </li>
                <li>
                  <NavLink to="/Dashboard/rangas-sector">Rangas Sector</NavLink>
                </li>
              </ul>
            )}
          </li>

          {/* Tourism */}
          <li>
            <button
              onClick={() => setTourismOpen(!tourismOpen)}
              className="w-65 hover:bg-base-content/30 py-2 px-3 rounded-sm flex items-center space-x-2 text-base-content font-medium"
            >
              <Plane className="size-5" />
              <span className="grow text-left">Tourism</span>
              {tourismOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>

            {tourismOpen && (
              <ul className="mt-2 space-y-2 ml-7 text-sm w-48">
                <li>
                  <NavLink to="/Dashboard/TouristSpots">Tourist Spots</NavLink>
                </li>
                <li>
                  <NavLink to="/Dashboard/Festivals">Festivals</NavLink>
                </li>
              </ul>
            )}
          </li>

          {/* Services */}
          <li>
            <button
              onClick={() => setServiceOpen(!serviceOpen)}
              className="w-65 hover:bg-base-content/30 py-2 px-3 rounded-sm flex items-center space-x-2 text-base-content font-medium"
            >
              <HandCoins className="size-5" />
              <span className="grow text-left">Services</span>
              {serviceOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>

            {serviceOpen && (
              <ul className="mt-2 space-y-2 ml-7 text-sm w-48">
                <li>
                  <NavLink to="">
                    Online 
                  </NavLink>
                </li>
                <li>
                  <NavLink to="">
                    not online
                  </NavLink>
                </li>
                <li>
                  <NavLink to="">
                    Tasks Used During services
                  </NavLink>
                </li>
                <li>
                  <NavLink to="">
                    Conclusion of the Evaluation
                  </NavLink>
                </li>
              </ul>
            )}
          </li>

          {/* About Us */}
          <li>
            <button
              onClick={() => setAboutUsOpen(!aboutusOpen)}
              className="w-65 hover:bg-base-content/30 py-2 px-3 rounded-sm flex items-center space-x-2 text-base-content font-medium"
            >
              <Info className="size-5" />
              <span className="grow text-left">About Us</span>
              {aboutusOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>

            {aboutusOpen && (
              <ul className="mt-2 space-y-2 ml-7 text-sm w-48">
                <li>
                  <NavLink to="/Dashboard/mayor">
                    Office of the mayor 
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/Dashboard/legistatives">
                    Legistatives
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/Dashboard/executives">
                    Executives
                  </NavLink>
                </li>
              </ul>
            )}
          </li>

        </ul>
      </div>
    </div>
  );
};

export default Dashboard;