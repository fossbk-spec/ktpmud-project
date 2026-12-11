package vn.toanhung.medical;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.*;

// Entities are deliberately package-private; API returns explicit DTO maps, never raw JPA objects.
enum Role { DIRECTOR, ACCOUNTANT, VTTB_HEAD, VTTB_STAFF, TECHNICIAN, CLINIC_STAFF }
enum Gender { MALE, FEMALE, OTHER, UNDISCLOSED }
enum DeviceStatus { IN_STOCK, IN_USE, BROKEN, IN_REPAIR, OUT_OF_SERVICE }
enum RequestStatus { NEW, PROPOSED, APPROVED, ISSUED, PARTIAL_RECEIVED, RECEIVED, REJECTED }
enum RepairStatus { NEW, ASSESSED, APPROVED, ASSIGNED, IN_PROGRESS, WAITING_CONFIRM, COMPLETED, REJECTED }
enum ServiceKind { MAINTENANCE, INSPECTION }
enum PersonnelKind { HIRE, EXIT }
enum ReceivingKind { DEVICE, SUPPLY }
enum DecisionStatus { PENDING, APPROVED, REJECTED }


@Entity @Table(name="users", uniqueConstraints=@UniqueConstraint(columnNames="code"))
class UserAccount {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @Column(nullable=false,updatable=false,length=40) String code;
  @Column(nullable=false) String fullName;
  String professionalTitle;
  @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) Gender gender=Gender.UNDISCLOSED;
  @Enumerated(EnumType.STRING) @Column(nullable=false,length=24) Role role;
  @Column(nullable=false) String passwordHash;
  @Column(length=512) String identityCipher;
  @Column(name="phone_number",length=20) String phoneNumber;
  @Column(name="email",length=254) String email;
  boolean enabled=true;
  boolean mustChangePassword=true;
  boolean canExportAssigned=false;
  @Column(nullable=false) long avatarVersion=0;
  @Column(nullable=false) Instant createdAt=Instant.now();
  @Version long version;
}

@Entity @Table(name="user_avatars")
class UserAvatar {
  @Id @Column(name="user_id") Long userId;
  @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.VARBINARY)
  @Column(name="image_data",nullable=false,columnDefinition="bytea") byte[] imageData;
  @Column(name="media_type",nullable=false,length=32) String mediaType;
  @Column(name="updated_at",nullable=false) Instant updatedAt=Instant.now();
}

@Entity @Table(name="rooms", uniqueConstraints=@UniqueConstraint(columnNames="code"))
class Room {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @Column(nullable=false,updatable=false,length=40) String code;
  @Column(nullable=false) String name;
  String area;
  boolean active=true;
}

@Entity @Table(name="shifts", uniqueConstraints=@UniqueConstraint(columnNames="code"))
class Shift {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @Column(nullable=false,updatable=false,length=30) String code;
  @Column(nullable=false) String name;
  @Column(nullable=false) LocalTime startsAt;
  @Column(nullable=false) LocalTime endsAt;
}

@Entity @Table(name="room_assignments")
class RoomAssignment {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @ManyToOne(optional=false) UserAccount employee;
  @ManyToOne(optional=false) Room room;
  @ManyToOne(optional=false) Shift shift;
  @Column(nullable=false) LocalDate fromDate;
  LocalDate toDate;
  @ManyToOne(optional=false) UserAccount assignedBy;
}

@Entity @Table(name="temporary_grants")
class TemporaryGrant {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @ManyToOne(optional=false) UserAccount employee;
  @ManyToOne(optional=false) Room room;
  @ManyToOne(optional=false) Shift shift;
  @Column(nullable=false) Instant startsAt;
  @Column(nullable=false) Instant endsAt;
  @ManyToOne(optional=false) UserAccount grantedBy;
  @ManyToOne UserAccount requestedBy;
  String reason;
}

@Entity @Table(name="personnel_requests")
class PersonnelRequest {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @Enumerated(EnumType.STRING) @Column(nullable=false) PersonnelKind kind;
  @Enumerated(EnumType.STRING) @Column(nullable=false) DecisionStatus status=DecisionStatus.PENDING;
  @Column(nullable=false) String employeeCode;
  String proposedName;
  String title;
  @Enumerated(EnumType.STRING) Role proposedRole;
  @Enumerated(EnumType.STRING) Gender proposedGender;
  @ManyToOne UserAccount targetUser;
  @ManyToOne(optional=false) UserAccount requestedBy;
  @ManyToOne UserAccount decidedBy;
  @Column(nullable=false) Instant requestedAt=Instant.now();
  Instant decidedAt;
  String reason;
  String decisionNote;
  boolean consumed=false;
}

