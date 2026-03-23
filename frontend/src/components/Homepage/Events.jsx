import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { Calendar } from "lucide-react";
import { useState } from "react";
import CalendarDemo from "./Calendar";

const events = [
  { id: 1, title: "Barangay Assembly", date: "March 25, 2026", image: "src/assets/test.jpg" },
  { id: 2, title: "Clean-Up Drive", date: "April 2, 2026", image: "src/assets/test.jpg" },
  { id: 3, title: "Health Program", date: "April 10, 2026", image: "/images/event3.jpg" },
  { id: 4, title: "Youth Sports Festival", date: "April 20, 2026", image: "/images/event4.jpg" },
  { id: 5, title: "Livelihood Seminar", date: "May 5, 2026", image: "/images/event5.jpg" },
  { id: 6, title: "Community Outreach", date: "May 15, 2026", image: "/images/event6.jpg" },
];

const EventsCarousel = () => {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const handleCalendarClick = () => {
    setIsCalendarOpen(true);
  };

  return (
    <>
      {isCalendarOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsCalendarOpen(false)}
          />
           {/* Modal */}
          <div className="relative bg-white rounded-2xl shadow-lg p-6 z-50">
            <button
              onClick={() => setIsCalendarOpen(false)}
              className="absolute top-2 right-2 text-gray-500 hover:text-black"
            >
              ✕
            </button>

            <CalendarDemo />
          </div>
        </div>
      )}

      <section className="w-full overflow-hidden py-12 pb-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
            Upcoming Events
            <button
              onClick={handleCalendarClick}
              className="p-2 rounded hover:bg-gray-200 transition-colors"
              aria-label="Open calendar"
            >
              <Calendar className="w-6 h-6 text-gray-700 cursor-pointer" />
            </button>
          </h2>

          <div className="relative">
            <div className="pointer-events-none absolute left-0 top-0 h-full w-16 bg-linear-to-r from-white to-transparent z-10" />
            <div className="pointer-events-none absolute right-0 top-0 h-full w-16 bg-linear-to-l from-white to-transparent z-10" />

            <Carousel
              opts={{
                align: "center",
                dragFree: true,
                containScroll: "trimSnaps",
              }}
              className="w-full cursor-grab active:cursor-grabbing"
            >
              <CarouselContent className="-ml-3 pb-4">
                {events.map((event) => (
                  <CarouselItem
                    key={event.id}
                    className="pl-3 basis-[75%] sm:basis-[50%] md:basis-[35%] lg:basis-[25%]"
                  >
                    <article className="bg-white rounded-2xl shadow-sm hover:shadow-md transition overflow-hidden">
                      <div className="w-full h-44">
                        <img
                          src={event.image}
                          alt={event.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-4">
                        <h3 className="text-base font-semibold text-gray-800">
                          {event.title}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                          {event.date}
                        </p>
                      </div>
                    </article>
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
          </div>
        </div>
      </section>
    </>
  );
};

export default EventsCarousel;