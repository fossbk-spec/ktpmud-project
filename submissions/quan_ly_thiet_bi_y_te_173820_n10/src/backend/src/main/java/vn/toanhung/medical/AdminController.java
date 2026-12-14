package vn.toanhung.medical;

import jakarta.persistence.EntityManager;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.*;
import org.springframework.web.multipart.MultipartFile;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.time.*;
import java.util.*;

record LoginBody(@NotBlank String code,@NotBlank String password) {}
record PasswordBody(@NotBlank String currentPassword,@NotBlank @Size(min=12,max=128) String newPassword) {}
record UserBody(@NotBlank String code,@NotBlank String fullName,String professionalTitle,@NotNull Role role,@NotNull Gender gender,
  @NotBlank @Size(min=4,max=128) String initialPassword,String cccd,Long approvalId) {}
record RoomBody(@NotBlank String code,@NotBlank String name,String area) {}
record ShiftBody(@NotBlank String code,@NotBlank String name,@NotNull LocalTime startsAt,@NotNull LocalTime endsAt) {}
record EndAssignmentBody(@NotNull LocalDate toDate) {}
record AssignmentBody(@NotNull Long employeeId,@NotNull Long roomId,@NotNull Long shiftId,@NotNull LocalDate fromDate,LocalDate toDate) {}
record PersonnelBody(@NotNull PersonnelKind kind,@NotBlank String employeeCode,String proposedName,String title,Role proposedRole,Gender proposedGender,Long targetUserId,@NotBlank String reason) {}
record DecisionBody(boolean approve,String note) {}
record ResetPasswordBody(@NotBlank @Size(min=4,max=128) String initialPassword) {}
record GenderBody(@NotNull Gender gender) {}
record CccdBody(String cccd) {}
record ContactBody(@Size(max=20) String phoneNumber,@jakarta.validation.constraints.Email @Size(max=254) String email) {}
record GrantRequestBody(@NotNull Long roomId,@NotNull Long shiftId,@NotNull LocalDate startDate,@NotNull LocalDate endDate,@NotBlank String reason) {}

@RestController @RequestMapping("/api/auth")
class AuthController {
  private final Users users;private final PasswordEncoder encoder;private final TokenService tokens;private final App app;private final IdentityCrypto crypto;private final LoginThrottle throttle;
  AuthController(Users users,PasswordEncoder encoder,TokenService tokens,App app,IdentityCrypto crypto,LoginThrottle throttle){this.users=users;this.encoder=encoder;this.tokens=tokens;this.app=app;this.crypto=crypto;this.throttle=throttle;}
  @PostMapping("/login") public Map<String,Object> login(@Valid @RequestBody LoginBody body){
    String code=body.code().trim();
    throttle.check(code);
    UserAccount u=users.findByCode(code).orElse(null);
    if(u==null || !u.enabled || !encoder.matches(body.password(),u.passwordHash)) {
      throttle.failure(code);
      throw new org.springframework.web.server.ResponseStatusException(HttpStatus.UNAUTHORIZED,"Sai mã nhân viên hoặc mật khẩu");
    }
    throttle.success(code);
    return App.m("token",tokens.issue(u),"user",app.userForLogin(u));
  }
  @GetMapping("/me") public Map<String,Object> me(){return app.user(app.current.user(),crypto);}
  @PostMapping("/change-password") @Transactional public Map<String,Object> change(@Valid @RequestBody PasswordBody body){
    UserAccount u=App.found(users.findById(app.current.user().id));
    App.check(encoder.matches(body.currentPassword(),u.passwordHash),"Mật khẩu hiện tại không đúng");
    App.check(!encoder.matches(body.newPassword(),u.passwordHash),"Mật khẩu mới phải khác mật khẩu cũ");
    u.passwordHash=encoder.encode(body.newPassword());u.mustChangePassword=false;
    u=users.saveAndFlush(u);
    app.audit("PASSWORD_CHANGE","user",u.id,"Tự đổi mật khẩu, không lưu nội dung mật khẩu");
    return App.m("token",tokens.issue(u),"user",app.user(u,crypto));
  }
  @PostMapping("/logout") public Map<String,Object> logout(){return App.m("message","Xóa phiên đăng nhập tại trình duyệt");}
}

