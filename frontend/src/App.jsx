import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import AuthErrorBoundary from "./components/AuthErrorBoundary";
import CentralSector from "./components/Sector/CentralSector";
import GulfSector from "./components/Sector/GulfSector";
import RangasSector from "./components/Sector/RangasSector";
import NorthSector from "./components/Sector/NorthSector";
import HeroSection from "./components/Homepage/HeroSection";
import Header from "./components/Header";
import Footer from "./components/Footer";
import History from "./components/AboutUs/History";
import OfficeOTMayor from "./components/AboutUs/OfficeOTMayor";
import Executives from "./components/AboutUs/Executives";
import Legislative from "./components/AboutUs/Legislative";
import Services from "./components/Services/Services";
import OnlineServices from "./components/Services/OnlineServices";
import SocialServices from "./components/Services/SocialServices";
import CivilRegistryServices from "./components/Services/CivilRegistryServices";
import TouristSpots from "./components/Tourism/TouristSpots";
import Festivals from "./components/Tourism/Festivals";
import CityMap from "./components/Tourism/CityMap";
import Login from "./components/Admin/Login";
import AdminLayout from "./components/Admin/AdminLayout";
import HomepageAdmin from "./components/Admin/HomepageAdmin";
import CentralSectorAdmin from "./components/Admin/CentralSectorAdmin";
import GulfSectorAdmin from "./components/Admin/GulfSectorAdmin";
import NorthSectorAdmin from "./components/Admin/NorthSectorAdmin";
import RangasSectorAdmin from "./components/Admin/RangasSectorAdmin";
import FestivalsAdmin from "./components/Admin/FestivalsAdmin";
import TouristSpotsAdmin from "./components/Admin/TouristSpotsAdmin";
import UtilityLocationAdmin from "./components/Admin/UtilityLocationAdmin";
import MayorAdmin from "./components/Admin/MayorAdmin";
import ExecutivesAdmin from "./components/Admin/Executives";
import LegislativeAdmin from "./components/Admin/Legislative";
import EventsAdmin from "./components/Admin/EventsAdmin";
import BlogAdmin from "./components/Admin/BlogAdmin";
import CentralPublicOfficials from "./components/Sector/CentralOfficials";
import GulfPublicOfficials from "./components/Sector/GulfOfficials";
import NorthPublicOfficials from "./components/Sector/NorthOfficials";
import RangasPublicOfficials from "./components/Sector/RangasOfficials";
import CentralOfficials from "./components/Admin/CentralOfficials";
import GulfOfficials from "./components/Admin/GulfOfficials";
import NorthOfficials from "./components/Admin/NorthOfficials";
import RangasOfficials from "./components/Admin/RangasOfficials";
import PublicRoute from "./components/routes/publicRoutes";
import ProtectedRoute from "./components/routes/ProtectedRoute";
import FloatingChatBubble from "./components/FloatingChatBubble";
import Reports from "./components/Admin/Reports";
import UserDashboard from "./components/UserDashboard";
import UserReportDetail from "./components/UserReportDetail";


function App() {

 

 
  return (
    <AuthErrorBoundary>
      <AuthProvider>
        <Router>
          <Routes>

        {/* USER DASHBOARD (With Header & Footer) */}
        <Route
          path="/user-dashboard"
          element={
            <>
              <Header />
              <UserDashboard />
              <Footer />
            </>
          }
        />

        {/* LOGIN PAGE (No Header & Footer) */}
        <Route path="/Login" element={<PublicRoute><Login /></PublicRoute>} />

        {/* ADMIN DASHBOARD WITH NESTED ROUTES */}
        <Route path="/Dashboard" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
          <Route path="hero" element={<HomepageAdmin />} />
          <Route path="events" element={<EventsAdmin />} />
          <Route path="blog" element={<BlogAdmin />} />
          <Route path="central-sector" element={<CentralSectorAdmin />} />
          <Route path="gulf-sector" element={<GulfSectorAdmin />} />
          <Route path="north-sector" element={<NorthSectorAdmin />} />
          <Route path="rangas-sector" element={<RangasSectorAdmin />} />
          <Route path="Festivals" element={<FestivalsAdmin />} />
          <Route path="TouristSpots" element={<TouristSpotsAdmin />} />
          <Route path="CityMap" element={<UtilityLocationAdmin />} />
          <Route path="mayor" element={<MayorAdmin />} />
          <Route path="executives" element={<ExecutivesAdmin />} />
          <Route path="legislative" element={<LegislativeAdmin />} />
          <Route path="reports" element={<Reports />} />
          
          <Route path="CentralOfficials" element={<CentralOfficials />} />
          <Route path="GulfOfficials" element={<GulfOfficials />} />
          <Route path="NorthOfficials" element={<NorthOfficials />} />
          <Route path="RangasOfficials" element={<RangasOfficials />} />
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
                <Route path="/Executives" element={<Executives />} />
                <Route path="/Legislative" element={<Legislative />} />
                <Route path="/Services" element={<Services />} />
                <Route path="/TouristSpots" element={<TouristSpots />} />
                <Route path="/Festivals" element={<Festivals />} />
                <Route path="/Map" element={<CityMap />} />
                <Route path="/OnlineServices" element={<OnlineServices />} />
                <Route path="/SocialServices" element={<SocialServices />} />
                <Route path="/CivilRegistryServices" element={<CivilRegistryServices />} />
                <Route path="/reports/:reportId" element={<UserReportDetail />} />

                <Route path="/CentralSector/CentralOfficials/:barangayId" element={<CentralPublicOfficials/>} />
                <Route path="/GulfSector/GulfOfficials/:barangayId" element={<GulfPublicOfficials/>} />
                <Route path="/NorthSector/NorthOfficials/:barangayId" element={<NorthPublicOfficials/>} />
                <Route path="/RangasSector/RangasOfficials/:barangayId" element={<RangasPublicOfficials/>} />
              </Routes>
              <Footer />
              <FloatingChatBubble />
            </>
          }
        />

      </Routes>
      </Router>
      </AuthProvider>
    </AuthErrorBoundary>
  );
}

export default App;