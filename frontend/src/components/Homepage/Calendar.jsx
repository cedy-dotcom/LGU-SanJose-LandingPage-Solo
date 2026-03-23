import { Calendar } from "@/components/ui/calendar"
import { useState } from "react";

const CalendarDemo = () => {
 const [date, setDate] = useState(new Date())
  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={setDate}
      className="rounded-lg border w-95"
      captionLayout="dropdown"
    />
  )
}

export default CalendarDemo;
