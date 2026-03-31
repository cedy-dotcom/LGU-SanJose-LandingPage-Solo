import { useState, useEffect, useRef } from "react";
import { axiosInstance } from "../../lib/axios.js";
import { getImageUrl } from "../../lib/imagehelper.js";
import { X } from "lucide-react";

function TouristSpots() {
  const [slides, setSlides] = useState([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showDrawer, setShowDrawer] = useState(false);
  const [selectedSpot, setSelectedSpot] = useState(null);
  const drawerRef = useRef(null);
  const sectionRef = useRef(null);

  // Fetch tourist spots from API
  useEffect(() => {
    const fetchTouristSpots = async () => {
      try {
        const { data } = await axiosInstance.get("/public/tourism/tourist-spots");
        setSlides(data.data || []);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching tourist spots:", error);
        setLoading(false);
      }
    };
    fetchTouristSpots();
  }, []);

  // Scroll to section on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      if (sectionRef.current) {
        sectionRef.current.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Prevent body scroll when drawer is open
  useEffect(() => {
    if (showDrawer) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [showDrawer]);

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  const handleSeeMore = (spot) => {
    setSelectedSpot(spot);
    setShowDrawer(true);
    // Scroll to top of drawer
    setTimeout(() => {
      if (drawerRef.current) {
        drawerRef.current.scrollTop = 0;
      }
    }, 0);
  };

  const closeDrawer = () => {
    setShowDrawer(false);
    setTimeout(() => setSelectedSpot(null), 300);
  };

  if (loading) {
    return (
      <section className="relative w-full h-screen flex items-center justify-center bg-black text-white">
        <p>Loading tourist spots...</p>
      </section>
    );
  }

  if (slides.length === 0) {
    return (
      <section className="relative w-full h-screen flex items-center justify-center bg-black text-white">
        <p>No tourist spots available</p>
      </section>
    );
  }

  return (
    <section ref={sectionRef} className="relative w-full h-screen overflow-hidden bg-black text-white">

      {/* FULL SCREEN BACKGROUND IMAGE */}
      <div
        className="absolute inset-0 transition-all duration-700 ease-in-out"
        style={{
          backgroundImage: `url(${getImageUrl(slides[current].photo)})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black/50" />
      </div>

      {/* CONTENT WRAPPER */}
      <div className="relative z-10 h-full flex flex-col md:flex-row items-center justify-center md:justify-between px-6 md:px-16 py-12 md:py-0">

        {/* LEFT SIDE TEXT */}
        <div className="max-w-xl text-center md:text-left space-y-6">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight">
            {slides[current].title}
          </h1>

          <p className="text-base sm:text-lg text-gray-200">
            {slides[current].synopsis}
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
            <button 
              onClick={() => handleSeeMore(slides[current])}
              className="px-6 py-3 bg-white text-black rounded-full font-semibold hover:bg-gray-200 transition"
            >
              See More
            </button>

            <button
              onClick={nextSlide}
              className="w-12 h-12 flex items-center justify-center border border-white rounded-full hover:bg-white hover:text-black transition"
            >
              →
            </button>
          </div>
        </div>

        {/* SMALL GRID CAROUSEL */}
        <div className="mt-8 md:absolute md:bottom-10 md:right-16 w-full md:w-96 h-40 sm:h-52 flex items-center justify-center overflow-visible">
          {slides.map((slide, index) => {
            let offset = index - current;
            if (offset < -Math.floor(slides.length / 2)) offset += slides.length;
            if (offset > Math.floor(slides.length / 2)) offset -= slides.length;
            if (Math.abs(offset) > 3) return null;

            const scale = offset === 0 ? 1 : 0.7;
            const translateX = offset * (window.innerWidth < 640 ? 65 : 120);
            const rotateY = offset * (window.innerWidth < 640 ? -15 : -25);
            const opacity = offset === 0 ? 1 : 0.6;
            const zIndex = -Math.abs(offset) + slides.length;

            return (
              <div
                key={slide.id}
                onClick={() => setCurrent(index)}
                className="absolute w-28 sm:w-36 h-36 sm:h-52 rounded-xl overflow-hidden cursor-pointer transition-all duration-500 ease-in-out"
                style={{
                  transform: `translateX(${translateX}px) scale(${scale}) rotateY(${rotateY}deg)`,
                  opacity,
                  zIndex,
                }}
              >
                <img
                  src={getImageUrl(slide.photo)}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                />
              </div>
            );
          })}
        </div>

      </div>

      {/* FULL SCREEN DRAWER */}
      {showDrawer && selectedSpot && (
        <div
          className={`fixed inset-0 z-40 transition-opacity duration-300 ${
            showDrawer ? "bg-black/70 opacity-100" : "bg-black/0 opacity-0 pointer-events-none"
          }`}
          onClick={closeDrawer}
        />
      )}

      {showDrawer && selectedSpot && (
        <div
          ref={drawerRef}
          className={`fixed inset-0 z-50 bg-black overflow-y-auto transition-transform duration-300 ${
            showDrawer ? "translate-x-0" : "translate-x-full"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* CLOSE BUTTON */}
          <button
            onClick={closeDrawer}
            className="sticky top-0 right-0 ml-auto block p-4 hover:bg-gray-900 rounded-full transition z-50 text-white"
          >
            <X size={32} />
          </button>

          {/* DRAWER CONTENT */}
          <div className="w-full px-6 md:px-16 py-8 md:py-12 text-white">
            {/* HERO IMAGE */}
            {selectedSpot.photo && (
              <div className="w-full h-96 rounded-lg overflow-hidden mb-8 shadow-xl">
                <img
                  src={getImageUrl(selectedSpot.photo)}
                  alt={selectedSpot.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* TITLE */}
            <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
              {selectedSpot.title}
            </h1>

            {/* SYNOPSIS */}
            <p className="text-lg md:text-xl text-gray-300 mb-8 leading-relaxed">
              {selectedSpot.synopsis}
            </p>

            {/* DIVIDER */}
            <div className="h-px bg-gray-700 my-8" />

            {/* FULL DESCRIPTION */}
            <div className="max-w-3xl space-y-4 pb-12">
              <h2 className="text-2xl font-semibold text-white">About This Place</h2>
              <p className="text-base md:text-lg text-gray-200 leading-relaxed whitespace-pre-line">
                {selectedSpot.description}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default TouristSpots;