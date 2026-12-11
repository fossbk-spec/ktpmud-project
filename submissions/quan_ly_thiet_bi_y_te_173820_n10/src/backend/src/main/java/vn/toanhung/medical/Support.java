package vn.toanhung.medical;

import org.springframework.http.*;
import org.springframework.stereotype.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.dao.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import jakarta.validation.*;
import java.time.*;
import java.util.*;

@Component
class App {
  final Current current;
  final AuditLogs auditLogs;
  App(Current current,AuditLogs auditLogs){this.current=current;this.auditLogs=auditLogs;}
  static Map<String,Object> m(Object... args) {
    Map<String,Object> out=new LinkedHashMap<>();
    for(int i=0;i<args.length;i+=2)out.put(String.valueOf(args[i]),args[i+1]);
    return out;
  }
  static void check(boolean ok,String message){if(!ok)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,message);}
  static <T> T found(Optional<T> opt){return opt.orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Không tìm thấy dữ liệu"));}
  void audit(String action,String entity,Object id,String detail) {
    AuditLog a=new AuditLog();a.actor=current.user();a.action=action;a.entityType=entity;a.entityId=String.valueOf(id);a.detail=detail;auditLogs.save(a);
  }
  Map<String,Object> userForLogin(UserAccount u){return m("id",u.id,"code",u.code,"fullName",u.fullName,"professionalTitle",u.professionalTitle,"gender",u.gender,"role",u.role,"enabled",u.enabled,"mustChangePassword",u.mustChangePassword,"canExportAssigned",u.canExportAssigned,"avatarVersion",u.avatarVersion);}
  Map<String,Object> user(UserAccount u,IdentityCrypto crypto){
    var d=m("id",u.id,"code",u.code,"fullName",u.fullName,"professionalTitle",u.professionalTitle,"gender",u.gender,"role",u.role,"enabled",u.enabled,"mustChangePassword",u.mustChangePassword,"canExportAssigned",u.canExportAssigned,"avatarVersion",u.avatarVersion);
    // Default all responses to masked identity: a separate authorized GET is needed
    // to reveal full CCCD. Never expose it in staff lists, exports or /auth/me.
    if(current.is(Role.DIRECTOR,Role.VTTB_HEAD)||Objects.equals(current.user().id,u.id)){
      String raw=crypto.decrypt(u.identityCipher);
      d.put("cccdMasked",raw==null||raw.isBlank()?null:"••••••••"+raw.substring(Math.max(0,raw.length()-4)));
    }
    return d;
  }
  Map<String,Object> room(Room r){return m("id",r.id,"code",r.code,"name",r.name,"area",r.area,"active",r.active);}
  Map<String,Object> shift(Shift s){return m("id",s.id,"code",s.code,"name",s.name,"startsAt",s.startsAt,"endsAt",s.endsAt);}
  Map<String,Object> device(Device d){
    var obj=m("id",d.id,"code",d.code,"name",d.name,"maker",d.maker,"model",d.model,
      "serialNumber",d.serialNumber,"receivedDate",d.receivedDate,"commissionedDate",d.commissionedDate,
      "warrantyUntil",d.warrantyUntil,"roomId",d.room==null?null:d.room.id,"roomName",d.room==null?"Kho":d.room.name,
      "status",d.status,"maintenanceEveryDays",d.maintenanceEveryDays,"nextMaintenanceDate",d.nextMaintenanceDate,
      "inspectionEveryDays",d.inspectionEveryDays,"nextInspectionDate",d.nextInspectionDate);
    if(current.is(Role.DIRECTOR,Role.ACCOUNTANT))obj.put("purchaseCost",d.purchaseCost);
    return obj;
  }
  Map<String,Object> item(SupplyItem it){return m("id",it.id,"code",it.code,"name",it.name,"unit",it.unit,"active",it.active);}
  Map<String,Object> lot(SupplyLot l){return m("id",l.id,"itemId",l.item.id,"itemName",l.item.name,"itemUnit",l.item.unit,"lotCode",l.lotCode,"receivedDate",l.receivedDate,"expiryDate",l.expiryDate);}
  Map<String,Object> request(MaterialRequest r){return m("id",r.id,"roomId",r.room.id,"roomName",r.room.name,"itemId",r.item.id,"itemName",r.item.name,"unit",r.item.unit,
    "requestedBy",r.requestedBy.fullName,"requestedQty",r.requestedQty,"proposedQty",r.proposedQty,"approvedQty",r.approvedQty,"issuedQty",r.issuedQty,"receivedQty",r.receivedQty,"status",r.status,"createdAt",r.createdAt,"note",r.note);}
  Map<String,Object> repair(RepairTicket t){return m("id",t.id,"deviceId",t.device.id,"deviceName",t.device.name,"deviceCode",t.device.code,
    "roomId",t.room.id,"roomName",t.room.name,"reportedBy",t.reportedBy.fullName,"description",t.description,"urgent",t.urgent,
    "urgentAt",t.urgentAt,"createdAt",t.createdAt,"status",t.status,"proposal",t.proposal,"replacementDeviceId",t.replacementDevice==null?null:t.replacementDevice.id,
    "approvedBy",t.approvedBy==null?null:t.approvedBy.fullName,"assignedTo",t.assignedTo==null?null:t.assignedTo.id,
    "assignedName",t.assignedTo==null?null:t.assignedTo.fullName,"workNotes",t.workNotes,"result",t.result,"completedAt",t.completedAt);}
}

@RestControllerAdvice
class ApiErrors {
  @ExceptionHandler(ResponseStatusException.class)
  ResponseEntity<Map<String,Object>> status(ResponseStatusException e){
    return ResponseEntity.status(e.getStatusCode()).body(App.m("error",e.getReason()==null?"Yêu cầu không hợp lệ":e.getReason()));
  }
  @ExceptionHandler({DataIntegrityViolationException.class,OptimisticLockingFailureException.class})
  ResponseEntity<Map<String,Object>> conflict(Exception e){return ResponseEntity.status(409).body(App.m("error","Dữ liệu trùng hoặc đã được người khác cập nhật. Vui lòng tải lại."));}
  @ExceptionHandler({MethodArgumentNotValidException.class,ConstraintViolationException.class,HttpMessageNotReadableException.class,IllegalArgumentException.class})
  ResponseEntity<Map<String,Object>> badRequest(Exception e){
    if(e instanceof MethodArgumentNotValidException validation){
      String fields=validation.getBindingResult().getFieldErrors().stream().map(f->f.getField()).distinct().limit(5).reduce((a,b)->a+", "+b).orElse("biểu mẫu");
      return ResponseEntity.badRequest().body(App.m("error","Thông tin không hợp lệ tại: "+fields));
    }
    return ResponseEntity.badRequest().body(App.m("error","Thông tin gửi lên không hợp lệ"));
  }
}
