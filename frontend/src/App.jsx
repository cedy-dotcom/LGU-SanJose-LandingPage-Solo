import { BrowserRouter as Router, Routes, Route } from 'react-router-dom' 
import CentralSector from './components/Sector/CentralSector'
import GulfSector from './components/Sector/GulfSector'
import RangasSector from './components/Sector/RangasSector'
import NorthSector from './components/Sector/NorthSector'
import HeroSection from './components/Homepage/HeroSection'
import Header from './components/Header'
import Footer from './components/Footer'
import History from './components/AboutUs/History'
import OfficeOTMayor from './components/AboutUs/OfficeOTMayor'
import Legislatives from './components/AboutUs/Legislatives'
import Executives from './components/AboutUs/Executives'  
import Services from './components/Services/Services'
import OnlineServices from './components/Services/OnlineServices'
import SocialServices from './components/Services/SocialServices'
import CivilRegistryServices from './components/Services/CivilRegistryServices'
import TouristSpots from './components/Tourism/TouristSpots'
import Festivals from './components/Tourism/Festivals'

function App() {

  return (
    <>
      <div>
        <Router>
          <Header /> 
            <Routes>
              {/*Header Route*/}
              <Route path="/" element={<HeroSection />} />
              <Route path="/CentralSector" element={<CentralSector />} />
              <Route path="/GulfSector" element={<GulfSector />} />
              <Route path="/RangasSector" element={<RangasSector />} />
              <Route path="/NorthSector" element={<NorthSector />} />
              <Route path="/History" element={<History />} />
              <Route path="/OfficeOfTheMayor" element={<OfficeOTMayor />} />
              <Route path="/Legislatives" element={<Legislatives />} /> 
              <Route path="/Executives" element={<Executives />} />
              <Route path="/Services" element={<Services/> } />

              {/*Tourism page Route*/}
              <Route path="/TouristSpots" element={<TouristSpots/> } />
              <Route path="/Festivals" element={<Festivals/> } />

              {/*Service page Route*/}
              <Route path="/OnlineServices" element={<OnlineServices/> } />
              <Route path="/SocialServices" element={<SocialServices/>} />
              <Route path="/CivilRegistryServices" element={<CivilRegistryServices/>} />
            
            </Routes>
          <Footer />
        </Router>
      </div>
    </>
  )
}

export default App
