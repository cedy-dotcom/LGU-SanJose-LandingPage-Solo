import { Calendar } from "@/components/ui/calendar"
import { useState } from "react";

const CalendarDemo = ({ onDateSelect }) => {
 const [date, setDate] = useState(new Date())
  
  const handleDateSelect = (selectedDate) => {
    setDate(selectedDate);
    if (onDateSelect) {
      onDateSelect(selectedDate);
    }
  }

  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={handleDateSelect}
      className="rounded-lg border w-95"
      captionLayout="dropdown"
    />
  )
}

export default CalendarDemo;
