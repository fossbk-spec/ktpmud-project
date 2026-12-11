package vn.toanhung.medical;

import org.junit.jupiter.api.Test;
import java.time.*;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

class RoomDailyStockTest {
  @Test void transfersAndConsumptionCarryForward(){
    LocalDate d=LocalDate.of(2026,11,23);
    var row=new ClinicInventoryController.DailyTotal(null,null);
    row.apply(80,d.minusDays(1),d,"RECEIVE");
    row.apply(50,d,d,"RECEIVE");
    row.apply(-40,d,d,"USED");
    assertEquals(80,row.opening);
    assertEquals(50,row.received);
    assertEquals(40,row.used);
    assertEquals(90,row.closing());
    var next=new ClinicInventoryController.DailyTotal(null,null);
    next.apply(80,d.minusDays(1),d.plusDays(1),"RECEIVE");
    next.apply(50,d,d.plusDays(1),"RECEIVE");
    next.apply(-40,d,d.plusDays(1),"USED");
    assertEquals(90,next.opening);
  }
  @Test void reversingUsageDoesNotCountAsNewDelivery(){
    LocalDate day=LocalDate.of(2026,11,23);
    var total=new ClinicInventoryController.DailyTotal(null,null);
    total.apply(80,day.minusDays(1),day,"RECEIVE");
    total.apply(-40,day,day,"USED");
    total.apply(10,day,day,"USED");
    assertEquals(30,total.used);
    assertEquals(50,total.closing());
  }
  @Test void shiftAndCorrectionTransactionsUseWorkDate(){
    StockMovement m=new StockMovement();m.occurredAt=Instant.parse("2026-11-24T06:00:00Z");
    m.type="CONSUME";m.reference="SHIFT:2026-11-23:5";
    assertEquals(LocalDate.of(2026,11,23),ClinicInventoryController.effectiveDate(m,Map.of()));
    m.type="APPROVED_USAGE_CORRECTION";m.reference="CORRECTION:12";
    assertEquals(LocalDate.of(2026,11,22),ClinicInventoryController.effectiveDate(m,Map.of(12L,LocalDate.of(2026,11,22))));
  }
}
