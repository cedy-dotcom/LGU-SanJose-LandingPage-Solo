import { useState } from "react";

const slides = [
  { id: 1, title: "INTO THE WILD", description: "Explore the untamed beauty of nature and adventure.", image: "/src/assets/test.jpg" },
  { id: 2, title: "FESTIVAL VIBES", description: "Celebrate culture and tradition in San Jose.", image: "/src/assets/Mayor.png" },
  { id: 3, title: "DISCOVER MORE", description: "Experience breathtaking landscapes and history.", image: "/src/assets/test.jpg" },
  { id: 4, title: "4TH", description: "Experience breathtaking landscapes and history.", image: "/src/assets/test.jpg" },
  { id: 5, title: "5TH", description: "Experience breathtaking landscapes and history.", image: "/src/assets/test.jpg" },
];

function TouristSpots() {
  const [current, setCurrent] = useState(0);

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  return (
    <section className="relative w-full h-screen overflow-hidden bg-black text-white">

      {/* FULL SCREEN BACKGROUND IMAGE */}
      <div
        className="absolute inset-0 transition-all duration-700 ease-in-out"
        style={{
          backgroundImage: `url(${slides[current].image})`,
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
            {slides[current].description}
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
            <button className="px-6 py-3 bg-white text-black rounded-full font-semibold hover:bg-gray-200 transition">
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
        <div className="mt-8 md:absolute md:bottom-10 md:right-16 w-full md:w-80 h-40 sm:h-52 flex items-center justify-center overflow-visible">
          {slides.map((slide, index) => {
            let offset = index - current;
            if (offset < -Math.floor(slides.length / 2)) offset += slides.length;
            if (offset > Math.floor(slides.length / 2)) offset -= slides.length;
            if (Math.abs(offset) > 3) return null;

            const scale = offset === 0 ? 1 : 0.7;
            const translateX = offset * (window.innerWidth < 640 ? 50 : 90); // smaller spacing on mobile
            const rotateY = offset * (window.innerWidth < 640 ? -15 : -25);  // smaller tilt on mobile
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
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                />
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

export default TouristSpots;