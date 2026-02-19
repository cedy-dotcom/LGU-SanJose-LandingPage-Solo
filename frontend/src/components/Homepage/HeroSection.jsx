import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

import ServicesHeroSection from "./ServicesHeroSection";
import MissionVision from "./MissionVision";

function HeroSection() {
  return (
    <> 
   <div className="w-full mx-auto">
  <Carousel className="relative">

    <CarouselContent>
      <CarouselItem>
        <div className="w-full h-64 sm:h-80 md:h-[550px] overflow-hidden">
          <img
            src="src/assets/test.jpg"
            alt="Hero Image"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="px-4 py-2 text-center">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold">
            Municipal Building of San Jose
          </h2>
          <p className="text-gray-600 text-sm sm:text-base mt-2">
            This is the first slide of the carousel.
          </p>
        </div>
      </CarouselItem>

      <CarouselItem>...</CarouselItem>
      <CarouselItem>...</CarouselItem>
    </CarouselContent>

    {/* Bottom Controls */}
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-4 p-15">
      <CarouselPrevious className="w-10 h-10 sm:w-12 sm:h-12 static" />
      <CarouselNext className="w-10 h-10 sm:w-12 sm:h-12 static" />
    </div>

  </Carousel>
</div>



    <ServicesHeroSection />
    <MissionVision />
    </>

  );
}

export default HeroSection;