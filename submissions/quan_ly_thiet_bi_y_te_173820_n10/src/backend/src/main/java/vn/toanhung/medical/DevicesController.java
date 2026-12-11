package vn.toanhung.medical;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.*;
import org.springframework.http.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.math.*;
import java.nio.file.*;
import java.time.*;
import java.util.*;

record ReceivingBody(@NotBlank String referenceCode,@NotBlank String summary,@NotNull ReceivingKind kind,@Min(1) int quantity,BigDecimal totalCost) {}
record DeviceBody(@NotBlank String code,@NotBlank String name,String maker,String model,String serialNumber,
  LocalDate receivedDate,LocalDate commissionedDate,LocalDate warrantyUntil,Long roomId,Long receivingCheckId,boolean openingInventory) {}
// TH-UPGRADE-DEVICE-SEARCH-20261129
record DeviceEditBody(@NotBlank @Size(max=255) String name,@Size(max=255) String maker,@Size(max=255) String model,
  @Size(max=255) String serialNumber,LocalDate receivedDate,LocalDate commissionedDate,LocalDate warrantyUntil) {}
record MoveBody(Long roomId,@NotBlank String reason) {}
record DevicePlanBody(Integer maintenanceEveryDays,LocalDate nextMaintenanceDate,Integer inspectionEveryDays,LocalDate nextInspectionDate) {}
record DeviceStatusBody(@NotNull DeviceStatus status,@NotBlank String reason) {}

