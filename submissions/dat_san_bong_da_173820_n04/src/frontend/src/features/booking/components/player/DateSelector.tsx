import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "./DateSelector.css";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface DateSelectorProps {
  selectedDate: Date;
  onChange: (date: Date) => void;
  minDate?: Date;
  maxDate?: Date;
}

const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

export function DateSelector({
  selectedDate,
  onChange,
  minDate,
  maxDate,
}: DateSelectorProps) {
  const normalizedMinDate = minDate ? startOfDay(minDate) : undefined;
  const normalizedMaxDate = maxDate ? startOfDay(maxDate) : undefined;

  const handleChange = (value: Date | Date[] | null) => {
    if (!value) return;

    const nextDate = Array.isArray(value) ? value[0] : value;
    if (nextDate instanceof Date) {
      onChange(nextDate);
    }
  };

  return (
    <div className="react-calendar-wrapper w-full">
      <Calendar
        value={selectedDate}
        onChange={handleChange as (value: unknown) => void}
        minDate={normalizedMinDate}
        maxDate={normalizedMaxDate}
        prev2Label={null}
        next2Label={null}
        prevLabel={<ChevronLeft size={18} className="mx-auto text-slate-600 hover:text-slate-900" />}
        nextLabel={<ChevronRight size={18} className="mx-auto text-slate-600 hover:text-slate-900" />}
        tileDisabled={({ date }) => {
          const day = startOfDay(date);
          if (normalizedMinDate && day < normalizedMinDate) return true;
          if (normalizedMaxDate && day > normalizedMaxDate) return true;
          return false;
        }}
      />
    </div>
  );
}