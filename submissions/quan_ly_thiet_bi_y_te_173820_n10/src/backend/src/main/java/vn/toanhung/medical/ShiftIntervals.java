package vn.toanhung.medical;

import java.time.*;

/** Half-open time intervals. An overnight shift belongs to its start date. */
final class ShiftIntervals {
  private ShiftIntervals() {}
  static int begin(Shift shift){return shift.startsAt.toSecondOfDay();}
  static int finish(Shift shift){
    int end=shift.endsAt.toSecondOfDay();
    return end<=begin(shift)?end+86400:end;
  }
  /** Return true if two recurring shift assignments ever overlap in real time. */
  static boolean overlap(Shift a, LocalDate aFrom, LocalDate aTo,
                         Shift b, LocalDate bFrom, LocalDate bTo) {
    LocalDate endA=aTo==null?LocalDate.MAX:aTo;
    for(int dayOffset=-1;dayOffset<=1;dayOffset++) {
      // Compare a shift starting on day D with b starting on day D+dayOffset.
      int bStart=begin(b)+dayOffset*86400;
      int bEnd=finish(b)+dayOffset*86400;
      if(begin(a)>=bEnd || bStart>=finish(a))continue;
      LocalDate bFromShifted=bFrom.minusDays(dayOffset);
      LocalDate bToShifted=bTo==null?LocalDate.MAX:bTo.minusDays(dayOffset);
      if(!endA.isBefore(bFromShifted) && !bToShifted.isBefore(aFrom))return true;
    }
    return false;
  }
  static Instant start(LocalDate day,Shift shift) {
    return ZonedDateTime.of(day,shift.startsAt,ZoneId.of("Asia/Ho_Chi_Minh")).toInstant();
  }
  static Instant finish(LocalDate day,Shift shift) {
    LocalDate end=shift.endsAt.isAfter(shift.startsAt)?day:day.plusDays(1);
    return ZonedDateTime.of(end,shift.endsAt,ZoneId.of("Asia/Ho_Chi_Minh")).toInstant();
  }
}