@RestController @RequestMapping("/api")
class DevicesController {
  private final Devices devices;private final Rooms rooms;private final DeviceEvents events;private final ReceivingChecks checks;
  private final Attachments attachments;private final RepairTickets repairs;private final ServiceTasks tasks;private final App app;private final Path dir;
  DevicesController(Devices devices,Rooms rooms,DeviceEvents events,ReceivingChecks checks,Attachments attachments,RepairTickets repairs,ServiceTasks tasks,App app,
                    @Value("${app.upload-dir}") String directory) {
    this.devices=devices;this.rooms=rooms;this.events=events;this.checks=checks;this.attachments=attachments;this.repairs=repairs;this.tasks=tasks;this.app=app;
    this.dir=Path.of(directory).toAbsolutePath().normalize();
  }
  @GetMapping("/receiving-checks") public List<Map<String,Object>> checks(){
    app.current.require(Role.DIRECTOR,Role.ACCOUNTANT,Role.VTTB_HEAD,Role.VTTB_STAFF);
    return checks.findAll().stream().map(c->{
      var d=App.m("id",c.id,"referenceCode",c.referenceCode,"summary",c.summary,"kind",c.kind,"quantity",c.quantity,"allocatedQty",c.allocatedQty,"verifiedAt",c.verifiedAt,"verifiedBy",c.verifiedBy.fullName);
      if(app.current.is(Role.DIRECTOR,Role.ACCOUNTANT))d.put("totalCost",c.totalCost);
      return d;
    }).toList();
  }
  @PostMapping("/receiving-checks") @Transactional public Map<String,Object> verify(@Valid @RequestBody ReceivingBody b){
    app.current.require(Role.ACCOUNTANT);
    App.check(!checks.existsByReferenceCode(b.referenceCode()),"Mã chứng từ đã có");
    App.check(b.totalCost()==null||b.totalCost().signum()>=0,"Chi phí không được âm");
    ReceivingCheck c=new ReceivingCheck();c.referenceCode=b.referenceCode().trim();c.summary=b.summary().trim();c.kind=b.kind();c.quantity=b.quantity();c.totalCost=b.totalCost();c.verifiedBy=app.current.user();checks.save(c);
    app.audit("VERIFY_RECEIPT","receiving_check",c.id,c.referenceCode);return App.m("id",c.id,"referenceCode",c.referenceCode);
  }
  @GetMapping("/devices") public List<Map<String,Object>> list(@RequestParam(required=false) String q){
    String query=q==null?"":q.toLowerCase(Locale.ROOT).trim();
    return devices.findAll().stream().filter(app.current::canDevice)
      .filter(d->query.isEmpty() || (d.code+" "+d.name+" "+Objects.toString(d.model,"")).toLowerCase(Locale.ROOT).contains(query))
      .map(app::device).toList();
  }
  @GetMapping("/devices/{id}") public Map<String,Object> one(@PathVariable Long id){
    Device d=App.found(devices.findById(id));app.current.requireDevice(d);return app.device(d);
  }
  @PostMapping("/devices") @Transactional public Map<String,Object> create(@Valid @RequestBody DeviceBody b){
    app.current.require(Role.VTTB_HEAD,Role.VTTB_STAFF);
    App.check(!devices.existsByCode(b.code().trim()),"Mã thiết bị đã tồn tại");
    App.check(b.openingInventory() || b.receivingCheckId()!=null,"Thiết bị mua mới phải có chứng từ đã được Kế toán đối chiếu");
    App.check(!(b.openingInventory()&&b.receivingCheckId()!=null),"Chỉ chọn một nguồn tiếp nhận: tồn đầu hoặc chứng từ");
    Device d=new Device();d.code=b.code().trim();d.name=b.name().trim();d.maker=b.maker();d.model=b.model();d.serialNumber=b.serialNumber();
    d.receivedDate=b.receivedDate();d.commissionedDate=b.commissionedDate();d.warrantyUntil=b.warrantyUntil();
    if(b.receivingCheckId()!=null){
      ReceivingCheck c=App.found(checks.findById(b.receivingCheckId()));
      App.check(c.kind==ReceivingKind.DEVICE,"Chứng từ này không dành cho thiết bị");
      App.check(c.allocatedQty<c.quantity,"Đã nhận đủ số lượng trên chứng từ");
      c.allocatedQty++;d.receivingCheck=c;
      if(c.totalCost!=null)d.purchaseCost=c.totalCost.divide(BigDecimal.valueOf(c.quantity),2,RoundingMode.HALF_UP);
    }
    if(b.roomId()!=null){d.room=App.found(rooms.findById(b.roomId()));App.check(d.room.active,"Phòng đã ngừng hoạt động");d.status=DeviceStatus.IN_USE;}
    devices.save(d);event(d,"RECEIVE",null,d.room,b.openingInventory()?"Nhập tồn ban đầu":"Tiếp nhận theo chứng từ #"+d.receivingCheck.id);
    app.audit("CREATE_DEVICE","device",d.id,d.code);return app.device(d);
  }
  @PatchMapping("/devices/{id}") @Transactional public Map<String,Object> updateDeviceInfo(@PathVariable Long id,@Valid @RequestBody DeviceEditBody b){
    app.current.require(Role.VTTB_HEAD);
    Device d=App.found(devices.findById(id));
    App.check(b.name()!=null&&!b.name().trim().isBlank(),"Tên thiết bị không được để trống");
    App.check(b.receivedDate()==null||b.commissionedDate()==null||!b.commissionedDate().isBefore(b.receivedDate()),
      "Ngày đưa vào sử dụng không được trước ngày nhập");
    d.name=b.name().trim();d.maker=b.maker()==null?null:b.maker().trim();d.model=b.model()==null?null:b.model().trim();
    d.serialNumber=b.serialNumber()==null?null:b.serialNumber().trim();
    d.receivedDate=b.receivedDate();d.commissionedDate=b.commissionedDate();d.warrantyUntil=b.warrantyUntil();
    event(d,"EDIT_INFO",d.room,d.room,"Trưởng phòng cập nhật thông tin hồ sơ thiết bị");
    app.audit("UPDATE_DEVICE_INFO","device",id,"Cập nhật thông tin thiết bị (không ghi serial)");
    return app.device(d);
  }
  @PostMapping("/devices/{id}/move") @Transactional public Map<String,Object> move(@PathVariable Long id,@Valid @RequestBody MoveBody b){
    app.current.require(Role.VTTB_HEAD,Role.VTTB_STAFF);
    Device d=App.found(devices.findById(id));App.check(d.status!=DeviceStatus.OUT_OF_SERVICE,"Thiết bị đã ngừng sử dụng");
    // Validate before creating a room lookup or recording any history. null means kho.
    Long fromRoomId=d.room==null?null:d.room.id;
    App.check(!Objects.equals(fromRoomId,b.roomId()),fromRoomId==null
      ?"Thiết bị đang ở kho. Vui lòng chọn phòng nhận khác."
      :"Thiết bị đang ở phòng này. Vui lòng chọn phòng đến khác hoặc chuyển về kho.");
    Room dest=b.roomId()==null?null:App.found(rooms.findById(b.roomId()));
    App.check(dest==null||dest.active,"Phòng nhận đã ngừng hoạt động");
    Room from=d.room;d.room=dest;
    if(d.status==DeviceStatus.IN_STOCK||d.status==DeviceStatus.IN_USE)d.status=dest==null?DeviceStatus.IN_STOCK:DeviceStatus.IN_USE;
    event(d,"TRANSFER",from,dest,b.reason());app.audit("TRANSFER_DEVICE","device",id,b.reason());return app.device(d);
  }
  @PostMapping("/devices/{id}/status") @Transactional public Map<String,Object> status(@PathVariable Long id,@Valid @RequestBody DeviceStatusBody b){
    app.current.require(Role.VTTB_HEAD,Role.VTTB_STAFF);
    Device d=App.found(devices.findById(id));
    App.check(b.status()==DeviceStatus.OUT_OF_SERVICE,"Thao tác trạng thái trực tiếp chỉ áp dụng ngừng sử dụng; sửa chữa theo phiếu báo hỏng");
    App.check(d.status!=DeviceStatus.OUT_OF_SERVICE,"Đã ngừng sử dụng");
    d.status=DeviceStatus.OUT_OF_SERVICE;event(d,"RETIRE",d.room,d.room,b.reason());app.audit("RETIRE_DEVICE","device",id,b.reason());return app.device(d);
  }
  @PostMapping("/devices/{id}/plan") @Transactional public Map<String,Object> plan(@PathVariable Long id,@Valid @RequestBody DevicePlanBody b){
    app.current.require(Role.VTTB_HEAD,Role.VTTB_STAFF);
    Device d=App.found(devices.findById(id));
    App.check((b.maintenanceEveryDays()==null||b.maintenanceEveryDays()>0)&&(b.inspectionEveryDays()==null||b.inspectionEveryDays()>0),"Chu kỳ phải là số ngày dương");
    d.maintenanceEveryDays=b.maintenanceEveryDays();d.nextMaintenanceDate=b.nextMaintenanceDate();
    d.inspectionEveryDays=b.inspectionEveryDays();d.nextInspectionDate=b.nextInspectionDate();
    event(d,"SET_SCHEDULE",d.room,d.room,"Thiết lập lịch bảo dưỡng/kiểm định");app.audit("UPDATE_DEVICE_PLAN","device",id,"Lịch bảo dưỡng và kiểm định");return app.device(d);
  }
  @GetMapping("/devices/{id}/history") public List<Map<String,Object>> history(@PathVariable Long id){
    Device d=App.found(devices.findById(id));app.current.requireDevice(d);
    return events.findByDeviceIdOrderByOccurredAtDesc(id).stream().map(e->App.m("id",e.id,"action",e.action,"occurredAt",e.occurredAt,
      "actor",e.actor.fullName,"fromRoom",e.fromRoom==null?"Kho":e.fromRoom.name,"toRoom",e.toRoom==null?"Kho":e.toRoom.name,"detail",e.detail)).toList();
  }
  @PostMapping(value="/devices/{id}/attachments",consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
  @Transactional public Map<String,Object> upload(@PathVariable Long id,@RequestPart("file") MultipartFile file,
    @RequestParam(required=false) Long repairTicketId,@RequestParam(required=false) Long serviceTaskId) throws Exception {
    Device d=App.found(devices.findById(id));
    App.check(app.current.is(Role.VTTB_HEAD,Role.VTTB_STAFF)||app.current.is(Role.TECHNICIAN)&&app.current.canDevice(d),"Không có quyền đính kèm");
    App.check(repairTicketId==null||serviceTaskId==null,"Chỉ liên kết tài liệu với một công việc");
    RepairTicket relatedRepair=repairTicketId==null?null:App.found(repairs.findById(repairTicketId));
    ServiceTask relatedService=serviceTaskId==null?null:App.found(tasks.findById(serviceTaskId));
    if(relatedRepair!=null){
      App.check(relatedRepair.device.id.equals(d.id),"Phiếu sửa không thuộc thiết bị này");
      if(app.current.is(Role.TECHNICIAN))App.check(relatedRepair.assignedTo!=null&&relatedRepair.assignedTo.id.equals(app.current.user().id),"Không được giao phiếu sửa chữa này");
    }
    if(relatedService!=null){
      App.check(relatedService.device.id.equals(d.id),"Công việc không thuộc thiết bị này");
      if(app.current.is(Role.TECHNICIAN))App.check(relatedService.assignedTo.id.equals(app.current.user().id),"Không được giao công việc này");
    }
    App.check(file.getSize()>0&&file.getSize()<=10_000_000,"Tệp phải từ 1 byte đến 10 MB");
    String contentType=Objects.toString(file.getContentType(),"");
    Set<String> allowed=Set.of("application/pdf","image/png","image/jpeg","application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    App.check(allowed.contains(contentType),"Chỉ cho phép PDF, PNG, JPG, DOCX hoặc XLSX");
    String safeName=Objects.toString(file.getOriginalFilename(),"document").replaceAll("[^\\p{L}\\p{N}._ -]","_");
    if(safeName.length()>150)safeName=safeName.substring(safeName.length()-150);
    String ext=switch(contentType){case "application/pdf"->".pdf";case "image/png"->".png";case "image/jpeg"->".jpg";
      case "application/vnd.openxmlformats-officedocument.wordprocessingml.document"->".docx";default->".xlsx";};
    Files.createDirectories(dir);String storage=UUID.randomUUID()+ext;
    Path path=dir.resolve(storage).normalize();App.check(path.startsWith(dir),"Đường dẫn tệp không hợp lệ");
    try {Files.copy(file.getInputStream(),path,StandardCopyOption.REPLACE_EXISTING);}catch(Exception e){Files.deleteIfExists(path);throw e;}
    Attachment a=new Attachment();a.device=d;a.repairTicket=relatedRepair;a.serviceTask=relatedService;a.originalName=safeName;a.storageName=storage;a.mediaType=contentType;a.byteSize=file.getSize();a.uploadedBy=app.current.user();attachments.save(a);
    event(d,"ATTACH_DOCUMENT",d.room,d.room,safeName);app.audit("ATTACH_DEVICE_DOCUMENT","attachment",a.id,safeName);
    return App.m("id",a.id,"name",a.originalName,"deviceId",d.id);
  }
  @GetMapping("/devices/{id}/attachments") public List<Map<String,Object>> attachments(@PathVariable Long id){
    app.current.requireDevice(App.found(devices.findById(id)));
    return attachments.findByDeviceId(id).stream().map(a->App.m("id",a.id,"name",a.originalName,"size",a.byteSize,"uploadedAt",a.uploadedAt,"repairTicketId",a.repairTicket==null?null:a.repairTicket.id,"serviceTaskId",a.serviceTask==null?null:a.serviceTask.id)).toList();
  }
  @GetMapping("/attachments/{id}/download") public ResponseEntity<Resource> download(@PathVariable Long id){
    Attachment a=App.found(attachments.findById(id));app.current.requireDevice(a.device);
    Path path=dir.resolve(a.storageName).normalize();App.check(path.startsWith(dir)&&Files.isRegularFile(path),"Không tìm thấy tệp");
    Resource res=new FileSystemResource(path);
    return ResponseEntity.ok().contentType(MediaType.parseMediaType(a.mediaType))
      .header(HttpHeaders.CONTENT_DISPOSITION,ContentDisposition.attachment().filename(a.originalName,java.nio.charset.StandardCharsets.UTF_8).build().toString())
      .header("X-Content-Type-Options","nosniff").body(res);
  }
  void event(Device device,String action,Room from,Room to,String detail){
    DeviceEvent e=new DeviceEvent();e.device=device;e.action=action;e.fromRoom=from;e.toRoom=to;e.actor=app.current.user();e.detail=detail;events.save(e);
  }
}
