package vn.toanhung.medical;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.time.*;
import java.util.*;

/**
 * Historical room-level stock view for clinic staff.
 * All numbers are reconstructed from the append-only stock movement ledger.
 * Never queries warehouse balances or returns balances for other rooms.
 */
@RestController @RequestMapping("/api/supplies")
class ClinicInventoryController {
  private static final ZoneId ZONE=ZoneId.of("Asia/Ho_Chi_Minh");
  private final StockMovements movements;
  private final UsageCorrections corrections;
  private final Rooms rooms;
  private final App app;

  ClinicInventoryController(StockMovements movements,UsageCorrections corrections,Rooms rooms,App app){
    this.movements=movements;this.corrections=corrections;this.rooms=rooms;this.app=app;
  }
  record Key(Long roomId,Long lotId) {}
  static class DailyTotal {
    Room room;SupplyLot lot;
    long opening,received,used,transferredOut;
    LocalDate lastReceipt;
    DailyTotal(Room room,SupplyLot lot){this.room=room;this.lot=lot;}
    void apply(long signed,LocalDate onDate,LocalDate requested,String category){
      if(onDate.isBefore(requested)){opening+=signed;return;}
      if(onDate.isAfter(requested))return;
      if("USED".equals(category))used-=signed;
      else if(signed>0)received+=signed;
      else transferredOut-=signed;
    }
    long closing(){return opening+received-used-transferredOut;}
  }
  static LocalDate effectiveDate(StockMovement movement,Map<Long,LocalDate> correctionDates){
    if(("CONSUME".equals(movement.type)||"CORRECT_CURRENT_SHIFT".equals(movement.type))
        &&movement.reference!=null&&movement.reference.startsWith("SHIFT:")&&movement.reference.length()>=16){
      try{return LocalDate.parse(movement.reference.substring(6,16));}
      catch(RuntimeException ignored){}
    }
    if("APPROVED_USAGE_CORRECTION".equals(movement.type)&&movement.reference!=null&&movement.reference.startsWith("CORRECTION:")){
      try{
        LocalDate historical=correctionDates.get(Long.parseLong(movement.reference.substring(11)));
        if(historical!=null)return historical;
      }catch(RuntimeException ignored){}
    }
    return movement.occurredAt.atZone(ZONE).toLocalDate();
  }

  @GetMapping("/room-daily") @Transactional(readOnly=true)
  public List<Map<String,Object>> daily(
      @RequestParam @DateTimeFormat(iso=DateTimeFormat.ISO.DATE) LocalDate date,
      @RequestParam(required=false) Long roomId) {
    app.current.require(Role.CLINIC_STAFF);
    LocalDate today=LocalDate.now(ZONE);
    App.check(!date.isAfter(today),"Không thể xem báo cáo vật tư của ngày tương lai");
    Set<Long> allowed=new HashSet<>(app.current.allowedRooms());
    if(roomId!=null){app.current.requireRoom(roomId);allowed.retainAll(Set.of(roomId));}
    if(allowed.isEmpty())return List.of();

    Map<Long,Room> visibleRooms=new HashMap<>();
    for(Room room:rooms.findAll())if(allowed.contains(room.id))visibleRooms.put(room.id,room);
    Map<Long,LocalDate> correctionDates=new HashMap<>();
    corrections.findAll().forEach(c->correctionDates.put(c.id,c.usage.workDate));
    Map<Key,DailyTotal> totals=new HashMap<>();
    for(StockMovement movement:movements.findAll()) {
      LocalDate movementDate=effectiveDate(movement,correctionDates);
      for(Room room:visibleRooms.values()){
        String key=StockLedger.key(room.id);
        boolean incoming=key.equals(movement.toKey),outgoing=key.equals(movement.fromKey);
        if(!incoming&&!outgoing)continue;
        Key k=new Key(room.id,movement.lot.id);
        DailyTotal total=totals.computeIfAbsent(k,id->new DailyTotal(room,movement.lot));
        if(incoming) {
          total.apply(movement.quantity,movementDate,date,"USED".equals(movement.fromKey)?"USED":"RECEIVE");
          if(!"USED".equals(movement.fromKey)&&!movement.occurredAt.atZone(ZONE).toLocalDate().isAfter(date)){
            LocalDate receivedAt=movement.occurredAt.atZone(ZONE).toLocalDate();
            if(total.lastReceipt==null||receivedAt.isAfter(total.lastReceipt))total.lastReceipt=receivedAt;
          }
        }
        if(outgoing)total.apply(-movement.quantity,movementDate,date,"USED".equals(movement.toKey)?"USED":"TRANSFER");
      }
    }
    return totals.values().stream()
      .filter(t->t.opening!=0||t.received!=0||t.used!=0||t.transferredOut!=0)
      .sorted(Comparator.comparing((DailyTotal t)->t.room.name).thenComparing(t->t.lot.item.name).thenComparing(t->t.lot.lotCode))
      .map(t->App.m("roomId",t.room.id,"roomName",t.room.name,
        "itemCode",t.lot.item.code,"itemName",t.lot.item.name,"unit",t.lot.item.unit,
        "lotCode",t.lot.lotCode,"lotReceivedDate",t.lot.receivedDate,"roomReceivedDate",t.lastReceipt,
        "openingQty",t.opening,"receivedQty",t.received,"usedQty",t.used,
        "transferredOutQty",t.transferredOut,"closingQty",t.closing(),"workDate",date))
      .toList();
  }
}