@Entity @Table(name="receiving_checks", uniqueConstraints=@UniqueConstraint(columnNames="reference_code"))
class ReceivingCheck {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @Column(name="reference_code",nullable=false,unique=true) String referenceCode;
  @Column(nullable=false) String summary;
  @Enumerated(EnumType.STRING) @Column(nullable=false) ReceivingKind kind;
  @Column(nullable=false) int quantity;
  @Column(nullable=false) long allocatedQty=0;
  @Version long version;
  BigDecimal totalCost;
  @ManyToOne(optional=false) UserAccount verifiedBy;
  @Column(nullable=false) Instant verifiedAt=Instant.now();
}

@Entity @Table(name="devices", uniqueConstraints=@UniqueConstraint(columnNames="code"))
class Device {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @Column(nullable=false,updatable=false,length=60) String code;
  @Column(nullable=false) String name;
  String maker;
  String model;
  String serialNumber;
  LocalDate receivedDate;
  LocalDate commissionedDate;
  LocalDate warrantyUntil;
  BigDecimal purchaseCost;
  @Enumerated(EnumType.STRING) @Column(nullable=false) DeviceStatus status=DeviceStatus.IN_STOCK;
  @ManyToOne Room room;
  @ManyToOne ReceivingCheck receivingCheck;
  Integer maintenanceEveryDays;
  LocalDate nextMaintenanceDate;
  Integer inspectionEveryDays;
  LocalDate nextInspectionDate;
  @Column(nullable=false) Instant createdAt=Instant.now();
  @Version long version;
}

@Entity @Table(name="device_events")
class DeviceEvent {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @ManyToOne(optional=false) Device device;
  @Column(nullable=false) String action;
  @ManyToOne Room fromRoom;
  @ManyToOne Room toRoom;
  @ManyToOne(optional=false) UserAccount actor;
  @Column(nullable=false) Instant occurredAt=Instant.now();
  @Column(columnDefinition="text") String detail;
}

@Entity @Table(name="attachments")
class Attachment {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @ManyToOne(optional=false) Device device;
  @ManyToOne RepairTicket repairTicket;
  @ManyToOne ServiceTask serviceTask;
  @Column(nullable=false) String originalName;
  @Column(nullable=false) String storageName;
  @Column(nullable=false) String mediaType;
  @Column(nullable=false) long byteSize;
  @ManyToOne(optional=false) UserAccount uploadedBy;
  @Column(nullable=false) Instant uploadedAt=Instant.now();
}

@Entity @Table(name="supply_items", uniqueConstraints=@UniqueConstraint(columnNames="code"))
class SupplyItem {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @Column(nullable=false,updatable=false,length=50) String code;
  @Column(nullable=false) String name;
  @Column(nullable=false) String unit;
  boolean active=true;
}

@Entity @Table(name="supply_lots", uniqueConstraints=@UniqueConstraint(columnNames={"item_id","lot_code"}))
class SupplyLot {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @ManyToOne(optional=false) @JoinColumn(name="item_id") SupplyItem item;
  @Column(name="lot_code",nullable=false) String lotCode;
  @Column(nullable=false) LocalDate receivedDate;
  LocalDate expiryDate;
  @ManyToOne ReceivingCheck receivingCheck;
}

@Entity @Table(name="stock_balances", uniqueConstraints=@UniqueConstraint(columnNames={"lot_id","location_key"}))
class StockBalance {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @ManyToOne(optional=false) @JoinColumn(name="lot_id") SupplyLot lot;
  @Column(name="location_key",nullable=false) String locationKey;
  @Column(nullable=false) long quantity=0;
  @Version long version;
}

@Entity @Table(name="stock_movements")
class StockMovement {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @ManyToOne(optional=false) SupplyLot lot;
  @Column(nullable=false) String fromKey;
  @Column(nullable=false) String toKey;
  @Column(nullable=false) long quantity;
  @Column(nullable=false) String type;
  @Column(nullable=false) Instant occurredAt=Instant.now();
  @ManyToOne(optional=false) UserAccount actor;
  String reference;
}

