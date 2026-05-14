import { useEffect, useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { axiosInstance } from "../../lib/axios.js";
import { getImageUrl } from "../../lib/imagehelper.js";

import EventsCarousel from "./Events";
import ServicesHeroSection from "./ServicesHeroSection";
import MissionVision from "./MissionVision";
import Blog from "./Blog";

function HeroSection() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch featured tourism, barangay, and homepage items for hero carousel
  useEffect(() => {
    const fetchHomepage = async () => {
      try {
        // Fetch featured tourism items (tourist spots)
        let tourismSlides = [];
        try {
          const tourismRes = await axiosInstance.get("/public/tourism/tourist-spots");
          tourismSlides = (tourismRes.data.data || [])
            .filter(item => item.featured === true)
            .map((item) => ({
              img: item.photo ? getImageUrl(item.photo) : "src/assets/test.jpg",
              title: item.title,
              desc: item.synopsis,
            }));
        } catch (err) {
          console.error("Error fetching tourism items:", err);
        }

        // Fetch featured festivals
        let festivalSlides = [];
        try {
          const festivalRes = await axiosInstance.get("/public/tourism/festival");
          festivalSlides = (festivalRes.data.data || [])
            .filter(item => item.featured === true)
            .map((item) => ({
              img: item.photo ? getImageUrl(item.photo) : "src/assets/test.jpg",
              title: item.title,
              desc: item.synopsis,
            }));
        } catch (err) {
          console.error("Error fetching festival items:", err);
        }

        // Fetch featured events
        let eventSlides = [];
        try {
          const eventRes = await axiosInstance.get("/public/events");
          eventSlides = (eventRes.data.data || [])
            .filter(item => item.featured === true)
            .map((item) => ({
              img: item.photo ? getImageUrl(item.photo) : "src/assets/test.jpg",
              title: item.title,
              desc: item.description,
            }));
        } catch (err) {
          console.error("Error fetching events:", err);
        }

        // Fetch featured utility locations
        let utilitySlides = [];
        try {
          const utilityRes = await axiosInstance.get("/utility-locations");
          utilitySlides = (utilityRes.data.data || [])
            .filter(item => item.featured === true)
            .map((item) => ({
              img: item.photo ? getImageUrl(item.photo) : "src/assets/test.jpg",
              title: item.name,
              desc: item.address || item.description || "",
            }));
        } catch (err) {
          console.error("Error fetching utility locations:", err);
        }

        // Fetch featured barangay items from all sectors
        const sectors = ["central", "gulf", "north", "rangas"];
        let barangaySlides = [];

        for (const sector of sectors) {
          try {
            const barangayRes = await axiosInstance.get(`/public/barangay/sectors/${sector}`);
            const featured = (barangayRes.data.data || [])
              .filter(item => item.featured === true)
              .map((item) => ({
                img: item.photo ? getImageUrl(item.photo) : "src/assets/test.jpg",
                title: item.name,
                desc: item.address || item.description || "",
              }));
            barangaySlides = [...barangaySlides, ...featured];
          } catch (err) {
            console.error(`Error fetching ${sector} barangays:`, err);
          }
        }

        // Fetch homepage data
        let homepageSlides = [];
        try {
          const homepageRes = await axiosInstance.get("/public/homepage");
          homepageSlides = (homepageRes.data.data || []).map((item) => ({
            img: item.photo ? getImageUrl(item.photo) : "src/assets/test.jpg",
            title: item.title,
            desc: item.description,
          }));
        } catch (err) {
          console.error("Error fetching homepage items:", err);
        }

        // Combine tourism, festivals, events, utility locations, barangay, and homepage items
        const allSlides = [...tourismSlides, ...festivalSlides, ...eventSlides, ...utilitySlides, ...barangaySlides, ...homepageSlides];
        setSlides(allSlides.length > 0 ? allSlides : []);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching carousel items:", error);
        setLoading(false);
      }
    };

    fetchHomepage();
  }, []);

  // Auto-slide effect
  useEffect(() => {
    if (slides.length === 0) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % slides.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [slides]);


  return (
    <>
      <div className="w-full mx-auto relative">
        {loading ? (
          <div className="w-full h-64 sm:h-80 md:h-138.75 flex items-center justify-center bg-gray-200">
            <p className="text-gray-600">Loading carousel...</p>
          </div>
        ) : (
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
        )}
      </div>

      <EventsCarousel/>
      <ServicesHeroSection />
      <MissionVision />
      <Blog/>
    </>
  );
}

export default HeroSection;