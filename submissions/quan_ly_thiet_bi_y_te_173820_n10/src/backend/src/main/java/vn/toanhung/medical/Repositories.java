package vn.toanhung.medical;

import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import java.time.*;
import java.util.*;

interface Users extends JpaRepository<UserAccount,Long> {
  Optional<UserAccount> findByCode(String code);
  // Serialize assignment checks for the same employee (prevents concurrent overlapping shifts).
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select u from UserAccount u where u.id=:id")
  Optional<UserAccount> locked(@Param("id") Long id);
  long countByRole(Role role);
  // CCCD is profile data. Updating it must not rotate a user's login token/version.
  @Modifying
  @Query(value="UPDATE users SET identity_cipher = :cipher WHERE id = :id",nativeQuery=true)
  int updateIdentityCipherWithoutVersion(@Param("id") Long id,@Param("cipher") String cipher);
  // Contact data belongs to the profile, not the login. Keep JWT version unchanged.
  @Modifying
  @Query(value="UPDATE users SET phone_number = :phone, email = :email WHERE id = :id",nativeQuery=true)
  int updateOwnContactWithoutVersion(@Param("id") Long id,@Param("phone") String phone,@Param("email") String email);
  // Updating gender is a profile edit, not a credential/role change. Preserve
  // authentication version so a Head editing their own profile is not logged out.
  @Modifying
  @Query(value="UPDATE users SET gender = :gender WHERE id = :id",nativeQuery=true)
  int updateGenderWithoutVersion(@Param("id") Long id,@Param("gender") String gender);
  // A photo change must not increment the @Version used to invalidate authentication tokens.
  @Modifying
  @Query(value="UPDATE users SET avatar_version = avatar_version + 1 WHERE id = :id",nativeQuery=true)
  int bumpAvatarVersion(@Param("id") Long id);
}
interface Rooms extends JpaRepository<Room,Long> { boolean existsByCode(String code); }
interface Shifts extends JpaRepository<Shift,Long> { boolean existsByCode(String code); }
interface Assignments extends JpaRepository<RoomAssignment,Long> {
  List<RoomAssignment> findByEmployeeId(Long userId);
  @Query("select a from RoomAssignment a where a.employee.id=:uid and a.fromDate<=:date and (a.toDate is null or a.toDate>=:date)")
  List<RoomAssignment> current(@Param("uid") Long uid,@Param("date") LocalDate date);
}
interface Grants extends JpaRepository<TemporaryGrant,Long> {
  @Query("select g from TemporaryGrant g where g.employee.id=:uid and g.startsAt<=:now and g.endsAt>:now")
  List<TemporaryGrant> active(@Param("uid") Long uid,@Param("now") Instant now);
}
interface PersonnelRequests extends JpaRepository<PersonnelRequest,Long> {}
interface ReceivingChecks extends JpaRepository<ReceivingCheck,Long> { boolean existsByReferenceCode(String referenceCode); }
interface Devices extends JpaRepository<Device,Long> { boolean existsByCode(String code); }
interface DeviceEvents extends JpaRepository<DeviceEvent,Long> { List<DeviceEvent> findByDeviceIdOrderByOccurredAtDesc(Long id); }
interface Attachments extends JpaRepository<Attachment,Long> { List<Attachment> findByDeviceId(Long id); }
interface SupplyItems extends JpaRepository<SupplyItem,Long> { boolean existsByCode(String code); }
interface SupplyLots extends JpaRepository<SupplyLot,Long> {
  Optional<SupplyLot> findByItemIdAndLotCode(Long itemId,String lotCode);
  List<SupplyLot> findByItemIdOrderByExpiryDateAsc(Long itemId);
}
interface StockBalances extends JpaRepository<StockBalance,Long> {
  Optional<StockBalance> findByLotIdAndLocationKey(Long lotId,String key);
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select b from StockBalance b where b.lot.id=:lot and b.locationKey=:key")
  Optional<StockBalance> locked(@Param("lot") Long lot,@Param("key") String key);
  List<StockBalance> findByLocationKey(String key);
}
interface StockMovements extends JpaRepository<StockMovement,Long> {
  @Query("select coalesce(sum(m.quantity),0) from StockMovement m where m.type='RECEIVE' and m.reference=:reference")
  Long receivedFor(@Param("reference") String reference);
}
interface MaterialRequests extends JpaRepository<MaterialRequest,Long> {}
interface RequestAllocations extends JpaRepository<RequestAllocation,Long> { List<RequestAllocation> findByMaterialRequestId(Long id); }
interface UsageRecords extends JpaRepository<UsageRecord,Long> {
  Optional<UsageRecord> findByRoomIdAndShiftIdAndWorkDateAndLotId(Long room,Long shift,LocalDate date,Long lot);
  List<UsageRecord> findByRoomIdOrderByWorkDateDesc(Long room);
}
interface UsageCorrections extends JpaRepository<UsageCorrection,Long> {}
interface RepairTickets extends JpaRepository<RepairTicket,Long> {
  List<RepairTicket> findByDeviceId(Long deviceId);
}
interface ServiceTasks extends JpaRepository<ServiceTask,Long> {}
interface AuditLogs extends JpaRepository<AuditLog,Long> {
  org.springframework.data.domain.Page<AuditLog> findByOccurredAtGreaterThanEqualAndOccurredAtLessThan(
    java.time.Instant fromInclusive,java.time.Instant toExclusive,org.springframework.data.domain.Pageable pageable);
}
interface TemporaryGrantRequests extends JpaRepository<TemporaryGrantRequest,Long> {}

interface UserAvatars extends org.springframework.data.jpa.repository.JpaRepository<UserAvatar,Long> {}
