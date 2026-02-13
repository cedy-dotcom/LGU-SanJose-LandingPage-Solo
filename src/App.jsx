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

              {/*inside the page Route*/}
              {/*Footer Route*/}
            </Routes>
          <Footer />
        </Router>
      </div>
    </>
  )
}

export default App
