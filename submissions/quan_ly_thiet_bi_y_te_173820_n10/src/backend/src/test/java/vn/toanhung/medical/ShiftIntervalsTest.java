package vn.toanhung.medical;

import java.time.*;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ShiftIntervalsTest {
  Shift shift(String start,String end){Shift s=new Shift();s.startsAt=LocalTime.parse(start);s.endsAt=LocalTime.parse(end);return s;}
  final LocalDate day=LocalDate.of(2026,11,23);
  @Test void adjacentShiftsInSameDayAreAllowed(){
    assertFalse(ShiftIntervals.overlap(shift("07:00","11:00"),day,day,shift("11:00","16:00"),day,day));
  }
  @Test void overlappingShiftsAreRejected(){
    assertTrue(ShiftIntervals.overlap(shift("07:00","12:00"),day,day,shift("11:59","17:00"),day,day));
  }
  @Test void differentDatesAreAllowedWhenNoRealOverlap(){
    assertFalse(ShiftIntervals.overlap(shift("07:00","12:00"),day,day,shift("07:00","12:00"),day.plusDays(1),day.plusDays(1)));
  }
  @Test void overnightAndFollowingMorningOverlap(){
    assertTrue(ShiftIntervals.overlap(shift("22:00","06:00"),day,day,shift("05:00","09:00"),day.plusDays(1),day.plusDays(1)));
    assertFalse(ShiftIntervals.overlap(shift("22:00","06:00"),day,day,shift("06:00","11:00"),day.plusDays(1),day.plusDays(1)));
  }
  @Test void recurringOvernightAndMorningOverlap(){
    assertTrue(ShiftIntervals.overlap(shift("22:00","06:00"),day,null,shift("05:00","10:00"),day,null));
  }
  @Test void endOfSelectedDayIncludesFullOvernightShift(){
    assertEquals(LocalDate.of(2026,11,24),ShiftIntervals.finish(day,shift("22:00","06:00")).atZone(ZoneId.of("Asia/Ho_Chi_Minh")).toLocalDate());
  }
}
