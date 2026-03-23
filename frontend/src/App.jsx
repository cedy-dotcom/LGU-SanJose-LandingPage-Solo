import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import CentralSector from "./components/Sector/CentralSector";
import GulfSector from "./components/Sector/GulfSector";
import RangasSector from "./components/Sector/RangasSector";
import NorthSector from "./components/Sector/NorthSector";
import HeroSection from "./components/Homepage/HeroSection";
import Header from "./components/Header";
import Footer from "./components/Footer";
import History from "./components/AboutUs/History";
import OfficeOTMayor from "./components/AboutUs/OfficeOTMayor";
import Legislatives from "./components/AboutUs/Legislatives";
import Executives from "./components/AboutUs/Executives";
import Services from "./components/Services/Services";
import OnlineServices from "./components/Services/OnlineServices";
import SocialServices from "./components/Services/SocialServices";
import CivilRegistryServices from "./components/Services/CivilRegistryServices";
import TouristSpots from "./components/Tourism/TouristSpots";
import Festivals from "./components/Tourism/Festivals";
import Login from "./components/Admin/Login";
import AdminLayout from "./components/Admin/AdminLayout";
import HomepageAdmin from "./components/Admin/HomepageAdmin";
import CentralSectorAdmin from "./components/Admin/CentralSectorAdmin";
import GulfSectorAdmin from "./components/Admin/GulfSectorAdmin";
import NorthSectorAdmin from "./components/Admin/NorthSectorAdmin";
import RangasSectorAdmin from "./components/Admin/RangasSectorAdmin";
import FestivalsAdmin from "./components/Admin/FestivalsAdmin";
import TouristSpotsAdmin from "./components/Admin/TouristSpotsAdmin";
import MayorAdmin from "./components/Admin/MayorAdmin";
import ExecutivesAdmin from "./components/Admin/Executives";
import LegistativesAdmin from "./components/Admin/Legistatives";
import EventsAdmin from "./components/Admin/EventsAdmin";
import BrgyOfficials from "./components/Sector/BrgyOfficials";
import CentralOfficials from "./components/Admin/CentralOfficials";
import PublicRoute from "./components/routes/publicRoutes";
import ProtectedRoute from "./components/routes/ProtectedRoute";


function App() {

 

 
  return (
    <Router>
      <Routes>

        {/* LOGIN PAGE (No Header & Footer) */}
        <Route path="/Login" element={<PublicRoute><Login /></PublicRoute>} />

        {/* ADMIN DASHBOARD WITH NESTED ROUTES */}
        <Route path="/Dashboard" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
          <Route path="homepage" element={<HomepageAdmin />} />
          <Route path="events" element={<EventsAdmin />} />
          <Route path="central-sector" element={<CentralSectorAdmin />} />
          <Route path="gulf-sector" element={<GulfSectorAdmin />} />
          <Route path="north-sector" element={<NorthSectorAdmin />} />
          <Route path="rangas-sector" element={<RangasSectorAdmin />} />
          <Route path="Festivals" element={<FestivalsAdmin />} />
          <Route path="TouristSpots" element={<TouristSpotsAdmin />} />
          <Route path="mayor" element={<MayorAdmin />} />
          <Route path="executives" element={<ExecutivesAdmin />} />
          <Route path="legistatives" element={<LegistativesAdmin />} />
          <Route path="CentralOfficials" element={<CentralOfficials />} />

        </Route>


        {/* ALL OTHER PAGES WITH HEADER + FOOTER */}
        <Route
          path="/*"
          element={
            <>
              <Header />
              <Routes>
                <Route path="/" element={<HeroSection />} />
                <Route path="/CentralSector" element={<CentralSector />} />
                <Route path="/GulfSector" element={<GulfSector />} />
                <Route path="/RangasSector" element={<RangasSector />} />
                <Route path="/NorthSector" element={<NorthSector />} />
                <Route path="/History" element={<History />} />
                <Route path="/OfficeOfTheMayor" element={<OfficeOTMayor />} />
                <Route path="/Legislatives" element={<Legislatives />} />
                <Route path="/Executives" element={<Executives />} />
                <Route path="/Services" element={<Services />} />
                <Route path="/TouristSpots" element={<TouristSpots />} />
                <Route path="/Festivals" element={<Festivals />} />
                <Route path="/OnlineServices" element={<OnlineServices />} />
                <Route path="/SocialServices" element={<SocialServices />} />
                <Route path="/CivilRegistryServices" element={<CivilRegistryServices />} />

                <Route path="/BrgyOfficials" element={<BrgyOfficials />} />
              </Routes>
              <Footer />
            </>
          }
        />

      </Routes>
    </Router>
  );
}

export default App;