@Entity @Table(name="material_requests")
class MaterialRequest {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @ManyToOne(optional=false) Room room;
  @ManyToOne(optional=false) SupplyItem item;
  @ManyToOne(optional=false) UserAccount requestedBy;
  @Column(nullable=false) long requestedQty;
  long proposedQty;
  long approvedQty;
  long issuedQty;
  long receivedQty;
  @Enumerated(EnumType.STRING) @Column(nullable=false) RequestStatus status=RequestStatus.NEW;
  @Column(nullable=false) Instant createdAt=Instant.now();
  @Version long version;
  String note;
  @ManyToOne UserAccount approvedBy;
  Instant approvedAt;
}

@Entity @Table(name="request_allocations", uniqueConstraints=@UniqueConstraint(columnNames={"material_request_id","lot_id"}))
class RequestAllocation {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @ManyToOne(optional=false) @JoinColumn(name="material_request_id") MaterialRequest materialRequest;
  @ManyToOne(optional=false) @JoinColumn(name="lot_id") SupplyLot lot;
  long proposedQty;
  long issuedQty;
  long receivedQty;
}

@Entity @Table(name="usage_records", uniqueConstraints=@UniqueConstraint(columnNames={"room_id","shift_id","work_date","lot_id"}))
class UsageRecord {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @ManyToOne(optional=false) Room room;
  @ManyToOne(optional=false) Shift shift;
  @Column(name="work_date",nullable=false) LocalDate workDate;
  @ManyToOne(optional=false) SupplyLot lot;
  @Column(nullable=false) long quantity;
  Long countedRemaining;
  Long expectedRemaining;
  Long variance;
  @ManyToOne(optional=false) UserAccount updatedBy;
  @Column(nullable=false) Instant updatedAt=Instant.now();
  @Version long version;
}

@Entity @Table(name="usage_corrections")
class UsageCorrection {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @ManyToOne(optional=false) UsageRecord usage;
  @Column(nullable=false) long previousQty;
  @Column(nullable=false) long proposedQty;
  @Column(nullable=false) String reason;
  @Enumerated(EnumType.STRING) @Column(nullable=false) DecisionStatus status=DecisionStatus.PENDING;
  @ManyToOne(optional=false) UserAccount requestedBy;
  @ManyToOne UserAccount decidedBy;
  @Column(nullable=false) Instant requestedAt=Instant.now();
  Instant decidedAt;
}

@Entity @Table(name="repair_tickets")
class RepairTicket {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @ManyToOne(optional=false) Device device;
  @ManyToOne(optional=false) Room room;
  @ManyToOne(optional=false) UserAccount reportedBy;
  @Column(nullable=false,columnDefinition="text") String description;
  boolean urgent=false;
  @ManyToOne UserAccount urgentBy;
  Instant urgentAt;
  @Column(nullable=false) Instant createdAt=Instant.now();
  @Enumerated(EnumType.STRING) @Column(nullable=false) RepairStatus status=RepairStatus.NEW;
  String proposal;
  @ManyToOne Device replacementDevice;
  @ManyToOne UserAccount approvedBy;
  @ManyToOne UserAccount assignedTo;
  @Column(columnDefinition="text") String workNotes;
  @Column(columnDefinition="text") String result;
  @ManyToOne UserAccount confirmedBy;
  Instant completedAt;
  @Version long version;
}

@Entity @Table(name="service_tasks")
class ServiceTask {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @ManyToOne(optional=false) Device device;
  @Enumerated(EnumType.STRING) @Column(nullable=false) ServiceKind kind;
  @ManyToOne(optional=false) UserAccount assignedTo;
  @Column(nullable=false) LocalDate dueDate;
  @Column(nullable=false) String status="OPEN";
  LocalDate performedDate;
  @Column(columnDefinition="text") String notes;
  @Column(columnDefinition="text") String result;
  @ManyToOne UserAccount completedBy;
  @Version long version;
}

@Entity @Table(name="audit_logs")
class AuditLog {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @ManyToOne UserAccount actor;
  @Column(nullable=false) String action;
  @Column(nullable=false) String entityType;
  String entityId;
  @Column(nullable=false) Instant occurredAt=Instant.now();
  @Column(columnDefinition="text") String detail;
}

@Entity @Table(name="temporary_grant_requests")
class TemporaryGrantRequest {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
  @ManyToOne(optional=false) UserAccount employee;
  @ManyToOne(optional=false) Room room;
  @ManyToOne(optional=false) Shift shift;
  @Column(nullable=false) Instant startsAt;
  @Column(nullable=false) Instant endsAt;
  @Column(nullable=false) String reason;
  @Enumerated(EnumType.STRING) @Column(nullable=false) DecisionStatus status=DecisionStatus.PENDING;
  @ManyToOne UserAccount decidedBy;
  Instant decidedAt;
  @Version long version;
}
