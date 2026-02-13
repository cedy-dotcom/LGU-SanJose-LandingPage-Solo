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
    <div className="w-4/5 mx-auto p-4">
      <Carousel>
        <CarouselContent>
          <CarouselItem>
             <img src="src/assets/test.jpg" alt="Hero Image"/>
             <h2 className="text-2xl font-bold mt-4">Municipal Building of San Jose</h2>
             <p className="text-gray-600">This is the first slide of the carousel.</p>
          </CarouselItem>
          <CarouselItem>...</CarouselItem>
          <CarouselItem>...</CarouselItem>
        </CarouselContent>
        <CarouselPrevious className="w-12 h-12 " />
        <CarouselNext className="w-12 h-12" />
      </Carousel>
    </div>

    <ServicesHeroSection />
    <MissionVision />
    </>

  );
}

export default HeroSection;