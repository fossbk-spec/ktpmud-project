package vn.toanhung.medical;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.stereotype.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.time.*;
import java.util.*;

record SupplyItemBody(@NotBlank String code,@NotBlank String name,@NotBlank String unit) {}
record LotBody(@NotNull Long itemId,@NotBlank String lotCode,@NotNull LocalDate receivedDate,LocalDate expiryDate) {}
record StockReceiveBody(@NotNull Long lotId,Long roomId,@Min(1) long quantity,Long receivingCheckId,boolean openingInventory) {}
record AllocationBody(@NotNull Long lotId,@Min(1) long quantity) {}
record SupplyRequestBody(@NotNull Long roomId,@NotNull Long itemId,@Min(1) long quantity,String note) {}
record ProposalBody(@NotEmpty List<@Valid AllocationBody> allocations) {}
record QuantityBody(@Min(1) long quantity) {}

@Service
class StockLedger {
  private final StockBalances balances;private final StockMovements movements;private final App app;
  StockLedger(StockBalances balances,StockMovements movements,App app){this.balances=balances;this.movements=movements;this.app=app;}
  static String key(Long room){return room==null?"WAREHOUSE":"ROOM:"+room;}
  long amount(SupplyLot lot,String key){return balances.findByLotIdAndLocationKey(lot.id,key).map(b->b.quantity).orElse(0L);}
  @Transactional void transfer(SupplyLot lot,String from,String to,long qty,String type,String reference){
    App.check(qty>0,"Số lượng phải dương");App.check(!from.equals(to),"Nguồn và đích phải khác nhau");
    if(!from.equals("EXTERNAL")&&!from.equals("USED")){
      StockBalance b=App.found(balances.locked(lot.id,from));
      App.check(b.quantity>=qty,"Không đủ tồn của lô "+lot.lotCode+" tại "+from);
      b.quantity-=qty;balances.save(b);
    }
    if(!to.equals("EXTERNAL")&&!to.equals("USED")){
      StockBalance b=balances.locked(lot.id,to).orElseGet(()->{
        StockBalance fresh=new StockBalance();fresh.lot=lot;fresh.locationKey=to;fresh.quantity=0;
        return balances.saveAndFlush(fresh);
      });
      b.quantity+=qty;balances.save(b);
    }
    StockMovement m=new StockMovement();m.lot=lot;m.fromKey=from;m.toKey=to;m.quantity=qty;m.type=type;m.actor=app.current.user();m.reference=reference;
    movements.save(m);
  }
}

