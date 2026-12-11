package vn.toanhung.medical;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.*;
import java.util.*;

record UsageBody(@NotNull Long roomId,@NotNull Long shiftId,@NotNull LocalDate workDate,@NotNull Long lotId,
  @Min(0) long quantity,@Min(0) Long countedRemaining) {}
record CorrectionBody(@NotNull Long usageId,@Min(0) long proposedQty,@NotBlank String reason) {}
record RepairBody(@NotNull Long deviceId,@NotBlank String description,boolean urgent) {}
record AssessBody(@NotBlank String proposal,Long replacementDeviceId) {}
record AssignTechBody(@NotNull Long technicianId) {}
record WorkBody(@NotBlank String notes,String result,boolean finished) {}
record ServiceBody(@NotNull Long deviceId,@NotNull ServiceKind kind,@NotNull Long technicianId,@NotNull LocalDate dueDate) {}
record ServiceFinishBody(@NotNull LocalDate performedDate,@NotBlank String notes,@NotBlank String result) {}

@RestController @RequestMapping("/api")
class OperationsController {
  private static final ZoneId ZONE=ZoneId.of("Asia/Ho_Chi_Minh");
  private final UsageRecords usage;private final UsageCorrections corrections;private final Rooms rooms;private final Shifts shifts;
  private final SupplyLots lots;private final StockLedger ledger;private final Assignments assignments;private final Grants grants;
  private final Devices devices;private final RepairTickets tickets;private final ServiceTasks tasks;private final Users users;
  private final DeviceEvents events;private final App app;
  OperationsController(UsageRecords usage,UsageCorrections corrections,Rooms rooms,Shifts shifts,SupplyLots lots,
    StockLedger ledger,Assignments assignments,Grants grants,Devices devices,RepairTickets tickets,ServiceTasks tasks,Users users,DeviceEvents events,App app){
    this.usage=usage;this.corrections=corrections;this.rooms=rooms;this.shifts=shifts;this.lots=lots;
    this.ledger=ledger;this.assignments=assignments;this.grants=grants;this.devices=devices;this.tickets=tickets;this.tasks=tasks;this.users=users;this.events=events;this.app=app;
  }
  private boolean shiftIsOpen(Shift shift,LocalDate date) {
    ZonedDateTime begin=ZonedDateTime.of(date,shift.startsAt,ZONE);
    LocalDate endDate=shift.endsAt.isAfter(shift.startsAt)?date:date.plusDays(1);
    ZonedDateTime end=ZonedDateTime.of(endDate,shift.endsAt,ZONE);
    ZonedDateTime now=ZonedDateTime.now(ZONE);
    return !now.isBefore(begin)&&now.isBefore(end);
  }
  private boolean staffOnShift(UserAccount user,Long roomId,Shift shift,LocalDate date){
    boolean normal=assignments.current(user.id,date).stream().anyMatch(a->a.room.id.equals(roomId)&&a.shift.id.equals(shift.id));
    Instant now=Instant.now();
    boolean temporary=grants.active(user.id,now).stream().anyMatch(g->g.room.id.equals(roomId)&&g.shift.id.equals(shift.id));
    return normal||temporary;
  }
  private Map<String,Object> usageView(UsageRecord u){
    return App.m("id",u.id,"roomId",u.room.id,"roomName",u.room.name,"shiftId",u.shift.id,"shiftName",u.shift.name,
      "workDate",u.workDate,"lotId",u.lot.id,"lotCode",u.lot.lotCode,"itemName",u.lot.item.name,"unit",u.lot.item.unit,
      "quantity",u.quantity,"countedRemaining",u.countedRemaining,"expectedRemaining",u.expectedRemaining,"variance",u.variance,"updatedBy",u.updatedBy.fullName,"updatedAt",u.updatedAt,
      "editable",app.current.is(Role.CLINIC_STAFF)&&staffOnShift(app.current.user(),u.room.id,u.shift,u.workDate)&&shiftIsOpen(u.shift,u.workDate));
  }
  @GetMapping("/usage") public List<Map<String,Object>> usage(@RequestParam(required=false) Long roomId){
    app.current.require(Role.DIRECTOR,Role.VTTB_HEAD,Role.VTTB_STAFF,Role.CLINIC_STAFF);
    return usage.findAll().stream().filter(u->roomId==null||u.room.id.equals(roomId))
      .filter(u->!app.current.is(Role.CLINIC_STAFF)||app.current.canRoom(u.room.id)||u.updatedBy.id.equals(app.current.user().id))
      .sorted(Comparator.comparing((UsageRecord u)->u.workDate).reversed())
      .map(this::usageView).toList();
  }
  @PostMapping("/usage") @Transactional public Map<String,Object> setUsage(@Valid @RequestBody UsageBody b){
    app.current.require(Role.CLINIC_STAFF);
    Shift s=App.found(shifts.findById(b.shiftId()));
    App.check(shiftIsOpen(s,b.workDate()),"Ca đã kết thúc hoặc chưa bắt đầu; dữ liệu đã khóa");
    App.check(staffOnShift(app.current.user(),b.roomId(),s,b.workDate()),"Không được phân công đúng phòng và ca này");
    Room room=App.found(rooms.findById(b.roomId()));SupplyLot lot=App.found(lots.findById(b.lotId()));
    UsageRecord u=usage.findByRoomIdAndShiftIdAndWorkDateAndLotId(room.id,s.id,b.workDate(),lot.id).orElse(null);
    long previous=u==null?0:u.quantity;
    long diff=b.quantity()-previous;
    if(diff>0)ledger.transfer(lot,StockLedger.key(room.id),"USED",diff,"CONSUME","SHIFT:"+b.workDate()+":"+s.id);
    if(diff<0)ledger.transfer(lot,"USED",StockLedger.key(room.id),-diff,"CORRECT_CURRENT_SHIFT","SHIFT:"+b.workDate()+":"+s.id);
    if(u==null){u=new UsageRecord();u.room=room;u.shift=s;u.workDate=b.workDate();u.lot=lot;}
    u.quantity=b.quantity();u.countedRemaining=b.countedRemaining();
    u.expectedRemaining=ledger.amount(lot,StockLedger.key(room.id));
    u.variance=u.countedRemaining==null?null:u.countedRemaining-u.expectedRemaining;
    u.updatedBy=app.current.user();u.updatedAt=Instant.now();usage.save(u);
    app.audit("SET_SHIFT_USAGE","usage",u.id,"Phòng "+room.code+", lô "+lot.lotCode+": "+previous+" → "+u.quantity+
      (b.countedRemaining()==null?"":", tồn thực kiểm="+b.countedRemaining()));
    return usageView(u);
  }
  @GetMapping("/usage/corrections") public List<Map<String,Object>> corrections(){
    app.current.require(Role.DIRECTOR,Role.VTTB_HEAD,Role.CLINIC_STAFF);
    return corrections.findAll().stream().filter(c->!app.current.is(Role.CLINIC_STAFF)||c.requestedBy.id.equals(app.current.user().id))
      .map(c->App.m("id",c.id,"usageId",c.usage.id,"roomName",c.usage.room.name,"lotCode",c.usage.lot.lotCode,"workDate",c.usage.workDate,
        "previousQty",c.previousQty,"proposedQty",c.proposedQty,"reason",c.reason,"status",c.status,"requestedBy",c.requestedBy.fullName,"requestedAt",c.requestedAt)).toList();
  }
  @PostMapping("/usage/corrections") @Transactional public Map<String,Object> requestCorrection(@Valid @RequestBody CorrectionBody b){
    app.current.require(Role.CLINIC_STAFF);UsageRecord u=App.found(usage.findById(b.usageId()));
    App.check(!shiftIsOpen(u.shift,u.workDate),"Chỉ xin sửa dữ liệu ca đã khóa");
    App.check(u.updatedBy.id.equals(app.current.user().id)||app.current.canRoom(u.room.id),"Không có quyền với ca này");
    UsageCorrection c=new UsageCorrection();c.usage=u;c.previousQty=u.quantity;c.proposedQty=b.proposedQty();c.reason=b.reason();c.requestedBy=app.current.user();corrections.save(c);
    app.audit("REQUEST_USAGE_CORRECTION","usage_correction",c.id,b.reason());return App.m("id",c.id,"status",c.status);
  }
  @PostMapping("/usage/corrections/{id}/decision") @Transactional public Map<String,Object> decideCorrection(@PathVariable Long id,@RequestBody DecisionBody b){
    app.current.require(Role.VTTB_HEAD);UsageCorrection c=App.found(corrections.findById(id));
    App.check(c.status==DecisionStatus.PENDING,"Yêu cầu đã xử lý");
    App.check(c.usage.quantity==c.previousQty,"Số liệu đã thay đổi; cần yêu cầu sửa mới");
    if(b.approve()){
      long diff=c.proposedQty-c.usage.quantity;
      String key=StockLedger.key(c.usage.room.id);
      if(diff>0)ledger.transfer(c.usage.lot,key,"USED",diff,"APPROVED_USAGE_CORRECTION","CORRECTION:"+id);
      if(diff<0)ledger.transfer(c.usage.lot,"USED",key,-diff,"APPROVED_USAGE_CORRECTION","CORRECTION:"+id);
      c.usage.quantity=c.proposedQty;
      // Reconcile against the balance saved at the historical shift, not today's stock balance.
      if(c.usage.expectedRemaining!=null)c.usage.expectedRemaining-=diff;
      c.usage.variance=c.usage.countedRemaining==null||c.usage.expectedRemaining==null?null:c.usage.countedRemaining-c.usage.expectedRemaining;
      c.usage.updatedBy=app.current.user();c.usage.updatedAt=Instant.now();
    }
    c.status=b.approve()?DecisionStatus.APPROVED:DecisionStatus.REJECTED;c.decidedAt=Instant.now();c.decidedBy=app.current.user();
    app.audit("DECIDE_USAGE_CORRECTION","usage_correction",id,c.previousQty+" → "+c.proposedQty+" / "+c.status);
    return App.m("id",id,"status",c.status);
  }
  private void event(Device d,String action,String detail){
    DeviceEvent e=new DeviceEvent();e.device=d;e.action=action;e.fromRoom=d.room;e.toRoom=d.room;e.actor=app.current.user();e.detail=detail;events.save(e);
  }
  @GetMapping("/repairs") public List<Map<String,Object>> repairs(){
    return tickets.findAll().stream().filter(t->app.current.is(Role.DIRECTOR,Role.VTTB_HEAD,Role.VTTB_STAFF)
      ||app.current.is(Role.CLINIC_STAFF)&&app.current.canRoom(t.room.id)
      ||app.current.is(Role.TECHNICIAN)&&t.assignedTo!=null&&t.assignedTo.id.equals(app.current.user().id))
      .sorted(Comparator.comparing((RepairTicket r)->r.urgent).reversed().thenComparing(r->r.createdAt,Comparator.reverseOrder()))
      .map(app::repair).toList();
  }
  @PostMapping("/repairs") @Transactional public Map<String,Object> report(@Valid @RequestBody RepairBody b){
    app.current.require(Role.CLINIC_STAFF);Device d=App.found(devices.findById(b.deviceId()));
    App.check(d.room!=null,"Thiết bị không nằm trong phòng");app.current.requireRoom(d.room.id);
    App.check(d.status!=DeviceStatus.OUT_OF_SERVICE,"Thiết bị đã ngừng sử dụng");
    App.check(tickets.findByDeviceId(d.id).stream().noneMatch(t->t.status!=RepairStatus.COMPLETED&&t.status!=RepairStatus.REJECTED),"Thiết bị có phiếu báo hỏng đang xử lý");
    RepairTicket t=new RepairTicket();t.device=d;t.room=d.room;t.reportedBy=app.current.user();t.description=b.description();t.urgent=b.urgent();
    if(t.urgent){t.urgentBy=app.current.user();t.urgentAt=Instant.now();}
    tickets.save(t);d.status=DeviceStatus.BROKEN;event(d,"REPORTED_BROKEN",b.description());
    app.audit("REPORT_DEVICE_FAILURE","repair",t.id,b.urgent()?"KHẨN: "+b.description():b.description());return app.repair(t);
  }
  @PostMapping("/repairs/{id}/assess") @Transactional public Map<String,Object> assess(@PathVariable Long id,@Valid @RequestBody AssessBody b){
    app.current.require(Role.VTTB_HEAD,Role.VTTB_STAFF);RepairTicket t=App.found(tickets.findById(id));
    App.check(t.status==RepairStatus.NEW,"Phiếu không ở bước tiếp nhận");
    App.check(Set.of("REPAIR","REPLACE").contains(b.proposal()),"Phương án phải là REPAIR hoặc REPLACE");
    t.proposal=b.proposal();
    if(b.proposal().equals("REPLACE")){
      Device replacement=App.found(devices.findById(b.replacementDeviceId()==null?-1L:b.replacementDeviceId()));
      App.check(!replacement.id.equals(t.device.id)&&replacement.status==DeviceStatus.IN_STOCK,"Thiết bị thay thế phải có sẵn trong kho");
      t.replacementDevice=replacement;
    }
    t.status=RepairStatus.ASSESSED;app.audit("ASSESS_REPAIR","repair",id,t.proposal);return app.repair(t);
  }
  @PostMapping("/repairs/{id}/approve") @Transactional public Map<String,Object> approveRepair(@PathVariable Long id,@RequestBody DecisionBody b){
    app.current.require(Role.VTTB_HEAD);RepairTicket t=App.found(tickets.findById(id));
    App.check(t.status==RepairStatus.ASSESSED,"Chưa đánh giá phương án");
    t.approvedBy=app.current.user();t.status=b.approve()?RepairStatus.APPROVED:RepairStatus.REJECTED;
    if(b.approve() && t.replacementDevice!=null){
      Device other=t.replacementDevice;App.check(other.status==DeviceStatus.IN_STOCK&&other.room==null,"Thiết bị thay thế không còn trong kho");
      DeviceEvent e=new DeviceEvent();e.device=other;e.action="TEMP_REPLACEMENT";e.fromRoom=null;e.toRoom=t.room;
      e.actor=app.current.user();e.detail="Thiết bị thay thế cho phiếu #"+id;events.save(e);
      other.room=t.room;other.status=DeviceStatus.IN_USE;
    }
    app.audit("APPROVE_REPAIR","repair",id,t.status.name());return app.repair(t);
  }
  @PostMapping("/repairs/{id}/assign") @Transactional public Map<String,Object> assignRepair(@PathVariable Long id,@Valid @RequestBody AssignTechBody b){
    app.current.require(Role.VTTB_HEAD,Role.VTTB_STAFF);
    RepairTicket t=App.found(tickets.findById(id));App.check(t.status==RepairStatus.APPROVED,"Chưa được duyệt");
    UserAccount technician=App.found(users.findById(b.technicianId()));
    App.check(technician.enabled&&technician.role==Role.TECHNICIAN,"Phải giao cho kỹ thuật viên đang hoạt động");
    t.assignedTo=technician;t.status=RepairStatus.ASSIGNED;t.device.status=DeviceStatus.IN_REPAIR;
    app.audit("ASSIGN_REPAIR","repair",id,technician.code);return app.repair(t);
  }
  @PostMapping("/repairs/{id}/work") @Transactional public Map<String,Object> doWork(@PathVariable Long id,@Valid @RequestBody WorkBody b){
    app.current.require(Role.TECHNICIAN);RepairTicket t=App.found(tickets.findById(id));
    App.check(t.assignedTo!=null&&t.assignedTo.id.equals(app.current.user().id),"Không được giao phiếu này");
    App.check(t.status==RepairStatus.ASSIGNED||t.status==RepairStatus.IN_PROGRESS,"Phiếu không ở bước thực hiện");
    t.workNotes=b.notes();t.result=b.result();
    if(b.finished()){
      App.check(t.result!=null&&!t.result.isBlank(),"Cần ghi kết quả trước khi gửi xác nhận");
      t.status=RepairStatus.WAITING_CONFIRM;event(t.device,"REPAIR_WORK","Kỹ thuật đã xử lý phiếu #"+id+": "+b.result());
    } else t.status=RepairStatus.IN_PROGRESS;
    app.audit("UPDATE_REPAIR_WORK","repair",id,b.finished()?"Gửi phòng xác nhận":"Đang sửa chữa");return app.repair(t);
  }
  @PostMapping("/repairs/{id}/confirm") @Transactional public Map<String,Object> confirmRepair(@PathVariable Long id){
    app.current.require(Role.CLINIC_STAFF);RepairTicket t=App.found(tickets.findById(id));
    app.current.requireRoom(t.room.id);App.check(t.status==RepairStatus.WAITING_CONFIRM,"Chưa đến bước xác nhận");
    t.status=RepairStatus.COMPLETED;t.confirmedBy=app.current.user();t.completedAt=Instant.now();
    t.device.status=t.device.room==null?DeviceStatus.IN_STOCK:DeviceStatus.IN_USE;
    event(t.device,"REPAIR_COMPLETED","Phiếu #"+id+", phòng xác nhận: "+app.current.user().fullName);
    app.audit("CONFIRM_REPAIR","repair",id,"Phòng sử dụng xác nhận hoàn thành");return app.repair(t);
  }
  private Map<String,Object> taskView(ServiceTask t){return App.m("id",t.id,"deviceId",t.device.id,"deviceName",t.device.name,"deviceCode",t.device.code,"kind",t.kind,
    "assignedTo",t.assignedTo.id,"assignedName",t.assignedTo.fullName,"dueDate",t.dueDate,"status",t.status,
    "performedDate",t.performedDate,"notes",t.notes,"result",t.result);}
  @GetMapping("/service/due") public List<Map<String,Object>> due(){
    app.current.require(Role.DIRECTOR,Role.VTTB_HEAD,Role.VTTB_STAFF);
    LocalDate until=LocalDate.now(ZONE).plusDays(30);
    List<Map<String,Object>> out=new ArrayList<>();
    for(Device d:devices.findAll()){
      if(d.status==DeviceStatus.OUT_OF_SERVICE)continue;
      if(d.nextMaintenanceDate!=null&&!d.nextMaintenanceDate.isAfter(until))out.add(App.m("deviceId",d.id,"deviceCode",d.code,"deviceName",d.name,"kind",ServiceKind.MAINTENANCE,"dueDate",d.nextMaintenanceDate));
      if(d.nextInspectionDate!=null&&!d.nextInspectionDate.isAfter(until))out.add(App.m("deviceId",d.id,"deviceCode",d.code,"deviceName",d.name,"kind",ServiceKind.INSPECTION,"dueDate",d.nextInspectionDate));
    }
    out.sort(Comparator.comparing(a->(LocalDate)a.get("dueDate")));return out;
  }
  @GetMapping("/service/tasks") public List<Map<String,Object>> tasks(){
    return tasks.findAll().stream().filter(t->app.current.is(Role.DIRECTOR,Role.VTTB_HEAD,Role.VTTB_STAFF)
      ||app.current.is(Role.TECHNICIAN)&&t.assignedTo.id.equals(app.current.user().id))
      .map(this::taskView).toList();
  }
  @PostMapping("/service/tasks") @Transactional public Map<String,Object> assignTask(@Valid @RequestBody ServiceBody b){
    app.current.require(Role.VTTB_HEAD,Role.VTTB_STAFF);
    Device d=App.found(devices.findById(b.deviceId()));App.check(d.status!=DeviceStatus.OUT_OF_SERVICE,"Thiết bị ngừng sử dụng");
    UserAccount tech=App.found(users.findById(b.technicianId()));App.check(tech.role==Role.TECHNICIAN&&tech.enabled,"Nhân viên không thuộc bộ phận kỹ thuật");
    App.check(tasks.findAll().stream().noneMatch(t->t.device.id.equals(d.id)&&t.kind==b.kind()&&t.status.equals("OPEN")),"Đã có công việc cùng loại chưa hoàn tất");
    ServiceTask t=new ServiceTask();t.device=d;t.kind=b.kind();t.assignedTo=tech;t.dueDate=b.dueDate();tasks.save(t);
    app.audit("ASSIGN_SERVICE","service_task",t.id,d.code+" / "+b.kind());return taskView(t);
  }
  @PostMapping("/service/tasks/{id}/complete") @Transactional public Map<String,Object> finishTask(@PathVariable Long id,@Valid @RequestBody ServiceFinishBody b){
    app.current.require(Role.TECHNICIAN);ServiceTask t=App.found(tasks.findById(id));
    App.check(t.assignedTo.id.equals(app.current.user().id),"Không được giao công việc này");
    App.check(t.status.equals("OPEN"),"Công việc đã hoàn tất");
    App.check(!b.performedDate().isAfter(LocalDate.now(ZONE)),"Ngày thực hiện không ở tương lai");
    t.status="COMPLETED";t.performedDate=b.performedDate();t.notes=b.notes();t.result=b.result();t.completedBy=app.current.user();
    if(t.kind==ServiceKind.MAINTENANCE&&t.device.maintenanceEveryDays!=null)
      t.device.nextMaintenanceDate=b.performedDate().plusDays(t.device.maintenanceEveryDays);
    if(t.kind==ServiceKind.INSPECTION&&t.device.inspectionEveryDays!=null)
      t.device.nextInspectionDate=b.performedDate().plusDays(t.device.inspectionEveryDays);
    event(t.device,t.kind.name(),"Ngày "+b.performedDate()+"; "+b.notes()+"; kết quả: "+b.result());
    app.audit("COMPLETE_SERVICE","service_task",id,b.result());return taskView(t);
  }
}
