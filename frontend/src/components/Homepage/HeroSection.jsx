import { useEffect, useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

import EventsCarousel from "./Events";
import ServicesHeroSection from "./ServicesHeroSection";
import MissionVision from "./MissionVision";

function HeroSection() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const slides = [
    {
      img: "src/assets/test.jpg",
      title: "Municipal Building of San Jose",
      desc: "This is the first slide of the carousel.",
    },
    {
      img: "src/assets/CHURCH.png",
      title: "Archdiocesan Shrine of St. Joseph",
      desc: "This is the second slide of the carousel.",
    },
    {
      img: "src/assets/KB.png",
      title: "Kasalang Bayan ng San Jose",
      desc: "This is the third slide of the carousel.",
    },
  ];

  // Auto-slide effect
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % slides.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);


  return (
    <>
      <div className="w-full mx-auto relative">
        <Carousel className="relative">
          <CarouselContent>
            {slides.map((slide, index) => (
              <CarouselItem
                key={index}
                className={currentIndex === index ? "block" : "hidden"}
              >
                <div className="w-full h-64 sm:h-80 md:h-138.75 overflow-hidden relative">
                  <img
                    src={slide.img}
                    alt={slide.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="px-4 py-2 text-center">
                  <h2 className="text-xl sm:text-2xl md:text-3xl font-bold">
                    {slide.title}
                  </h2>
                  <p className="text-gray-600 text-sm sm:text-base mt-2">
                    {slide.desc}
                  </p>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>

          {/* Dot indicators */}
          <div className="absolute bottom-25 left-1/2 transform -translate-x-1/2 flex gap-2">
            {slides.map((_, index) => (
              <span
                key={index}
                className={`w-3 h-3 rounded-full transition-all ${
                  currentIndex === index ? "bg-blue-600" : "bg-gray-300"
                }`}
              ></span>
            ))}
          </div>
        </Carousel>
      </div>

      <EventsCarousel/>
      <ServicesHeroSection />
      <MissionVision />
    </>
  );
}

export default HeroSection;