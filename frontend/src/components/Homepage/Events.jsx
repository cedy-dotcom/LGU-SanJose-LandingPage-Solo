import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "@/components/ui/carousel";
import { Calendar } from "lucide-react";
import { useState, useEffect } from "react";
import { axiosInstance } from "../../lib/axios.js";
import { getImageUrl } from "../../lib/imagehelper.js";
import CalendarDemo from "./Calendar";

const EventsCarousel = () => {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(null);
  const [calendarDateEvents, setCalendarDateEvents] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch Upcoming Events
  const fetchUpcomingEvents = async () => {
    try {
      const res = await axiosInstance.get("/public/events");
      
      // Keep ALL events for calendar filtering (including completed)
      const allEventsData = res.data.data || [];
      setAllEvents(allEventsData);
      
      // Filter for upcoming, ongoing, and recently completed events for carousel
      const now = new Date();
      
      const carouselEvents = allEventsData
        .filter(event => {
          const eventStart = new Date(event.date);
          const eventEnd = new Date(event.endDate);
          const removeAtTime = event.removeAt ? new Date(event.removeAt) : null;
          
          // Hide if removeAt has passed
          if (removeAtTime && now >= removeAtTime) return false;
          
          // Show UPCOMING events (start date is in future)
          if (eventStart >= now) return true;
          
          // Show ONGOING events (started but not ended)
          if (eventStart < now && eventEnd > now) return true;
          
          // Show COMPLETED events (if not removed by removeAt)
          if (eventEnd <= now && (!removeAtTime || now < removeAtTime)) return true;
          
          return false;
        })
        .sort((a, b) => {
          // Sort featured first, then by date
          if (b.featured !== a.featured) {
            return b.featured - a.featured;
          }
          return new Date(a.date) - new Date(b.date);
        })
        .slice(0, 7); // Limit to 7 events

      setEvents(carouselEvents); // Store carousel-filtered events
      setLoading(false);
    } catch (error) {
      console.error("Error fetching events:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUpcomingEvents();
    
    // Calculate time until next UTC minute boundary
    const now = new Date();
    const utcNow = now.getTime();
    const nextMinute = Math.ceil(utcNow / 60000) * 60000; // Next minute in UTC
    const timeUntilNextMinute = nextMinute - utcNow;
    
    // Set up refresh at UTC minute boundaries
    const initialTimeout = setTimeout(() => {
      fetchUpcomingEvents();
      // Set up recurring refresh every 1 minute (60000 milliseconds)
      const interval = setInterval(fetchUpcomingEvents, 60000);
      
      // Cleanup interval when component unmounts
      return () => clearInterval(interval);
    }, timeUntilNextMinute);
    
    // Cleanup timeout when component unmounts
    return () => clearTimeout(initialTimeout);
  }, []);

  // Prevent scrolling when modal is open
  useEffect(() => {
    if (selectedEvent) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [selectedEvent]);

  // Format date for display
  const _formatDate = (dateStr) => {
    if (!dateStr) return "";
    const options = { year: "numeric", month: "short", day: "numeric" };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  };

  // Format date and time
  const formatDateTime = (dateStr) => {
    if (!dateStr) return "";
    const options = { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  };

  // Get category badge color
  const getCategoryColor = (category) => {
    const colors = {
      FESTIVAL: "bg-purple-100 text-purple-700",
      GOVERNMENT: "bg-blue-100 text-blue-700",
      BARANGAY: "bg-green-100 text-green-700",
      SPORTS: "bg-orange-100 text-orange-700",
      EDUCATION: "bg-indigo-100 text-indigo-700",
      OTHER: "bg-gray-100 text-gray-700",
    };
    return colors[category] || colors.OTHER;
  };

  // Format category name
  const formatCategory = (category) => {
    if (!category) return null;
    return category.charAt(0) + category.slice(1).toLowerCase();
  };

  // Calculate event duration
  const calculateDuration = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // If same day, show hours
    if (start.toDateString() === end.toDateString()) {
      const hours = Math.abs(end - start) / (1000 * 60 * 60);
      if (hours === 0) return "All day";
      if (hours === 24) return "1 day";
      return `${Math.round(hours)} hours`;
    }
    
    // If different days, show days
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return `${days} days`;
  };

  const handleCalendarClick = () => {
    setIsCalendarOpen(true);
  };

  const handleCalendarDateSelect = (selectedDate) => {
    setSelectedCalendarDate(selectedDate);
    
    // Get all events (including completed) for the selected date
    const eventsForDate = allEvents.filter(event => {
      const eventStart = new Date(event.date);
      const eventEnd = new Date(event.endDate);
      const selected = new Date(selectedDate);
      
      // Check if the selected date falls within the event range
      return eventStart.toDateString() === selected.toDateString() ||
             eventEnd.toDateString() === selected.toDateString() ||
             (eventStart <= selected && eventEnd >= selected);
    });
    
    setCalendarDateEvents(eventsForDate);
  };

  const handleEventClick = (event) => {
    setSelectedEvent(event);
  };

  const handleCloseModal = () => {
    setSelectedEvent(null);
  };

  return (
    <>
      {isCalendarOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsCalendarOpen(false)}
          />
           {/* Calendar Modal */}
          <div className="relative bg-white rounded-2xl shadow-lg p-6 z-50">
            <button
              onClick={() => setIsCalendarOpen(false)}
              className="absolute top-2 right-2 text-gray-500 hover:text-black"
            >
              ✕
            </button>

            <CalendarDemo onDateSelect={handleCalendarDateSelect} />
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

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <p className="text-gray-500">Loading events...</p>
              </div>
            ) : events.length === 0 ? (
              <div className="flex items-center justify-center py-12">
                <p className="text-gray-500">No upcoming events at this time</p>
              </div>
            ) : (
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
                      <article 
                        onClick={() => handleEventClick(event)}
                        className={`bg-white rounded-2xl shadow-sm hover:shadow-md transition overflow-hidden h-full flex flex-col cursor-pointer ${
                          event.featured ? "border-2 border-yellow-400" : ""
                        }`}
                      >
                        {/* Image Container */}
                        <div className="w-full h-44 relative overflow-hidden">
                          <img
                            src={getImageUrl(event.photo)}
                            alt={event.title}
                            className="w-full h-full object-cover hover:scale-105 transition duration-300"
                          />
                          
                          {/* Featured Badge */}
                          {event.featured && (
                            <div className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                              Featured
                            </div>
                          )}

                          {/* Category & Status Badges */}
                          <div className="absolute bottom-2 left-2 flex gap-2">
                            {event.category && (
                              <div className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(event.category)}`}>
                                {formatCategory(event.category)}
                              </div>
                            )}
                            {event.eventStatus && (
                              <div className={`px-2 py-1 rounded-full text-xs font-semibold text-white ${
                                event.eventStatus === "UPCOMING" ? "bg-blue-500" :
                                event.eventStatus === "ONGOING" ? "bg-green-500" :
                                event.eventStatus === "COMPLETED" ? "bg-gray-500" :
                                "bg-red-500"
                              }`}>
                                {event.eventStatus}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Content */}
                        <div className="p-4 flex-1 flex flex-col justify-between">
                          <div>
                            <h3 className="text-base font-semibold text-gray-800 line-clamp-2">
                              {event.title}
                            </h3>
                            {event.description && (
                              <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                                {event.description}
                              </p>
                            )}
                          </div>

                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <p className="text-sm text-gray-500 font-medium">
                              📅 {formatDateTime(event.date)}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              ⏱️ {calculateDuration(event.date, event.endDate)}
                            </p>
                            {event.venue && (
                              <p className="text-xs text-gray-500 mt-1">
                                📍 {event.venue}
                              </p>
                            )}
                          </div>
                        </div>
                      </article>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="absolute left-0 top-1/2 -translate-y-1/2 z-20 -translate-x-16 bg-white/80 hover:bg-white border-gray-300 w-14 h-14 text-gray-800" />
                <CarouselNext className="absolute right-0 top-1/2 -translate-y-1/2 z-20 translate-x-16 bg-white/80 hover:bg-white border-gray-300 w-14 h-14 text-gray-800" />
              </Carousel>
            )}
          </div>
        </div>
      </section>

      {/* Fullscreen Event Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={(e) => e.target === e.currentTarget && handleCloseModal()}>
          <div className="bg-white w-full max-w-3xl max-h-[90vh] rounded-2xl shadow-xl overflow-y-auto">

            {/* Event Image */}
            <div className="w-full h-64 md:h-96 overflow-hidden">
              <img
                src={getImageUrl(selectedEvent.photo)}
                alt={selectedEvent.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Event Content */}
            <div className="p-6 md:p-8">
              {/* Title */}
              <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                {selectedEvent.title}
              </h2>

              {/* Badges */}
              <div className="flex flex-wrap gap-3 mb-6">
                {selectedEvent.featured && (
                  <div className="bg-red-500 text-white px-4 py-2 rounded-full text-sm font-semibold">
                    ⭐ Featured
                  </div>
                )}
                {selectedEvent.category && (
                  <div className={`px-4 py-2 rounded-full text-sm font-medium ${getCategoryColor(selectedEvent.category)}`}>
                    {formatCategory(selectedEvent.category)}
                  </div>
                )}
                {selectedEvent.eventStatus && (
                  <div className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium">
                    {selectedEvent.eventStatus}
                  </div>
                )}
              </div>

              {/* Description */}
              {selectedEvent.description && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">Description</h3>
                  <p className="text-gray-600 text-base leading-relaxed">
                    {selectedEvent.description}
                  </p>
                </div>
              )}

              {/* Event Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <p className="text-sm text-gray-500 font-semibold mb-2">📅 Start Date & Time</p>
                  <p className="text-lg text-gray-800">{formatDateTime(selectedEvent.date)}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500 font-semibold mb-2">🏁 End Date & Time</p>
                  <p className="text-lg text-gray-800">{formatDateTime(selectedEvent.endDate)}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500 font-semibold mb-2">⏱️ Duration</p>
                  <p className="text-lg text-gray-800">{calculateDuration(selectedEvent.date, selectedEvent.endDate)}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500 font-semibold mb-2">📍 Venue</p>
                  <p className="text-lg text-gray-800">{selectedEvent.venue}</p>
                </div>
              </div>

              {/* Close Button */}
              <button
                onClick={handleCloseModal}
                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 rounded-lg font-semibold transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Calendar Date Events Modal */}
            
      {selectedCalendarDate && calendarDateEvents.length > 0 && !selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={(e) => e.target === e.currentTarget && setSelectedCalendarDate(null)}>
          <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-2xl shadow-xl overflow-y-auto">
            
            <div className="p-6 md:p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                  Events on {selectedCalendarDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </h2>
                <button
                  onClick={() => setSelectedCalendarDate(null)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                {calendarDateEvents.map((event) => (
                  <div 
                    key={event.id}
                    onClick={() => { handleEventClick(event); setSelectedCalendarDate(null); }}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition cursor-pointer"
                  >
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">{event.title}</h3>
                    <div className="space-y-1 text-sm text-gray-600">
                      <p>📅 {formatDateTime(event.date)} - {formatDateTime(event.endDate)}</p>
                      <p>⏱️ {calculateDuration(event.date, event.endDate)}</p>
                      {event.venue && <p>📍 {event.venue}</p>}
                      <div className="flex gap-2 mt-2">
                        {event.category && (
                          <div className={`px-2 py-1 rounded text-xs font-medium ${getCategoryColor(event.category)}`}>
                            {formatCategory(event.category)}
                          </div>
                        )}
                        {event.eventStatus && (
                          <div className={`px-2 py-1 rounded text-xs font-semibold text-white ${
                            event.eventStatus === "UPCOMING" ? "bg-blue-500" :
                            event.eventStatus === "ONGOING" ? "bg-green-500" :
                            event.eventStatus === "COMPLETED" ? "bg-gray-500" :
                            "bg-red-500"
                          }`}>
                            {event.eventStatus}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default EventsCarousel;