@RestController @RequestMapping("/api")
class StockController {
  private final SupplyItems items;private final SupplyLots lots;private final Rooms rooms;private final ReceivingChecks checks;
  private final StockLedger ledger;private final StockBalances balances;private final StockMovements movements;
  private final MaterialRequests requests;private final RequestAllocations allocations;private final UsageRecords usage;private final App app;
  StockController(SupplyItems items,SupplyLots lots,Rooms rooms,ReceivingChecks checks,StockLedger ledger,
    StockBalances balances,StockMovements movements,MaterialRequests requests,RequestAllocations allocations,UsageRecords usage,App app){
    this.items=items;this.lots=lots;this.rooms=rooms;this.checks=checks;this.ledger=ledger;this.balances=balances;this.movements=movements;
    this.requests=requests;this.allocations=allocations;this.usage=usage;this.app=app;
  }
  @GetMapping("/supplies/items") public List<Map<String,Object>> items(){
    app.current.require(Role.DIRECTOR,Role.VTTB_HEAD,Role.VTTB_STAFF,Role.CLINIC_STAFF);
    return items.findAll().stream().map(app::item).toList();
  }
  @PostMapping("/supplies/items") @Transactional public Map<String,Object> createItem(@Valid @RequestBody SupplyItemBody b){
    app.current.require(Role.VTTB_HEAD,Role.VTTB_STAFF);App.check(!items.existsByCode(b.code().trim()),"Trùng mã vật tư");
    SupplyItem it=new SupplyItem();it.code=b.code().trim();it.name=b.name().trim();it.unit=b.unit().trim();items.save(it);
    app.audit("CREATE_SUPPLY_ITEM","supply_item",it.id,it.code);return app.item(it);
  }
  @GetMapping("/supplies/lots") @Transactional(readOnly=true)
  public List<Map<String,Object>> lots(@RequestParam(required=false) Long itemId){
    app.current.require(Role.DIRECTOR,Role.VTTB_HEAD,Role.VTTB_STAFF,Role.CLINIC_STAFF);
    Set<Long> visibleLots=null;
    if(app.current.is(Role.CLINIC_STAFF)){
      // Staff may see only lots ever received/used in a room they currently serve.
      // Requesting more supplies uses the general item catalog, not another room's lots.
      Set<Long> roomIds=app.current.allowedRooms();
      Set<String> keys=new HashSet<>();
      for(Long roomId:roomIds)keys.add(StockLedger.key(roomId));
      visibleLots=new HashSet<>();
      for(StockMovement movement:movements.findAll())
        if(keys.contains(movement.fromKey)||keys.contains(movement.toKey))visibleLots.add(movement.lot.id);
    }
    final Set<Long> filter=visibleLots;
    return lots.findAll().stream()
      .filter(l->itemId==null||l.item.id.equals(itemId))
      .filter(l->filter==null||filter.contains(l.id))
      .map(app::lot).toList();
  }
  @PostMapping("/supplies/lots") @Transactional public Map<String,Object> createLot(@Valid @RequestBody LotBody b){
    app.current.require(Role.VTTB_HEAD,Role.VTTB_STAFF);
    SupplyItem it=App.found(items.findById(b.itemId()));App.check(it.active,"Vật tư đã ngừng hoạt động");
    App.check(lots.findByItemIdAndLotCode(it.id,b.lotCode().trim()).isEmpty(),"Mã lô đã tồn tại trong mặt hàng");
    App.check(b.expiryDate()==null||!b.expiryDate().isBefore(b.receivedDate()),"Hạn dùng trước ngày nhập");
    SupplyLot l=new SupplyLot();l.item=it;l.lotCode=b.lotCode().trim();l.receivedDate=b.receivedDate();l.expiryDate=b.expiryDate();lots.save(l);
    app.audit("CREATE_LOT","supply_lot",l.id,it.code+"/"+l.lotCode);return app.lot(l);
  }
  @GetMapping("/supplies/stocks") public List<Map<String,Object>> stocks(){
    app.current.require(Role.DIRECTOR,Role.VTTB_HEAD,Role.VTTB_STAFF);
    return balances.findAll().stream().map(b->App.m("id",b.id,"lotId",b.lot.id,"lotCode",b.lot.lotCode,"itemId",b.lot.item.id,"itemName",b.lot.item.name,
      "unit",b.lot.item.unit,"expiryDate",b.lot.expiryDate,"locationKey",b.locationKey,"quantity",b.quantity)).toList();
  }
  @GetMapping("/supplies/today-consumption") public List<Map<String,Object>> todayConsumption(){
    app.current.require(Role.CLINIC_STAFF);
    LocalDate today=LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
    Set<Long> visibleRooms=app.current.allowedRooms();
    // No balances, warehouse amounts or other-room amounts exposed in response.
    Map<String,Map<String,Object>> grouped=new LinkedHashMap<>();
    usage.findAll().stream().filter(u->today.equals(u.workDate)&&visibleRooms.contains(u.room.id)).forEach(u->{
      String key=u.room.id+":"+u.lot.item.id;
      Map<String,Object> row=grouped.computeIfAbsent(key,k->App.m(
        "roomName",u.room.name,"itemName",u.lot.item.name,"unit",u.lot.item.unit,"usedQty",0L));
      row.put("usedQty",((Long)row.get("usedQty"))+u.quantity);
    });
    return new ArrayList<>(grouped.values());
  }
  @PostMapping("/supplies/stocks/receive") @Transactional public Map<String,Object> receive(@Valid @RequestBody StockReceiveBody b){
    app.current.require(Role.VTTB_HEAD,Role.VTTB_STAFF);
    SupplyLot lot=App.found(lots.findById(b.lotId()));
    if(b.roomId()!=null)App.check(App.found(rooms.findById(b.roomId())).active,"Phòng đã khóa");
    App.check(b.openingInventory()||b.receivingCheckId()!=null,"Nhập hàng mới cần chứng từ Kế toán đã đối chiếu");
    App.check(!(b.openingInventory()&&b.receivingCheckId()!=null),"Chọn nhập tồn đầu hoặc nhập theo chứng từ, không chọn đồng thời");
    String ref="OPENING";
    if(b.receivingCheckId()!=null){
      ReceivingCheck c=App.found(checks.findById(b.receivingCheckId()));App.check(c.kind==ReceivingKind.SUPPLY,"Chứng từ không thuộc vật tư");
      ref="RECEIPT:"+c.id;
      App.check(c.allocatedQty+b.quantity()<=c.quantity,"Số lượng nhập vượt số lượng Kế toán xác nhận");
      c.allocatedQty+=b.quantity();lot.receivingCheck=c;
    }
    ledger.transfer(lot,"EXTERNAL",StockLedger.key(b.roomId()),b.quantity(),b.openingInventory()?"OPENING":"RECEIVE",ref);
    app.audit("RECEIVE_SUPPLY","supply_lot",lot.id,b.quantity()+" đơn vị → "+StockLedger.key(b.roomId()));
    return App.m("lotId",lot.id,"quantity",ledger.amount(lot,StockLedger.key(b.roomId())));
  }
  @GetMapping("/supplies/movements") public List<Map<String,Object>> movements(){
    app.current.require(Role.DIRECTOR,Role.VTTB_HEAD,Role.VTTB_STAFF);
    return movements.findAll().stream().filter(m->!app.current.is(Role.TECHNICIAN))
      .filter(m->!app.current.is(Role.CLINIC_STAFF)||app.current.allowedRooms().stream().anyMatch(r->{String k=StockLedger.key(r);return k.equals(m.fromKey)||k.equals(m.toKey);} ))
      .map(m->App.m("id",m.id,"lotId",m.lot.id,"lotCode",m.lot.lotCode,"itemName",m.lot.item.name,"type",m.type,"from",m.fromKey,"to",m.toKey,
        "quantity",m.quantity,"actor",m.actor.fullName,"occurredAt",m.occurredAt,"reference",m.reference)).toList();
  }
  @GetMapping("/material-requests") public List<Map<String,Object>> requests(){
    app.current.require(Role.DIRECTOR,Role.VTTB_HEAD,Role.VTTB_STAFF,Role.CLINIC_STAFF);
    return requests.findAll().stream().filter(r->app.current.is(Role.DIRECTOR,Role.VTTB_HEAD,Role.VTTB_STAFF)||app.current.is(Role.CLINIC_STAFF)&&app.current.canRoom(r.room.id))
      .map(r->{var row=app.request(r);row.put("allocations",allocations.findByMaterialRequestId(r.id).stream().map(this::allocation).toList());return row;}).toList();
  }
  private Map<String,Object> allocation(RequestAllocation a){return App.m("id",a.id,"lotId",a.lot.id,"lotCode",a.lot.lotCode,"expiryDate",a.lot.expiryDate,
    "proposedQty",a.proposedQty,"issuedQty",a.issuedQty,"receivedQty",a.receivedQty);}
  @PostMapping("/material-requests") @Transactional public Map<String,Object> request(@Valid @RequestBody SupplyRequestBody b){
    app.current.require(Role.CLINIC_STAFF);app.current.requireRoom(b.roomId());
    Room room=App.found(rooms.findById(b.roomId()));SupplyItem item=App.found(items.findById(b.itemId()));
    MaterialRequest r=new MaterialRequest();r.room=room;r.item=item;r.requestedBy=app.current.user();r.requestedQty=b.quantity();r.note=b.note();requests.save(r);
    app.audit("REQUEST_SUPPLY","material_request",r.id,item.code+" x"+b.quantity());return app.request(r);
  }
  @PostMapping("/material-requests/{id}/propose") @Transactional public Map<String,Object> propose(@PathVariable Long id,@Valid @RequestBody ProposalBody b){
    app.current.require(Role.VTTB_STAFF,Role.VTTB_HEAD);
    MaterialRequest r=App.found(requests.findById(id));App.check(r.status==RequestStatus.NEW,"Chỉ đề xuất khi yêu cầu mới");
    long total=0;Set<Long> unique=new HashSet<>();
    for(AllocationBody a:b.allocations()){
      App.check(unique.add(a.lotId()),"Một lô không được xuất hiện hai lần");
      SupplyLot lot=App.found(lots.findById(a.lotId()));App.check(lot.item.id.equals(r.item.id),"Lô không thuộc mặt hàng yêu cầu");
      App.check(lot.expiryDate==null||!lot.expiryDate.isBefore(LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"))),"Không đề xuất lô hết hạn");
      App.check(ledger.amount(lot,"WAREHOUSE")>=a.quantity(),"Tồn kho không đủ tại lô "+lot.lotCode);
      RequestAllocation alloc=new RequestAllocation();alloc.materialRequest=r;alloc.lot=lot;alloc.proposedQty=a.quantity();allocations.save(alloc);
      total+=a.quantity();
    }
    App.check(total>0&&total<=r.requestedQty,"Tổng đề xuất phải lớn hơn 0, không vượt số lượng yêu cầu");
    r.proposedQty=total;r.status=RequestStatus.PROPOSED;
    app.audit("PROPOSE_SUPPLY","material_request",id,"Số lượng="+total);return app.request(r);
  }
  @PostMapping("/material-requests/{id}/approve") @Transactional public Map<String,Object> approve(@PathVariable Long id,@Valid @RequestBody QuantityBody b){
    app.current.require(Role.VTTB_HEAD);MaterialRequest r=App.found(requests.findById(id));
    App.check(r.status==RequestStatus.PROPOSED,"Chưa có đề xuất hoặc đã duyệt");
    App.check(b.quantity()<=r.proposedQty,"Không thể duyệt vượt số lượng đề xuất");
    r.approvedQty=b.quantity();r.status=RequestStatus.APPROVED;r.approvedBy=app.current.user();r.approvedAt=Instant.now();
    app.audit("APPROVE_SUPPLY","material_request",id,"Duyệt="+b.quantity());return app.request(r);
  }
  @PostMapping("/material-requests/{id}/reject") @Transactional public Map<String,Object> reject(@PathVariable Long id,@RequestBody Map<String,String> b){
    app.current.require(Role.VTTB_HEAD);MaterialRequest r=App.found(requests.findById(id));
    App.check(r.status==RequestStatus.NEW||r.status==RequestStatus.PROPOSED,"Không thể từ chối yêu cầu đã xuất");
    r.status=RequestStatus.REJECTED;app.audit("REJECT_SUPPLY","material_request",id,b.getOrDefault("reason",""));return app.request(r);
  }
  @PostMapping("/material-requests/{id}/issue") @Transactional public Map<String,Object> issue(@PathVariable Long id,@Valid @RequestBody ProposalBody b){
    app.current.require(Role.VTTB_HEAD,Role.VTTB_STAFF);
    MaterialRequest r=App.found(requests.findById(id));App.check(r.status==RequestStatus.APPROVED,"Chưa được duyệt cấp");
    Map<Long,RequestAllocation> available=new HashMap<>();
    for(RequestAllocation a:allocations.findByMaterialRequestId(id))available.put(a.lot.id,a);
    long total=0;Set<Long> used=new HashSet<>();
    for(AllocationBody line:b.allocations()){
      RequestAllocation a=available.get(line.lotId());App.check(a!=null&&used.add(line.lotId()),"Lô xuất không hợp lệ hoặc trùng");
      App.check(line.quantity()<=a.proposedQty,"Số xuất lô lớn hơn đề xuất");
      App.check(a.lot.expiryDate==null||!a.lot.expiryDate.isBefore(LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"))),"Không xuất lô đã hết hạn");
      total+=line.quantity();
    }
    App.check(total>0&&total<=r.approvedQty,"Tổng thực xuất vượt số đã duyệt");
    for(AllocationBody line:b.allocations()){
      RequestAllocation a=available.get(line.lotId());
      ledger.transfer(a.lot,"WAREHOUSE","TRANSIT:"+id,line.quantity(),"ISSUE","REQUEST:"+id);
      a.issuedQty=line.quantity();
    }
    r.issuedQty=total;r.status=RequestStatus.ISSUED;
    app.audit("ISSUE_SUPPLY","material_request",id,"Thực xuất="+total);return app.request(r);
  }
  @PostMapping("/material-requests/{id}/receive") @Transactional public Map<String,Object> accept(@PathVariable Long id,@Valid @RequestBody ProposalBody b){
    app.current.require(Role.CLINIC_STAFF);
    MaterialRequest r=App.found(requests.findById(id));app.current.requireRoom(r.room.id);
    App.check(r.status==RequestStatus.ISSUED||r.status==RequestStatus.PARTIAL_RECEIVED,"Phiếu chưa xuất hoặc đã nhận đủ");
    Map<Long,RequestAllocation> available=new HashMap<>();
    for(RequestAllocation a:allocations.findByMaterialRequestId(id))available.put(a.lot.id,a);
    Set<Long> used=new HashSet<>();long total=0;
    for(AllocationBody line:b.allocations()){
      RequestAllocation a=available.get(line.lotId());App.check(a!=null&&used.add(line.lotId()),"Lô thực nhận không hợp lệ hoặc trùng");
      App.check(a.receivedQty+line.quantity()<=a.issuedQty,"Thực nhận vượt lượng đã xuất ở lô");total+=line.quantity();
    }
    for(AllocationBody line:b.allocations()){
      RequestAllocation a=available.get(line.lotId());
      ledger.transfer(a.lot,"TRANSIT:"+id,StockLedger.key(r.room.id),line.quantity(),"CONFIRM_RECEIPT","REQUEST:"+id);
      a.receivedQty+=line.quantity();
    }
    r.receivedQty+=total;r.status=r.receivedQty==r.issuedQty?RequestStatus.RECEIVED:RequestStatus.PARTIAL_RECEIVED;
    app.audit("CONFIRM_SUPPLY","material_request",id,"Thực nhận thêm="+total+" / tổng="+r.receivedQty);
    return app.request(r);
  }
}
