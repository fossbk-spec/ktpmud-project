package vn.toanhung.medical;

import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.apache.poi.ss.usermodel.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.time.*;
import org.springframework.data.domain.*;
import org.springframework.format.annotation.DateTimeFormat;
import java.util.*;
import java.util.function.*;

@RestController @RequestMapping("/api/reports")
class ReportsController {
  private final App app;private final Devices devices;private final Rooms rooms;private final Users users;
  private final IdentityCrypto crypto;private final SupplyItems items;private final SupplyLots lots;private final StockBalances balances;
  private final MaterialRequests requests;private final UsageRecords usage;private final RepairTickets repairs;
  private final ServiceTasks tasks;private final AuditLogs audit;private final StockMovements movements;private final ReceivingChecks checks;private final DeviceEvents deviceEvents;
  ReportsController(App app,Devices devices,Rooms rooms,Users users,IdentityCrypto crypto,SupplyItems items,SupplyLots lots,
    StockBalances balances,MaterialRequests requests,UsageRecords usage,RepairTickets repairs,ServiceTasks tasks,
    AuditLogs audit,StockMovements movements,ReceivingChecks checks,DeviceEvents deviceEvents){
    this.app=app;this.devices=devices;this.rooms=rooms;this.users=users;this.crypto=crypto;this.items=items;this.lots=lots;
    this.balances=balances;this.requests=requests;this.usage=usage;this.repairs=repairs;this.tasks=tasks;this.audit=audit;this.movements=movements;this.checks=checks;this.deviceEvents=deviceEvents;
  }
  @GetMapping("/overview") public Map<String,Object> overview(){
    var allowedDevices=devices.findAll().stream().filter(app.current::canDevice).toList();
    var allowedRooms=rooms.findAll().stream().filter(r->!app.current.is(Role.CLINIC_STAFF)||app.current.canRoom(r.id)).toList();
    var allowedRequests=requests.findAll().stream().filter(r->app.current.is(Role.DIRECTOR,Role.VTTB_HEAD,Role.VTTB_STAFF)||app.current.is(Role.CLINIC_STAFF)&&app.current.canRoom(r.room.id)).toList();
    var allowedRepair=repairs.findAll().stream().filter(t->app.current.is(Role.DIRECTOR,Role.VTTB_HEAD,Role.VTTB_STAFF)
      ||app.current.is(Role.CLINIC_STAFF)&&app.current.canRoom(t.room.id)
      ||app.current.is(Role.TECHNICIAN)&&t.assignedTo!=null&&t.assignedTo.id.equals(app.current.user().id)).toList();
    LocalDate until=LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh")).plusDays(30);
    return App.m("rooms",allowedRooms.size(),"devices",allowedDevices.size(),"brokenDevices",allowedDevices.stream().filter(d->d.status==DeviceStatus.BROKEN||d.status==DeviceStatus.IN_REPAIR).count(),
      "openRepairs",allowedRepair.stream().filter(t->t.status!=RepairStatus.COMPLETED&&t.status!=RepairStatus.REJECTED).count(),
      "urgentRepairs",allowedRepair.stream().filter(t->t.urgent&&t.status!=RepairStatus.COMPLETED&&t.status!=RepairStatus.REJECTED).count(),
      "pendingMaterialRequests",allowedRequests.stream().filter(r->r.status!=RequestStatus.RECEIVED&&r.status!=RequestStatus.REJECTED).count(),
      "dueMaintenance",allowedDevices.stream().filter(d->d.nextMaintenanceDate!=null&&!d.nextMaintenanceDate.isAfter(until)).count(),
      "dueInspections",allowedDevices.stream().filter(d->d.nextInspectionDate!=null&&!d.nextInspectionDate.isAfter(until)).count());
  }
  private void requireReport(String type) {
    if(app.current.is(Role.TECHNICIAN)){
      App.check(app.current.user().canExportAssigned,"Chưa được cấp quyền xuất công việc kỹ thuật");
      if(!type.equals("devices")&&!type.equals("service"))throw new org.springframework.web.server.ResponseStatusException(HttpStatus.FORBIDDEN,"Không có quyền xuất loại báo cáo này");
      return;
    }
    switch(type){
      case "devices","rooms" -> app.current.require(Role.DIRECTOR,Role.ACCOUNTANT,Role.VTTB_HEAD,Role.VTTB_STAFF);
      case "receiving" -> app.current.require(Role.DIRECTOR,Role.ACCOUNTANT,Role.VTTB_HEAD,Role.VTTB_STAFF);
      case "users","stocks","usage","requests","repairs","service","movements","audit","deviceEvents" -> app.current.require(Role.DIRECTOR,Role.VTTB_HEAD,Role.VTTB_STAFF);
      default -> throw new IllegalArgumentException("Không hỗ trợ loại báo cáo: "+type);
    }
  }
  @GetMapping("/export") public ResponseEntity<byte[]> export(@RequestParam String type) throws IOException {
    requireReport(type);
    List<Map<String,Object>> rows=new ArrayList<>();
    switch(type){
      case "devices" -> devices.findAll().stream().filter(app.current::canDevice).forEach(d->rows.add(app.device(d)));
      case "deviceEvents" -> deviceEvents.findAll().forEach(e->rows.add(App.m("device",e.device.code,"action",e.action,"fromRoom",e.fromRoom==null?"Kho":e.fromRoom.name,
        "toRoom",e.toRoom==null?"Kho":e.toRoom.name,"actor",e.actor.fullName,"occurredAt",e.occurredAt,"detail",e.detail)));
      case "rooms" -> rooms.findAll().forEach(r->rows.add(app.room(r)));
      case "users" -> users.findAll().forEach(u->rows.add(app.user(u,crypto)));
      case "receiving" -> checks.findAll().forEach(c->{var m=App.m("id",c.id,"referenceCode",c.referenceCode,"summary",c.summary,"kind",c.kind,"quantity",c.quantity,"allocatedQty",c.allocatedQty,"verifiedAt",c.verifiedAt);
        if(app.current.is(Role.DIRECTOR,Role.ACCOUNTANT))m.put("totalCost",c.totalCost);rows.add(m);});
      case "stocks" -> balances.findAll().forEach(b->rows.add(App.m("lot",b.lot.lotCode,"item",b.lot.item.name,"unit",b.lot.item.unit,"expiryDate",b.lot.expiryDate,"location",b.locationKey,"quantity",b.quantity)));
      case "usage" -> usage.findAll().forEach(u->rows.add(App.m("date",u.workDate,"room",u.room.name,"shift",u.shift.name,"item",u.lot.item.name,"lot",u.lot.lotCode,"used",u.quantity,"actualCount",u.countedRemaining,"expectedRemaining",u.expectedRemaining,"variance",u.variance,"updatedBy",u.updatedBy.fullName)));
      case "requests" -> requests.findAll().forEach(r->rows.add(app.request(r)));
      case "repairs" -> repairs.findAll().forEach(t->rows.add(app.repair(t)));
      case "service" -> tasks.findAll().stream().filter(t->!app.current.is(Role.TECHNICIAN)||t.assignedTo.id.equals(app.current.user().id)).forEach(t->rows.add(App.m("device",t.device.code,"kind",t.kind,"technician",t.assignedTo.fullName,"dueDate",t.dueDate,"performedDate",t.performedDate,"status",t.status,"notes",t.notes,"result",t.result)));
      case "movements" -> movements.findAll().forEach(m->rows.add(App.m("lot",m.lot.lotCode,"item",m.lot.item.name,"from",m.fromKey,"to",m.toKey,"quantity",m.quantity,"type",m.type,"reference",m.reference,"actor",m.actor.fullName,"time",m.occurredAt)));
      case "audit" -> audit.findAll().forEach(a->rows.add(auditView(a)));
    }
    byte[] file;
    try(XSSFWorkbook book=new XSSFWorkbook();ByteArrayOutputStream out=new ByteArrayOutputStream()){
      Sheet sheet=book.createSheet("Du lieu");
      List<String> columns=rows.isEmpty()?List.of("Không có dữ liệu"):new ArrayList<>(rows.get(0).keySet());
      Row header=sheet.createRow(0);
      CellStyle style=book.createCellStyle();Font bold=book.createFont();bold.setBold(true);style.setFont(bold);
      for(int i=0;i<columns.size();i++){Cell c=header.createCell(i);c.setCellValue(columns.get(i));c.setCellStyle(style);sheet.setColumnWidth(i,Math.min(32,Math.max(14,columns.get(i).length()+4))*256);}
      int at=1;
      for(var record:rows){Row row=sheet.createRow(at++);for(int c=0;c<columns.size();c++){
        Object v=record.get(columns.get(c));String str=v==null?"":String.valueOf(v);
        // Defend spreadsheets from user-supplied formula injection.
        if(!str.isEmpty()&&"=+-@\t\r".indexOf(str.charAt(0))>=0)str="'"+str;
        row.createCell(c,CellType.STRING).setCellValue(str.length()>32000?str.substring(0,32000):str);
      }}
      book.write(out);file=out.toByteArray();
    }
    app.audit("EXPORT_REPORT","report",type,"Rows="+rows.size());
    String filename="bao-cao-"+type+"-"+LocalDate.now()+".xlsx";
    return ResponseEntity.ok().contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
      .header(HttpHeaders.CONTENT_DISPOSITION,"attachment; filename=\""+filename+"\"")
      .header("X-Content-Type-Options","nosniff").body(file);
  }
  // Never change stored audit events. Only project approved, non-sensitive details to UI/export.
  private static final Set<String> DISPLAYABLE_AUDIT_ACTIONS=Set.of(
    "UPDATE_USER_GENDER","CREATE_USER","LOCK_USER","SET_TECH_EXPORT","CREATE_ROOM","UPDATE_ROOM",
    "CREATE_SHIFT","ASSIGN_ROOM","END_ASSIGNMENT","CREATE_DEVICE","CREATE_SUPPLY_ITEM",
    "CREATE_LOT","VERIFY_RECEIPT","REQUEST_SUPPLY","PROPOSE_SUPPLY","APPROVE_SUPPLY",
    "ISSUE_SUPPLY","CONFIRM_SUPPLY","RECEIVE_SUPPLY","SET_SHIFT_USAGE","ASSIGN_SERVICE","EXPORT_REPORT");
  private String safeAuditDetail(AuditLog a){
    if(a.detail==null||a.detail.isBlank())return "—";
    if(!DISPLAYABLE_AUDIT_ACTIONS.contains(a.action))return "Chi tiết được ẩn để bảo vệ dữ liệu";
    String detail=a.detail;
    String lower=detail.toLowerCase(Locale.ROOT);
    if(lower.contains("cccd")||lower.contains("căn cước")||lower.contains("mật khẩu")||lower.contains("password")
        ||lower.contains("token")||lower.contains("bearer")||lower.contains("authorization")
        ||lower.contains("secret")||lower.contains("bệnh nhân")||lower.contains("người bệnh")
        ||lower.contains("api_key")||lower.contains("api-key"))return "Chi tiết được ẩn để bảo vệ dữ liệu";
    // Protect historic entries that may already contain a 12-digit identity number.
    return detail.replaceAll("(?<![0-9])[0-9]{12}(?![0-9])","[ĐÃ ẨN]");
  }
  private Map<String,Object> auditView(AuditLog a){return App.m("id",a.id,"time",a.occurredAt,"actor",a.actor==null?"Hệ thống":a.actor.code,
    "action",a.action,"entity",a.entityType,"entityId",a.entityId,"detail",safeAuditDetail(a));}
  private static final ZoneId VIETNAM_ZONE=ZoneId.of("Asia/Ho_Chi_Minh");
  private static final int AUDIT_PAGE_SIZE=50;
  @GetMapping("/audit") public Map<String,Object> audit(
      @RequestParam(required=false) @DateTimeFormat(iso=DateTimeFormat.ISO.DATE) LocalDate date,
      @RequestParam(defaultValue="0") int page){
    app.current.require(Role.DIRECTOR,Role.VTTB_HEAD,Role.VTTB_STAFF);
    if(page<0||page>100000)throw new org.springframework.web.server.ResponseStatusException(
      HttpStatus.BAD_REQUEST,"Số trang không hợp lệ");
    LocalDate selected=date==null?LocalDate.now(VIETNAM_ZONE):date;
    Instant from=selected.atStartOfDay(VIETNAM_ZONE).toInstant();
    Instant to=selected.plusDays(1).atStartOfDay(VIETNAM_ZONE).toInstant();
    PageRequest pageable=PageRequest.of(page,AUDIT_PAGE_SIZE,Sort.by(
      Sort.Order.desc("occurredAt"),Sort.Order.desc("id")));
    Page<AuditLog> result=audit.findByOccurredAtGreaterThanEqualAndOccurredAtLessThan(from,to,pageable);
    return App.m("date",selected,"items",result.getContent().stream().map(this::auditView).toList(),
      "page",result.getNumber(),"size",AUDIT_PAGE_SIZE,"totalElements",result.getTotalElements(),
      "totalPages",result.getTotalPages());
  }
}
