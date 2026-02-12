import About from "./About";
import MissionVision from "./MissionVision";

function HeroSection() {
  return (
    <> 
    <section className="hero-section">
      <div className="container">
        <h1>Welcome to Our Website</h1>
        <p>Your journey to excellence starts here.</p>
        <button className="cta-button">Get Started</button>
      </div>
    </section>

    <About />
    <MissionVision />
    </>

  );
}

export default HeroSection;