@RestController @RequestMapping("/api")
class AdminController {
  private final Users users;private final Rooms rooms;private final Shifts shifts;private final Assignments assignments;
  private final Grants grants;private final TemporaryGrantRequests grantRequests;private final PersonnelRequests personnel;
  private final PasswordEncoder encoder;private final IdentityCrypto crypto;private final App app;private final UserAvatars avatars;private final EntityManager entityManager;
  AdminController(Users users,Rooms rooms,Shifts shifts,Assignments assignments,Grants grants,TemporaryGrantRequests grantRequests,
    PersonnelRequests personnel,PasswordEncoder encoder,IdentityCrypto crypto,App app,UserAvatars avatars,EntityManager entityManager) {
    this.users=users;this.rooms=rooms;this.shifts=shifts;this.assignments=assignments;this.grants=grants;this.grantRequests=grantRequests;
    this.personnel=personnel;this.encoder=encoder;this.crypto=crypto;this.app=app;this.avatars=avatars;this.entityManager=entityManager;
  }
  // Serialize CCCD writes across all employee rows (including legacy encrypted records).
  // Encryption uses random AES-GCM nonces, so ciphertext cannot be compared for uniqueness.
  // PostgreSQL transaction-scoped advisory lock prevents duplicate inserts/updates racing.
  private void ensureCccdAvailable(String newCccd,Long exceptUserId) {
    App.check(newCccd!=null && newCccd.matches("[0-9]{12}"),"CCCD phải gồm đúng 12 chữ số");
    entityManager.createNativeQuery("SELECT 1 FROM pg_advisory_xact_lock(1843702197)").getSingleResult();
    for(UserAccount other:users.findAll()) {
      if(!Objects.equals(other.id,exceptUserId) && newCccd.equals(crypto.decrypt(other.identityCipher)))
        throw new org.springframework.web.server.ResponseStatusException(HttpStatus.CONFLICT,"CCCD đã được sử dụng bởi hồ sơ khác");
    }
  }
  @GetMapping("/users") public List<Map<String,Object>> users(){
    app.current.require(Role.DIRECTOR,Role.VTTB_HEAD,Role.VTTB_STAFF);
    return users.findAll().stream().map(u->app.user(u,crypto)).toList();
  }
  // An employee may read only their own personal profile. Staff lists never include contact details.
  private Map<String,Object> profileOf(UserAccount target){
    Map<String,Object> data=app.user(target,crypto);
    data.put("phoneNumber",target.phoneNumber);
    data.put("email",target.email);
    return data;
  }
  private ResponseEntity<Map<String,Object>> privateResponse(Map<String,Object> content){
    return ResponseEntity.ok().cacheControl(CacheControl.noStore()).header("Pragma","no-cache").body(content);
  }
  @GetMapping("/profile")
  public ResponseEntity<Map<String,Object>> ownProfile(){
    UserAccount target=App.found(users.findById(app.current.user().id));
    return privateResponse(profileOf(target));
  }
  @GetMapping("/users/{id}/profile")
  public ResponseEntity<Map<String,Object>> employeeProfile(@PathVariable Long id){
    app.current.require(Role.DIRECTOR,Role.VTTB_HEAD);
    return privateResponse(profileOf(App.found(users.findById(id))));
  }
  // Unmasked CCCD is never sent until an explicit GET on a separate endpoint.
  @GetMapping("/profile/cccd")
  public ResponseEntity<Map<String,Object>> ownFullCccd(){
    UserAccount target=App.found(users.findById(app.current.user().id));
    return privateResponse(App.m("cccd",crypto.decrypt(target.identityCipher)));
  }
  @GetMapping("/users/{id}/profile/cccd")
  public ResponseEntity<Map<String,Object>> employeeFullCccd(@PathVariable Long id){
    app.current.require(Role.DIRECTOR,Role.VTTB_HEAD);
    UserAccount target=App.found(users.findById(id));
    return privateResponse(App.m("cccd",crypto.decrypt(target.identityCipher)));
  }
  @PostMapping("/profile/contact") @Transactional
  public ResponseEntity<Map<String,Object>> updateOwnContact(@Valid @RequestBody ContactBody body){
    Long ownId=app.current.user().id; // No target identifier is accepted from the client.
    UserAccount target=App.found(users.findById(ownId));
    String phone=body.phoneNumber()==null?"":body.phoneNumber().trim();
    String email=body.email()==null?"":body.email().trim();
    App.check(phone.isEmpty()||phone.matches("\\+?[0-9]{8,15}"),"Số điện thoại phải có 8–15 chữ số (có thể bắt đầu bằng +)");
    App.check(email.length()<=254,"Email quá dài");
    if(!Objects.equals(target.phoneNumber,phone.isBlank()?null:phone)||
       !Objects.equals(target.email,email.isBlank()?null:email)){
      App.check(users.updateOwnContactWithoutVersion(ownId,phone.isBlank()?null:phone,email.isBlank()?null:email)==1,
        "Không thể cập nhật thông tin liên hệ");
      entityManager.refresh(target);
      app.audit("UPDATE_OWN_CONTACT","user",ownId,"Cập nhật thông tin liên hệ (không ghi nội dung)");
    }
    return privateResponse(profileOf(target));
  }
  // Only personnel administrators can replace photos; image bytes stay inside PostgreSQL.
  @PostMapping(value="/users/{id}/avatar",consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
  @Transactional public Map<String,Object> uploadAvatar(@PathVariable Long id,@RequestParam("file") MultipartFile file) throws IOException {
    UserAccount target=App.found(users.findById(id));
    app.current.require(Role.DIRECTOR,Role.VTTB_HEAD);
    if(app.current.is(Role.DIRECTOR))
      App.check(target.id.equals(app.current.user().id)||target.role==Role.ACCOUNTANT||target.role==Role.VTTB_HEAD,
        "Giám đốc chỉ cập nhật ảnh của mình, Kế toán hoặc Trưởng phòng");
    else App.check(target.id.equals(app.current.user().id)||EnumSet.of(Role.VTTB_STAFF,Role.TECHNICIAN,Role.CLINIC_STAFF).contains(target.role),
      "Trưởng phòng chỉ cập nhật ảnh của mình hoặc nhân viên thuộc thẩm quyền");
    App.check(target.enabled,"Không thể đổi ảnh của tài khoản đã khóa");
    App.check(!file.isEmpty()&&file.getSize()<=2*1024*1024,"Ảnh phải nhỏ hơn hoặc bằng 2 MB");
    byte[] image=file.getBytes();
    boolean jpeg=image.length>=3&&(image[0]&255)==255&&(image[1]&255)==216&&(image[2]&255)==255;
    boolean png=image.length>=8&&(image[0]&255)==137&&image[1]==80&&image[2]==78&&image[3]==71&&image[4]==13&&image[5]==10&&image[6]==26&&image[7]==10;
    App.check(jpeg||png,"Chỉ nhận ảnh JPEG hoặc PNG");
    // Inspect dimensions before decoding to avoid oversized-image allocations.
    try(ImageInputStream input=ImageIO.createImageInputStream(new ByteArrayInputStream(image))){
      App.check(input!=null,"Ảnh không hợp lệ");
      Iterator<ImageReader> readers=ImageIO.getImageReaders(input);
      App.check(readers.hasNext(),"Không đọc được định dạng ảnh");
      ImageReader reader=readers.next();
      try {
        reader.setInput(input,true,true);
        int width=reader.getWidth(0),height=reader.getHeight(0);
        App.check(width>0&&height>0&&width<=2048&&height<=2048&&
          (long)width*height<=4_000_000L,"Ảnh quá lớn (tối đa 2048px)");
        App.check(reader.read(0)!=null,"Ảnh không hợp lệ");
      } finally {reader.dispose();}
    }
    UserAvatar avatar=avatars.findById(id).orElseGet(UserAvatar::new);
    avatar.userId=id;avatar.imageData=image;avatar.mediaType=jpeg?"image/jpeg":"image/png";avatar.updatedAt=Instant.now();avatars.save(avatar);
    users.bumpAvatarVersion(id);
    app.audit("UPDATE_USER_AVATAR","user",id,"Thay ảnh đại diện, không ghi nội dung ảnh");
    return App.m("id",id,"avatarVersion",target.avatarVersion+1);
  }
  @GetMapping("/users/{id}/avatar") public ResponseEntity<byte[]> avatar(@PathVariable Long id){
    UserAccount target=App.found(users.findById(id));
    boolean me=target.id.equals(app.current.user().id);
    boolean personnel=app.current.is(Role.DIRECTOR,Role.VTTB_HEAD,Role.VTTB_STAFF);
    App.check(me||personnel,"Bạn không có quyền xem ảnh này");
    UserAvatar image=App.found(avatars.findById(id));
    return ResponseEntity.ok().contentType(MediaType.parseMediaType(image.mediaType))
      .cacheControl(CacheControl.noStore()).header("X-Content-Type-Options","nosniff").body(image.imageData);
  }
  @PostMapping("/users") @Transactional public Map<String,Object> createUser(@Valid @RequestBody UserBody b){
    Role me=app.current.role();
    App.check(b.role()!=Role.DIRECTOR,"Chỉ tồn tại một Giám đốc, không thể tạo thêm");
    if(me==Role.DIRECTOR)App.check(b.role()==Role.ACCOUNTANT||b.role()==Role.VTTB_HEAD,"Giám đốc trực tiếp tạo tài khoản Kế toán hoặc Trưởng phòng VTTBYT");
    else {
      app.current.require(Role.VTTB_HEAD);
      App.check(EnumSet.of(Role.VTTB_STAFF,Role.TECHNICIAN,Role.CLINIC_STAFF).contains(b.role()),"Vai trò không thuộc thẩm quyền");
      PersonnelRequest p=App.found(personnel.findById(b.approvalId()==null?-1L:b.approvalId()));
      App.check(p.kind==PersonnelKind.HIRE&&p.status==DecisionStatus.APPROVED&&!p.consumed,"Chưa được duyệt hoặc đã sử dụng phê duyệt");
      App.check(p.employeeCode.equals(b.code())&&p.proposedRole==b.role()&&Objects.equals(p.proposedName,b.fullName())
        &&Objects.equals(Objects.toString(p.title,""),Objects.toString(b.professionalTitle(),""))
        &&(p.proposedGender==null||p.proposedGender==b.gender()),
        "Thông tin không khớp phê duyệt (mã, họ tên, chức danh hoặc vai trò)");
      p.consumed=true;
    }
    App.check(users.findByCode(b.code().trim()).isEmpty(),"Mã nhân viên đã tồn tại hoặc từng sử dụng");
    if(b.cccd()!=null && !b.cccd().isBlank())ensureCccdAvailable(b.cccd(),null);
    UserAccount u=new UserAccount();u.code=b.code().trim();u.fullName=b.fullName().trim();u.professionalTitle=b.professionalTitle();u.role=b.role();u.gender=b.gender();
    u.passwordHash=encoder.encode(b.initialPassword());u.identityCipher=crypto.encrypt(b.cccd());
    users.save(u);app.audit("CREATE_USER","user",u.id,"Mã nhân viên="+u.code+"; vai trò="+u.role);
    return app.user(u,crypto);
  }
  // CCCD is not an authentication identifier. Only VTTBYT_HEAD may edit it, even for
  // Director/Accountant/Head accounts. Full CCCD is gated by explicit profile reveal endpoints.
  @RequestMapping(path="/users/{id}/cccd",method={RequestMethod.POST,RequestMethod.PATCH})
  @Transactional public Map<String,Object> updateCccd(@PathVariable Long id,@RequestBody CccdBody body){
    app.current.require(Role.VTTB_HEAD);
    UserAccount target=App.found(users.findById(id));
    // Empty field means "unchanged"; never clear an existing CCCD accidentally.
    if(body==null || body.cccd()==null || body.cccd().isBlank())return app.user(target,crypto);
    ensureCccdAvailable(body.cccd(),id);
    String old=crypto.decrypt(target.identityCipher);
    if(!body.cccd().equals(old)) {
      App.check(users.updateIdentityCipherWithoutVersion(id,crypto.encrypt(body.cccd()))==1,"Không thể cập nhật CCCD");
      entityManager.refresh(target);
      app.audit("UPDATE_USER_CCCD","user",id,"Cập nhật CCCD hồ sơ (giá trị được bảo mật)");
    }
    return app.user(target,crypto);
  }
  // POST is supported in addition to PATCH for clients/proxies that disallow PATCH.
  // Both methods share exactly the same authorization and audit rules.
  @RequestMapping(path="/users/{id}/gender",method={RequestMethod.POST,RequestMethod.PATCH})
  @Transactional public Map<String,Object> updateGender(@PathVariable Long id,@Valid @RequestBody GenderBody body){
    app.current.require(Role.DIRECTOR,Role.VTTB_HEAD);
    UserAccount target=App.found(users.findById(id));
    if(app.current.is(Role.DIRECTOR))
      App.check(target.role==Role.DIRECTOR||target.role==Role.ACCOUNTANT||target.role==Role.VTTB_HEAD,
        "Giám đốc cập nhật giới tính cho tài khoản thuộc thẩm quyền");
    else App.check(target.role==Role.VTTB_HEAD||target.role==Role.VTTB_STAFF||target.role==Role.TECHNICIAN||target.role==Role.CLINIC_STAFF,
        "Trưởng phòng chỉ cập nhật nhân viên thuộc thẩm quyền");
    Gender before=target.gender;
    if(before!=body.gender()){
      // Do not increase @Version: changing profile gender must not invalidate
      // the active JWT (especially when a Head edits their own information).
      App.check(users.updateGenderWithoutVersion(target.id,body.gender().name())==1,"Không thể cập nhật giới tính");
      entityManager.refresh(target);
      app.audit("UPDATE_USER_GENDER","user",target.id,before+" → "+target.gender);
    }
    return app.user(target,crypto);
  }
  @PostMapping("/users/{id}/lock") @Transactional public Map<String,Object> lock(@PathVariable Long id,@RequestParam(required=false) Long approvalId){
    UserAccount target=App.found(users.findById(id));
    App.check(target.role!=Role.DIRECTOR,"Không thể khóa Giám đốc");
    if(app.current.is(Role.DIRECTOR))App.check(target.role==Role.ACCOUNTANT||target.role==Role.VTTB_HEAD,"Các nhân viên khác do Trưởng phòng khóa sau phê duyệt");
    else {
      app.current.require(Role.VTTB_HEAD);
      App.check(!EnumSet.of(Role.ACCOUNTANT,Role.VTTB_HEAD).contains(target.role),"Không có quyền khóa chức vụ này");
      PersonnelRequest p=App.found(personnel.findById(approvalId==null?-1L:approvalId));
      App.check(p.kind==PersonnelKind.EXIT&&p.status==DecisionStatus.APPROVED&&!p.consumed&&p.targetUser!=null&&p.targetUser.id.equals(id),"Yêu cầu nghỉ việc chưa được duyệt");
      p.consumed=true;
    }
    target.enabled=false;app.audit("LOCK_USER","user",id,"Khóa tài khoản, giữ nguyên dữ liệu lịch sử");
    return app.user(target,crypto);
  }
  @PostMapping("/users/{id}/reset-password") @Transactional public Map<String,Object> resetPassword(@PathVariable Long id,@Valid @RequestBody ResetPasswordBody b){
    UserAccount target=App.found(users.findById(id));
    App.check(target.enabled,"Không thể cấp lại mật khẩu cho tài khoản đã khóa");
    if(app.current.is(Role.DIRECTOR))App.check(target.role==Role.ACCOUNTANT||target.role==Role.VTTB_HEAD,"Chỉ cấp lại mật khẩu cho vai trò thuộc thẩm quyền Giám đốc");
    else {app.current.require(Role.VTTB_HEAD);App.check(target.role==Role.VTTB_STAFF||target.role==Role.TECHNICIAN||target.role==Role.CLINIC_STAFF,"Chỉ cấp lại mật khẩu cho nhân viên thuộc thẩm quyền");}
    target.passwordHash=encoder.encode(b.initialPassword());target.mustChangePassword=true;
    users.save(target);
    app.audit("RESET_USER_PASSWORD","user",id,"Buộc đổi mật khẩu mới tại lần đăng nhập tiếp theo");
    return App.m("id",id,"mustChangePassword",true);
  }
  @PostMapping("/users/{id}/export-permission") @Transactional public Map<String,Object> exportPermission(@PathVariable Long id,@RequestBody Map<String,Boolean> body){
    app.current.require(Role.VTTB_HEAD);
    UserAccount target=App.found(users.findById(id));
    App.check(target.role==Role.TECHNICIAN,"Chỉ cấp quyền xuất riêng cho kỹ thuật viên");
    App.check(body.containsKey("enabled"),"Thiếu giá trị cấp quyền");
    boolean previous=target.canExportAssigned;
    target.canExportAssigned=Boolean.TRUE.equals(body.get("enabled"));
    app.audit("SET_TECH_EXPORT","user",id,previous+" → "+target.canExportAssigned);
    return app.user(target,crypto);
  }
  @GetMapping("/rooms") public List<Map<String,Object>> rooms(){
    return rooms.findAll().stream().filter(r->!app.current.is(Role.CLINIC_STAFF)||app.current.canRoom(r.id))
      .filter(r->!app.current.is(Role.TECHNICIAN)).map(app::room).toList();
  }
  /** Only list people currently assigned to one of this staff member's own rooms.
   * Do not reveal staff IDs, account codes, CCCD or colleagues in other rooms. */
  @GetMapping("/rooms/colleagues") public List<Map<String,Object>> colleagues(){
    app.current.require(Role.CLINIC_STAFF);
    LocalDate today=LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
    Set<Long> ownRooms=app.current.allowedRooms();
    return rooms.findAll().stream().filter(r->ownRooms.contains(r.id)).map(r->{
      List<Map<String,Object>> people=assignments.findAll().stream()
        .filter(a->a.room.id.equals(r.id)&&a.employee.enabled&&(
          (!a.fromDate.isAfter(today)&&(a.toDate==null||!a.toDate.isBefore(today))) ||
          (a.fromDate.isBefore(today)&&(a.toDate==null||!a.toDate.isBefore(today.minusDays(1)))
            && !a.shift.endsAt.isAfter(a.shift.startsAt)
            && Instant.now().isBefore(ShiftIntervals.finish(today.minusDays(1),a.shift)))))
        .map(a->App.m("fullName",a.employee.fullName,"professionalTitle",a.employee.professionalTitle,
          "role",a.employee.role,"gender",a.employee.gender,"shiftName",a.shift.name))
        .distinct().toList();
      return App.m("roomName",r.name,"employees",people);
    }).toList();
  }
  @GetMapping("/rooms/directory") public List<Map<String,Object>> roomDirectory(){
    return rooms.findAll().stream().filter(r->r.active).map(r->App.m("id",r.id,"code",r.code,"name",r.name)).toList();
  }
  @PostMapping("/rooms") @Transactional public Map<String,Object> room(@Valid @RequestBody RoomBody b){
    app.current.require(Role.VTTB_HEAD);App.check(!rooms.existsByCode(b.code().trim()),"Mã phòng đã tồn tại");
    Room r=new Room();r.code=b.code().trim();r.name=b.name().trim();r.area=b.area();rooms.save(r);
    app.audit("CREATE_ROOM","room",r.id,r.code);return app.room(r);
  }
  @PatchMapping("/rooms/{id}") @Transactional public Map<String,Object> roomEdit(@PathVariable Long id,@RequestBody Map<String,Object> body){
    app.current.require(Role.VTTB_HEAD);Room r=App.found(rooms.findById(id));
    String oldName=r.name;boolean oldActive=r.active;
    if(body.containsKey("name"))r.name=Objects.toString(body.get("name"),"").trim();
    if(body.containsKey("area"))r.area=Objects.toString(body.get("area"),"");
    if(body.containsKey("active"))r.active=Boolean.TRUE.equals(body.get("active"));
    App.check(!r.name.isBlank(),"Tên phòng không được để trống");app.audit("UPDATE_ROOM","room",id,"Tên "+oldName+" → "+r.name+"; hoạt động "+oldActive+" → "+r.active);return app.room(r);
  }
  @GetMapping("/shifts") public List<Map<String,Object>> shifts(){return shifts.findAll().stream().map(app::shift).toList();}
  @PostMapping("/shifts") @Transactional public Map<String,Object> shift(@Valid @RequestBody ShiftBody b){
    app.current.require(Role.VTTB_HEAD);App.check(!shifts.existsByCode(b.code().trim()),"Mã ca đã tồn tại");
    Shift s=new Shift();s.code=b.code().trim();s.name=b.name().trim();s.startsAt=b.startsAt();s.endsAt=b.endsAt();
    App.check(!s.startsAt.equals(s.endsAt),"Giờ bắt đầu phải khác giờ kết thúc");shifts.save(s);app.audit("CREATE_SHIFT","shift",s.id,s.code);return app.shift(s);
  }
  @GetMapping("/assignments") public List<Map<String,Object>> assignments(){
    app.current.require(Role.DIRECTOR,Role.VTTB_HEAD,Role.VTTB_STAFF);
    return assignments.findAll().stream().map(a->App.m("id",a.id,"employeeId",a.employee.id,"employeeName",a.employee.fullName,"roomId",a.room.id,"roomName",a.room.name,"shiftId",a.shift.id,"shiftName",a.shift.name,"fromDate",a.fromDate,"toDate",a.toDate)).toList();
  }
  @PostMapping("/assignments") @Transactional public Map<String,Object> assign(@Valid @RequestBody AssignmentBody b){
    app.current.require(Role.VTTB_HEAD);
    UserAccount u=App.found(users.locked(b.employeeId()));Room r=App.found(rooms.findById(b.roomId()));Shift s=App.found(shifts.findById(b.shiftId()));
    App.check(u.role!=Role.DIRECTOR&&u.enabled&&r.active,"Chỉ phân công nhân viên đang hoạt động vào phòng hợp lệ");
    App.check(b.toDate()==null||!b.toDate().isBefore(b.fromDate()),"Khoảng ngày không hợp lệ");
    for(RoomAssignment old:assignments.findByEmployeeId(u.id)){
      App.check(!ShiftIntervals.overlap(old.shift,old.fromDate,old.toDate,s,b.fromDate(),b.toDate()),
        "Nhân viên đã có ca trùng giờ trong khoảng ngày này. Có thể phân nhiều ca khác giờ.");
    }
    RoomAssignment a=new RoomAssignment();a.employee=u;a.room=r;a.shift=s;a.fromDate=b.fromDate();a.toDate=b.toDate();a.assignedBy=app.current.user();
    assignments.save(a);app.audit("ASSIGN_ROOM","assignment",a.id,u.code+" → "+r.code+" / "+s.code);
    return App.m("id",a.id,"employeeId",u.id,"roomId",r.id,"shiftId",s.id);
  }
  @PostMapping("/assignments/{id}/end") @Transactional public Map<String,Object> endAssignment(@PathVariable Long id,@Valid @RequestBody EndAssignmentBody b){
    app.current.require(Role.VTTB_HEAD);
    RoomAssignment a=App.found(assignments.findById(id));
    App.check(!b.toDate().isBefore(a.fromDate),"Ngày kết thúc trước ngày phân công");
    App.check(a.toDate==null||!b.toDate().isAfter(a.toDate),"Không thể kéo dài ngày kết thúc bằng thao tác đóng");
    LocalDate before=a.toDate;
    a.toDate=b.toDate();
    app.audit("END_ASSIGNMENT","assignment",id,String.valueOf(before)+" → "+a.toDate);
    return App.m("id",a.id,"toDate",a.toDate);
  }
  @GetMapping("/personnel/requests") public List<Map<String,Object>> personnel(){
    app.current.require(Role.DIRECTOR,Role.VTTB_HEAD);
    return personnel.findAll().stream().map(p->App.m("id",p.id,"kind",p.kind,"employeeCode",p.employeeCode,"proposedName",p.proposedName,"title",p.title,"proposedRole",p.proposedRole,"proposedGender",p.proposedGender,
      "targetUserId",p.targetUser==null?null:p.targetUser.id,"status",p.status,"reason",p.reason,"requestedBy",p.requestedBy.fullName,"requestedAt",p.requestedAt,"consumed",p.consumed)).toList();
  }
  @PostMapping("/personnel/requests") @Transactional public Map<String,Object> personnelRequest(@Valid @RequestBody PersonnelBody b){
    app.current.require(Role.VTTB_HEAD);
    PersonnelRequest p=new PersonnelRequest();p.kind=b.kind();p.employeeCode=b.employeeCode().trim();p.reason=b.reason();p.requestedBy=app.current.user();
    if(p.kind==PersonnelKind.HIRE){
      App.check(b.proposedRole()!=null&&EnumSet.of(Role.CLINIC_STAFF,Role.TECHNICIAN,Role.VTTB_STAFF).contains(b.proposedRole()),"Vai trò tuyển dụng không hợp lệ");
      App.check(b.proposedName()!=null&&!b.proposedName().isBlank(),"Thiếu họ tên nhân viên");
      App.check(users.findByCode(p.employeeCode).isEmpty(),"Mã đã dùng");
      p.proposedName=b.proposedName();p.proposedRole=b.proposedRole();p.title=b.title();p.proposedGender=b.proposedGender();
    } else {
      p.targetUser=App.found(users.findById(b.targetUserId()==null?-1L:b.targetUserId()));
      App.check(p.targetUser.code.equals(p.employeeCode),"Mã nhân viên không khớp");
      App.check(!EnumSet.of(Role.DIRECTOR,Role.ACCOUNTANT,Role.VTTB_HEAD).contains(p.targetUser.role),"Chức vụ này do Giám đốc xử lý trực tiếp");
    }
    personnel.save(p);app.audit("PERSONNEL_REQUEST","personnel",p.id,p.kind+" / "+p.employeeCode);
    return App.m("id",p.id,"status",p.status);
  }
  @PostMapping("/personnel/requests/{id}/decision") @Transactional public Map<String,Object> decision(@PathVariable Long id,@RequestBody DecisionBody b){
    app.current.require(Role.DIRECTOR);PersonnelRequest p=App.found(personnel.findById(id));
    App.check(p.status==DecisionStatus.PENDING,"Yêu cầu đã được giải quyết");
    p.status=b.approve()?DecisionStatus.APPROVED:DecisionStatus.REJECTED;p.decidedBy=app.current.user();p.decidedAt=Instant.now();p.decisionNote=b.note();
    app.audit("PERSONNEL_DECISION","personnel",id,p.status.name());return App.m("id",id,"status",p.status);
  }
  @GetMapping("/temporary-grants") public List<Map<String,Object>> temporaryGrants(){
    app.current.require(Role.DIRECTOR,Role.VTTB_HEAD);
    return grants.findAll().stream().map(g->App.m("id",g.id,"employee",g.employee.fullName,"room",g.room.name,"shift",g.shift.name,"startsAt",g.startsAt,"endsAt",g.endsAt,"grantedBy",g.grantedBy.fullName)).toList();
  }
  @GetMapping("/temporary-grant-requests") public List<Map<String,Object>> temporaryRequests(){
    return grantRequests.findAll().stream().filter(g->app.current.is(Role.VTTB_HEAD,Role.DIRECTOR)||g.employee.id.equals(app.current.user().id))
      .map(g->App.m("id",g.id,"employee",g.employee.fullName,"room",g.room.name,"shift",g.shift.name,"roomId",g.room.id,"status",g.status,"startsAt",g.startsAt,"endsAt",g.endsAt,"reason",g.reason)).toList();
  }
  @PostMapping("/temporary-grant-requests") @Transactional public Map<String,Object> temporaryRequest(@Valid @RequestBody GrantRequestBody b){
    app.current.require(Role.CLINIC_STAFF);
    TemporaryGrantRequest g=new TemporaryGrantRequest();g.employee=app.current.user();g.room=App.found(rooms.findById(b.roomId()));g.shift=App.found(shifts.findById(b.shiftId()));
    App.check(!b.endDate().isBefore(b.startDate()),"Ngày kết thúc trước ngày bắt đầu");
    g.startsAt=ShiftIntervals.start(b.startDate(),g.shift);
    g.endsAt=ShiftIntervals.finish(b.endDate(),g.shift);g.reason=b.reason();
    App.check(g.endsAt.isAfter(g.startsAt)&&g.startsAt.isAfter(Instant.now()),
      "Ca đầu tiên phải ở tương lai; ngày bắt đầu và kết thúc phải hợp lệ");
    grantRequests.save(g);app.audit("REQUEST_TEMP_GRANT","grant_request",g.id,g.room.code);return App.m("id",g.id,"status",g.status);
  }
  @PostMapping("/temporary-grant-requests/{id}/decision") @Transactional public Map<String,Object> temporaryDecision(@PathVariable Long id,@RequestBody DecisionBody b){
    app.current.require(Role.VTTB_HEAD);TemporaryGrantRequest request=App.found(grantRequests.findById(id));
    App.check(request.status==DecisionStatus.PENDING,"Đã xét duyệt");
    request.status=b.approve()?DecisionStatus.APPROVED:DecisionStatus.REJECTED;request.decidedBy=app.current.user();request.decidedAt=Instant.now();
    if(b.approve()){
      App.check(request.endsAt.isAfter(Instant.now()),"Yêu cầu đã hết hạn");
      TemporaryGrant g=new TemporaryGrant();g.employee=request.employee;g.room=request.room;g.shift=request.shift;
      g.startsAt=request.startsAt;g.endsAt=request.endsAt;g.reason=request.reason;g.grantedBy=app.current.user();g.requestedBy=request.employee;grants.save(g);
    }
    app.audit("DECIDE_TEMP_GRANT","grant_request",id,request.status.name());return App.m("id",id,"status",request.status);
  }
}
