import { BrowserRouter as Router, Routes, Route } from 'react-router-dom' 
import CentralSector from './components/Sector/CentralSector'
import GulfSector from './components/Sector/GulfSector'
import RangasSector from './components/Sector/RangasSector'
import NorthSector from './components/Sector/NorthSector'
import HeroSection from './components/Homepage/HeroSection'
import Header from './components/Header'
import Footer from './components/Footer'

function App() {

  return (
    <>
      <div>
        <Router>
          <Header /> 

          
            <Routes>
              <Route path="/" element={<HeroSection />} />
              <Route path="/CentralSector" element={<CentralSector />} />
              <Route path="/GulfSector" element={<GulfSector />} />
              <Route path="/RangasSector" element={<RangasSector />} />
              <Route path="/NorthSector" element={<NorthSector />} />
            </Routes>

          <Footer />
        </Router>
      </div>
    </>
  )
}

export default App
