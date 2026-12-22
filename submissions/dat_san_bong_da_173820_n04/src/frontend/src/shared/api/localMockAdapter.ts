import type {
  AxiosAdapter,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { AxiosError, AxiosHeaders } from "axios";
import { getTokenFromStorage } from "@/shared/utils/tokenStorage";
import { isSlotInPast } from "@/shared/utils/vietnamTime";

const DB_STORAGE_KEY = "soccer_booker_static_db_v1";
const DB_VERSION = 1;

interface StoredUser {
  id: number;
  username: string;
  email: string;
  phoneNumber: string;
  password: string;
  role: "CLIENT" | "PITCH_OWNER";
  walletBalance?: number;
  createdAt: string;
}

interface StoredVenue {
  id: number;
  ownerUserId: number;
  name: string;
  address: string;
  district: string;
  province: string;
  description: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
  openTime: string;
  closeTime: string;
  isActive: boolean;
}

interface SlotPriceConfig {
  slotNumber: number;
  weekdayPrice: number;
  weekendPrice: number;
}

interface StoredPitch {
  id: number;
  venueId: number;
  name: string;
  pitchType: "SAN_5" | "SAN_7" | "SAN_11";
  isActive: boolean;
  depositAmount: number;
  slotPrices: SlotPriceConfig[];
}

interface StoredTimeSlot {
  timeSlotId: number;
  slotNumber: number;
  slotName: string;
  startTime: string;
  endTime: string;
}

interface StoredBookingAddOn {
  id: number;
  serviceId: number;
  serviceName: string;
  name: string;
  unit: string;
  price: number;
  quantity: number;
  totalPrice: number;
}

interface StoredBooking {
  id: number;
  bookingCode: string;
  userId: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  pitchId: number;
  bookingDate: string;
  timeSlotId: number;
  pitchPrice?: number;
  addOns?: StoredBookingAddOn[];
  totalPrice: number;
  depositAmount: number;
  status: string;
  expiresAt: string | null;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  transferInstruction: string;
  reportedAmount: number | null;
  depositReportStatus: string | null;
  clientMessage: string | null;
  adminNote: string | null;
  reviewed: boolean;
  createdAt: string;
  updatedAt: string;
}

interface StoredReview {
  review_id: number;
  booking_id: number;
  pitch_id: number;
  client_user_id: number;
  client_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

interface StoredComment {
  comment_id: number;
  target_type: string;
  target_id: number;
  author_user_id: number;
  author_name: string;
  content: string;
  created_at: string;
}

interface StoredService {
  id: number;
  venueId: number;
  name: string;
  description: string | null;
  price: number;
  unit: string;
  status: "ACTIVE" | "INACTIVE";
}

interface StoredActivityLog {
  id: number;
  userId: number | null;
  userName: string;
  actionType: string;
  targetType: string;
  targetId: string;
  description: string | null;
  oldValue: string | null;
  newValue: string | null;
  createdAt: string;
}

interface StoredNotification {
  id: number;
  userId: number | null;
  type: string;
  title: string;
  message: string;
  targetType: string | null;
  targetId: string | null;
  read: boolean;
  createdAt: string;
  readAt: string | null;
}

interface StoredSlotBlock {
  pitchId: number;
  blockDate: string;
  timeSlotId: number;
  reason: string;
}

export type MatchPostTeamSize = "5v5" | "7v7" | "11v11";
export type MatchPostSkillLevel = "FUN" | "AVERAGE" | "GOOD" | "HARD";
export type MatchPostCostSplit = "50_50" | "60_40" | "70_30" | "LOSER_PAYS" | "NEGOTIABLE";
export type MatchPostStatus = "OPEN" | "MATCHED" | "CLOSED";

export interface StoredMatchPostComment {
  id: number;
  authorUserId: number;
  authorName: string;
  contactPhone?: string;
  message: string;
  createdAt: string;
}

export interface StoredMatchPost {
  id: number;
  authorUserId: number;
  authorName: string;
  teamName: string;
  teamSize: MatchPostTeamSize;
  venueId: number | null;
  venueName: string;
  hasBookedPitch: boolean;
  matchDate: string;
  timeRange: string;
  skillLevel: MatchPostSkillLevel;
  costSplit: MatchPostCostSplit;
  contactPhone: string;
  caption: string;
  status: MatchPostStatus;
  comments: StoredMatchPostComment[];
  createdAt: string;
  updatedAt: string;
}

interface StaticDatabase {
  version: number;
  seq: {
    user: number;
    venue: number;
    pitch: number;
    booking: number;
    review: number;
    comment: number;
    service: number;
    log: number;
    notification: number;
    matchPost: number;
    matchPostComment: number;
  };
  users: StoredUser[];
  timeSlots: StoredTimeSlot[];
  venues: StoredVenue[];
  pitches: StoredPitch[];
  bookings: StoredBooking[];
  reviews: StoredReview[];
  comments: StoredComment[];
  services: StoredService[];
  slotBlocks: StoredSlotBlock[];
  activityLogs: StoredActivityLog[];
  notifications: StoredNotification[];
  matchPosts: StoredMatchPost[];
}

const DEFAULT_TIME_SLOTS: StoredTimeSlot[] = [
  { timeSlotId: 1, slotNumber: 1, slotName: "Ca Sáng 1", startTime: "06:00", endTime: "07:30" },
  { timeSlotId: 2, slotNumber: 2, slotName: "Ca Sáng 2", startTime: "07:30", endTime: "09:00" },
  { timeSlotId: 3, slotNumber: 3, slotName: "Ca Chiều", startTime: "16:00", endTime: "17:30" },
  { timeSlotId: 4, slotNumber: 4, slotName: "Ca Vàng 1", startTime: "17:30", endTime: "19:00" },
  { timeSlotId: 5, slotNumber: 5, slotName: "Ca Vàng 2", startTime: "19:00", endTime: "20:30" },
  { timeSlotId: 6, slotNumber: 6, slotName: "Ca Tối Muộn", startTime: "20:30", endTime: "22:00" },
];

function makeSlotPrices(base5Or7: "5" | "7" | "11"): SlotPriceConfig[] {
  if (base5Or7 === "11") {
    return [
      { slotNumber: 1, weekdayPrice: 900000, weekendPrice: 1100000 },
      { slotNumber: 2, weekdayPrice: 1000000, weekendPrice: 1200000 },
      { slotNumber: 3, weekdayPrice: 1400000, weekendPrice: 1600000 },
      { slotNumber: 4, weekdayPrice: 1800000, weekendPrice: 2000000 },
      { slotNumber: 5, weekdayPrice: 1800000, weekendPrice: 2000000 },
      { slotNumber: 6, weekdayPrice: 1300000, weekendPrice: 1500000 },
    ];
  }
  if (base5Or7 === "5") {
    return [
      { slotNumber: 1, weekdayPrice: 250000, weekendPrice: 300000 },
      { slotNumber: 2, weekdayPrice: 280000, weekendPrice: 350000 },
      { slotNumber: 3, weekdayPrice: 400000, weekendPrice: 450000 },
      { slotNumber: 4, weekdayPrice: 550000, weekendPrice: 650000 },
      { slotNumber: 5, weekdayPrice: 550000, weekendPrice: 650000 },
      { slotNumber: 6, weekdayPrice: 350000, weekendPrice: 400000 },
    ];
  }
  return [
    { slotNumber: 1, weekdayPrice: 300000, weekendPrice: 380000 },
    { slotNumber: 2, weekdayPrice: 350000, weekendPrice: 420000 },
    { slotNumber: 3, weekdayPrice: 550000, weekendPrice: 650000 },
    { slotNumber: 4, weekdayPrice: 750000, weekendPrice: 850000 },
    { slotNumber: 5, weekdayPrice: 750000, weekendPrice: 850000 },
    { slotNumber: 6, weekdayPrice: 450000, weekendPrice: 550000 },
  ];
}

function normalizeViText(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

const VN_PHONE_REGEX = /^0[35789]\d{8}$/;
const VALID_TEAM_SIZES: MatchPostTeamSize[] = ["5v5", "7v7", "11v11"];
const VALID_SKILL_LEVELS: MatchPostSkillLevel[] = ["FUN", "AVERAGE", "GOOD", "HARD"];
const VALID_COST_SPLITS: MatchPostCostSplit[] = ["50_50", "60_40", "70_30", "LOSER_PAYS", "NEGOTIABLE"];
const VALID_MATCH_STATUSES: MatchPostStatus[] = ["OPEN", "MATCHED", "CLOSED"];

function getLocalTodayStr(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createDefaultMatchPosts(today: string, nowIso: string): StoredMatchPost[] {
  const tomorrow = getLocalTodayStr(new Date(Date.now() + 24 * 3600 * 1000));
  const twoDaysLater = getLocalTodayStr(new Date(Date.now() + 2 * 24 * 3600 * 1000));
  return [
    {
      id: 1,
      authorUserId: 2,
      authorName: "Đội Giao Lưu Bách Khoa",
      teamName: "Đội Giao Lưu Bách Khoa",
      teamSize: "7v7",
      venueId: 1,
      venueName: "Cụm Sân Bóng Đá Bách Khoa",
      hasBookedPitch: true,
      matchDate: today,
      timeRange: "17:30 - 19:00",
      skillLevel: "AVERAGE",
      costSplit: "50_50",
      contactPhone: "0900000101",
      caption:
        "Tối nay 17h30 team mình đã chốt sân 7A Bách Khoa, cần tìm 1 đối mềm trung bình giao lưu vui vẻ, đá sạch không vào bóng thô bạo. Anh em nào rảnh alo hoặc comment nhận kèo nhé!",
      status: "OPEN",
      comments: [
        {
          id: 1,
          authorUserId: 1,
          authorName: "Thành viên 173820_n04_tv1",
          contactPhone: "0900000109",
          message: "Bên mình đủ 7 người trình trung bình, giữ kèo giúp mình nhé!",
          createdAt: nowIso,
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 2,
      authorUserId: 1,
      authorName: "CLB Phủi Cầu Giấy",
      teamName: "CLB Phủi Cầu Giấy",
      teamSize: "7v7",
      venueId: 3,
      venueName: "Sân Bóng Thành Phát",
      hasBookedPitch: true,
      matchDate: tomorrow,
      timeRange: "19:00 - 20:30",
      skillLevel: "GOOD",
      costSplit: "60_40",
      contactPhone: "0900000102",
      caption:
        "Tìm đối trình Khá đá sân Thành Phát Hoàng Minh Giám tối mai. Team mình anh em văn phòng rèn thể lực, chia sân 60/40 hoặc thỏa thuận thêm nước uống.",
      status: "OPEN",
      comments: [],
      createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    },
    {
      id: 3,
      authorUserId: 2,
      authorName: "Đội Bóng Công Nghệ 04",
      teamName: "Đội Bóng Công Nghệ 04",
      teamSize: "5v5",
      venueId: 4,
      venueName: "Sân Bóng Đông Đô",
      hasBookedPitch: false,
      matchDate: tomorrow,
      timeRange: "20:30 - 22:00",
      skillLevel: "FUN",
      costSplit: "50_50",
      contactPhone: "0900000103",
      caption:
        "Nhóm sinh viên 5 người cần tìm đối đá sân 5 khu Cầu Giấy (Đông Đô hoặc lân cận). Chưa đặt sân, có đối chốt là tụi mình bấm đặt sân ngay!",
      status: "OPEN",
      comments: [],
      createdAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    },
    {
      id: 4,
      authorUserId: 1,
      authorName: "Team Giao Hữu Mỹ Đình",
      teamName: "Team Giao Hữu Mỹ Đình",
      teamSize: "11v11",
      venueId: 5,
      venueName: "Sân Bóng Đại học Thủy Lợi",
      hasBookedPitch: true,
      matchDate: twoDaysLater,
      timeRange: "16:00 - 17:30",
      skillLevel: "HARD",
      costSplit: "70_30",
      contactPhone: "0900000104",
      caption:
        "Kèo 11 người sân Thủy Lợi chiều cuối tuần chuẩn bị giải phong trào. Cần đối cứng có tổ chức, chia 70/30 hoặc thua trả nước.",
      status: "OPEN",
      comments: [
        {
          id: 2,
          authorUserId: 2,
          authorName: "FC Sinh Viên Đống Đa",
          contactPhone: "0900000105",
          message: "Team mình đang tập 11 người, xin phép ghép kèo thử sức ạ.",
          createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
        },
      ],
      createdAt: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    },
    {
      id: 5,
      authorUserId: 2,
      authorName: "FC Sinh Viên Đống Đa",
      teamName: "FC Sinh Viên Đống Đa",
      teamSize: "7v7",
      venueId: 6,
      venueName: "Sân Bóng 69 Hoàng Cầu",
      hasBookedPitch: true,
      matchDate: today,
      timeRange: "20:30 - 22:00",
      skillLevel: "AVERAGE",
      costSplit: "LOSER_PAYS",
      contactPhone: "0900000105",
      caption:
        "Kèo vui có thưởng cuối tuần tại 69 Hoàng Cầu, đã có sân 20h30. Đã chốt được đối rồi nhé anh em!",
      status: "MATCHED",
      comments: [
        {
          id: 3,
          authorUserId: 1,
          authorName: "Đội Bóng Khu Thanh Xuân",
          contactPhone: "0900000106",
          message: "Chốt kèo tối nay nhé bạn!",
          createdAt: new Date(Date.now() - 9 * 3600 * 1000).toISOString(),
        },
      ],
      createdAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 9 * 3600 * 1000).toISOString(),
    },
    {
      id: 6,
      authorUserId: 1,
      authorName: "Đội Bóng Khu Thanh Xuân",
      teamName: "Đội Bóng Khu Thanh Xuân",
      teamSize: "7v7",
      venueId: 7,
      venueName: "Sân Bóng Phòng Không - Không Quân",
      hasBookedPitch: false,
      matchDate: twoDaysLater,
      timeRange: "17:30 - 19:00",
      skillLevel: "GOOD",
      costSplit: "NEGOTIABLE",
      contactPhone: "0900000106",
      caption:
        "Tìm đối khu vực Lê Trọng Tấn - Thanh Xuân đá khung 17h30. Tiền sân thỏa thuận, ưu tiên đội đá giữ chân cho anh em đi làm.",
      status: "OPEN",
      comments: [],
      createdAt: new Date(Date.now() - 16 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 16 * 3600 * 1000).toISOString(),
    },
  ];
}

function createInitialDb(): StaticDatabase {
  const today = getLocalTodayStr();
  const nowIso = new Date().toISOString();
  const fourHoursLater = new Date(Date.now() + 4 * 3600 * 1000).toISOString();

  const venues: StoredVenue[] = [
    { id: 1, ownerUserId: 1, name: "Cụm Sân Bóng Đá Bách Khoa", address: "Số 1 Đại Cồ Việt, Bách Khoa, Hai Bà Trưng, Hà Nội", district: "Hai Bà Trưng", province: "Hà Nội", description: "Sân cỏ nhân tạo đạt chuẩn FIFA Quality, gần ký túc xá Bách Khoa.", latitude: 21.0052, longitude: 105.8431, imageUrl: "./Old_Trafford.jpg", openTime: "06:00", closeTime: "22:00", isActive: true },
    { id: 2, ownerUserId: 1, name: "Cụm Sân Thể Thao Mỹ Đình", address: "Đường Lê Đức Thọ, Mỹ Đình 2, Nam Từ Liêm, Hà Nội", district: "Nam Từ Liêm", province: "Hà Nội", description: "Khu phức hợp sân bóng rộng rãi, bãi đỗ ô tô miễn phí.", latitude: 21.0285, longitude: 105.7642, imageUrl: "./Old_Trafford.jpg", openTime: "06:00", closeTime: "22:00", isActive: true },
    { id: 3, ownerUserId: 1, name: "Sân Bóng Thành Phát", address: "Số 2 Hoàng Minh Giám, Trung Hòa, Cầu Giấy, Hà Nội", district: "Cầu Giấy", province: "Hà Nội", description: "Đối diện THPT Hà Nội - Amsterdam, hệ thống đèn LED chống chói.", latitude: 21.0044, longitude: 105.8005, imageUrl: "./Old_Trafford.jpg", openTime: "06:00", closeTime: "22:00", isActive: true },
    { id: 4, ownerUserId: 1, name: "Sân Bóng Đông Đô", address: "Lô D33 Trần Thái Tông, Dịch Vọng Hậu, Cầu Giấy, Hà Nội", district: "Cầu Giấy", province: "Hà Nội", description: "Mặt cỏ mới thay, có căng tin nước giải khát và phòng thay đồ.", latitude: 21.0319, longitude: 105.7889, imageUrl: "./Old_Trafford.jpg", openTime: "06:00", closeTime: "22:00", isActive: true },
    { id: 5, ownerUserId: 1, name: "Sân Bóng Đại học Thủy Lợi", address: "Ngõ 95 phố Chùa Bộc, Trung Liệt, Đống Đa, Hà Nội", district: "Đống Đa", province: "Hà Nội", description: "Sân truyền thống sinh viên Đống Đa, hỗ trợ ghép sân 11v11.", latitude: 21.0074, longitude: 105.8245, imageUrl: "./Old_Trafford.jpg", openTime: "06:00", closeTime: "22:00", isActive: true },
    { id: 6, ownerUserId: 3, name: "Sân Bóng 69 Hoàng Cầu", address: "Số 69 phố Hoàng Cầu mới, Ô Chợ Dừa, Đống Đa, Hà Nội", district: "Đống Đa", province: "Hà Nội", description: "Ngay cạnh hồ Hoàng Cầu, đi lại thuận tiện từ ga Cát Linh.", latitude: 21.0168, longitude: 105.8233, imageUrl: "./Old_Trafford.jpg", openTime: "06:00", closeTime: "22:00", isActive: true },
    { id: 7, ownerUserId: 3, name: "Sân Bóng Phòng Không - Không Quân", address: "Số 3 Lê Trọng Tấn, Khương Mai, Thanh Xuân, Hà Nội", district: "Thanh Xuân", province: "Hà Nội", description: "Khu liên hợp thể thao quân đội thoáng mát, thoát nước tốt.", latitude: 20.9965, longitude: 105.8295, imageUrl: "./Old_Trafford.jpg", openTime: "06:00", closeTime: "22:00", isActive: true },
    { id: 8, ownerUserId: 3, name: "Sân Bóng 99 Định Công Hạ", address: "Ngõ 99 Định Công Hạ, Định Công, Hoàng Mai, Hà Nội", district: "Hoàng Mai", province: "Hà Nội", description: "Giá sinh viên khu vực Hoàng Mai, cỏ êm, lưới cao.", latitude: 20.9802, longitude: 105.8338, imageUrl: "./Old_Trafford.jpg", openTime: "06:00", closeTime: "22:00", isActive: true },
    { id: 9, ownerUserId: 3, name: "Sân Bóng Phú Viên Long Biên", address: "Số 138 Phú Viên, Bồ Đề, Long Biên, Hà Nội", district: "Long Biên", province: "Hà Nội", description: "Gần cầu Chương Dương, không gian yên tĩnh, rộng rãi.", latitude: 21.0384, longitude: 105.8698, imageUrl: "./Old_Trafford.jpg", openTime: "06:00", closeTime: "22:00", isActive: true },
    { id: 10, ownerUserId: 3, name: "Sân Bóng C500 - Học viện An Ninh", address: "Đường 19/5, KĐT Văn Quán, Văn Quán, Hà Đông, Hà Nội", district: "Hà Đông", province: "Hà Nội", description: "Sân lớn khu vực Hà Đông, có khán đài và bãi gửi xe.", latitude: 20.9792, longitude: 105.7897, imageUrl: "./Old_Trafford.jpg", openTime: "06:00", closeTime: "22:00", isActive: true },
  ];

  const pitches: StoredPitch[] = [
    { id: 1, venueId: 1, name: "Sân 7A - Cỏ FIFA", pitchType: "SAN_7", isActive: true, depositAmount: 300000, slotPrices: makeSlotPrices("7") },
    { id: 2, venueId: 1, name: "Sân 5A - Mini", pitchType: "SAN_5", isActive: true, depositAmount: 200000, slotPrices: makeSlotPrices("5") },
    { id: 3, venueId: 2, name: "Sân 7B - Mỹ Đình", pitchType: "SAN_7", isActive: true, depositAmount: 350000, slotPrices: makeSlotPrices("7") },
    { id: 4, venueId: 3, name: "Sân 7 Thành Phát 01", pitchType: "SAN_7", isActive: true, depositAmount: 300000, slotPrices: makeSlotPrices("7") },
    { id: 5, venueId: 3, name: "Sân 7 Thành Phát 02", pitchType: "SAN_7", isActive: true, depositAmount: 300000, slotPrices: makeSlotPrices("7") },
    { id: 6, venueId: 4, name: "Sân 7 Đông Đô A", pitchType: "SAN_7", isActive: true, depositAmount: 300000, slotPrices: makeSlotPrices("7") },
    { id: 7, venueId: 4, name: "Sân 5 Đông Đô B", pitchType: "SAN_5", isActive: true, depositAmount: 200000, slotPrices: makeSlotPrices("5") },
    { id: 8, venueId: 5, name: "Sân 7 Thủy Lợi 1", pitchType: "SAN_7", isActive: true, depositAmount: 300000, slotPrices: makeSlotPrices("7") },
    { id: 9, venueId: 5, name: "Sân 11 Thủy Lợi (Gộp)", pitchType: "SAN_11", isActive: true, depositAmount: 700000, slotPrices: makeSlotPrices("11") },
    { id: 10, venueId: 6, name: "Sân 7 Hoàng Cầu 1", pitchType: "SAN_7", isActive: true, depositAmount: 300000, slotPrices: makeSlotPrices("7") },
    { id: 11, venueId: 7, name: "Sân 7 PKKQ - Số 1", pitchType: "SAN_7", isActive: true, depositAmount: 300000, slotPrices: makeSlotPrices("7") },
    { id: 12, venueId: 7, name: "Sân 5 PKKQ - Số 2", pitchType: "SAN_5", isActive: true, depositAmount: 200000, slotPrices: makeSlotPrices("5") },
    { id: 13, venueId: 8, name: "Sân 7 Định Công 1", pitchType: "SAN_7", isActive: true, depositAmount: 250000, slotPrices: makeSlotPrices("7") },
    { id: 14, venueId: 9, name: "Sân 7 Phú Viên 01", pitchType: "SAN_7", isActive: true, depositAmount: 250000, slotPrices: makeSlotPrices("7") },
    { id: 15, venueId: 10, name: "Sân 7 C500 - Sân Chính", pitchType: "SAN_7", isActive: true, depositAmount: 300000, slotPrices: makeSlotPrices("7") },
  ];

  return {
    version: DB_VERSION,
    seq: { user: 6, venue: 11, pitch: 16, booking: 4, review: 3, comment: 3, service: 4, log: 4, notification: 3, matchPost: 7, matchPostComment: 4 },
    users: [
      { id: 1, username: "Chủ sân Demo Bách Khoa", email: "owner@soccerbooker.vn", phoneNumber: "0912345678", password: "Demo@123", role: "PITCH_OWNER", createdAt: "2026-10-01T08:00:00.000Z" },
      { id: 2, username: "Khách hàng Demo 1", email: "client@soccerbooker.vn", phoneNumber: "0987654321", password: "Demo@123", role: "CLIENT", createdAt: "2026-10-05T09:30:00.000Z" },
      { id: 3, username: "Chủ sân Demo Hoàng Mai", email: "owner2@soccerbooker.vn", phoneNumber: "0912345679", password: "Demo@123", role: "PITCH_OWNER", createdAt: "2026-10-02T08:00:00.000Z" },
      { id: 4, username: "Khách hàng Demo 2", email: "client2@soccerbooker.vn", phoneNumber: "0987654322", password: "Demo@123", role: "CLIENT", createdAt: "2026-10-06T09:30:00.000Z" },
      { id: 5, username: "Chủ sân Bóng đá Bách Khoa", email: "owner_bk@soccerbooker.vn", phoneNumber: "0912000001", password: "Demo@123", role: "PITCH_OWNER", createdAt: "2026-10-03T08:00:00.000Z" },
    ],
    timeSlots: DEFAULT_TIME_SLOTS,
    venues,
    pitches,
    bookings: [
      {
        id: 1,
        bookingCode: "SB-DEMO-0001",
        userId: 2,
        customerName: "Khách hàng Demo",
        customerPhone: "0987654321",
        customerEmail: "client@soccerbooker.vn",
        pitchId: 1,
        bookingDate: today,
        timeSlotId: 4,
        totalPrice: 750000,
        depositAmount: 300000,
        status: "CONFIRMED",
        expiresAt: null,
        bankName: "MB Bank",
        accountNumber: "0389999888",
        accountHolder: "CHU SAN DEMO SOCCER BOOKER",
        transferInstruction: "COC SB-DEMO-0001",
        reportedAmount: 300000,
        depositReportStatus: "CONFIRMED",
        clientMessage: "Đã chuyển khoản cọc qua Vietcombank",
        adminNote: "Đã nhận đủ tiền cọc",
        reviewed: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 2,
        bookingCode: "SB-DEMO-0002",
        userId: 2,
        customerName: "Khách hàng Demo",
        customerPhone: "0987654321",
        customerEmail: "client@soccerbooker.vn",
        pitchId: 4,
        bookingDate: today,
        timeSlotId: 5,
        totalPrice: 750000,
        depositAmount: 300000,
        status: "WAITING_FOR_DEPOSIT",
        expiresAt: fourHoursLater,
        bankName: "MB Bank",
        accountNumber: "0389999888",
        accountHolder: "CHU SAN DEMO SOCCER BOOKER",
        transferInstruction: "COC SB-DEMO-0002",
        reportedAmount: 300000,
        depositReportStatus: "REPORTED",
        clientMessage: "Đã chuyển khoản giữ ca 19:00",
        adminNote: null,
        reviewed: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 3,
        bookingCode: "SB-DEMO-0003",
        userId: 2,
        customerName: "Khách hàng Demo",
        customerPhone: "0987654321",
        customerEmail: "client@soccerbooker.vn",
        pitchId: 1,
        bookingDate: "2026-11-20",
        timeSlotId: 3,
        totalPrice: 550000,
        depositAmount: 300000,
        status: "COMPLETED",
        expiresAt: null,
        bankName: "MB Bank",
        accountNumber: "0389999888",
        accountHolder: "CHU SAN DEMO SOCCER BOOKER",
        transferInstruction: "COC SB-DEMO-0003",
        reportedAmount: 300000,
        depositReportStatus: "CONFIRMED",
        clientMessage: null,
        adminNote: "Đã thanh toán đủ tại sân",
        reviewed: true,
        createdAt: "2026-11-20T10:00:00.000Z",
        updatedAt: "2026-11-20T18:00:00.000Z",
      },
    ],
    reviews: [
      {
        review_id: 1,
        booking_id: 3,
        pitch_id: 1,
        client_user_id: 2,
        client_name: "Khách hàng Demo",
        rating: 5,
        comment: "Mặt cỏ FIFA rất êm, đèn sáng rõ, giữ chỗ nhanh.",
        created_at: "2026-11-20T19:30:00.000Z",
      },
      {
        review_id: 2,
        booking_id: 3,
        pitch_id: 4,
        client_user_id: 2,
        client_name: "Đội FC Sinh Viên",
        rating: 5,
        comment: "Sân Thành Phát đẹp, có nước mát và chỗ gửi xe thoải mái.",
        created_at: "2026-11-21T20:15:00.000Z",
      },
    ],
    comments: [
      {
        comment_id: 1,
        target_type: "PITCH",
        target_id: 1,
        author_user_id: 2,
        author_name: "Khách hàng Demo",
        content: "Sân Bách Khoa tối thứ 6 còn trống khung 19:00 không ạ?",
        created_at: "2026-11-24T09:00:00.000Z",
      },
      {
        comment_id: 2,
        target_type: "PITCH",
        target_id: 1,
        author_user_id: 1,
        author_name: "Chủ sân Demo Bách Khoa",
        content: "Bạn xem trực tiếp bảng giờ phía trên nhé, chọn ô Trống là đặt giữ chỗ 4 tiếng được ngay.",
        created_at: "2026-11-24T09:10:00.000Z",
      },
    ],
    services: [
      { id: 1, venueId: 1, name: "Nước suối / Trà đá (Bình)", description: "Thùng nước lạnh phục vụ tại sân", price: 30000, unit: "Bình", status: "ACTIVE" },
      { id: 2, venueId: 1, name: "Thuê áo pít + bóng thi đấu", description: "Bộ 14 áo chia đội và bóng số 5", price: 50000, unit: "Lượt", status: "ACTIVE" },
      { id: 3, venueId: 1, name: "Thuê trọng tài bắt trận", description: "Trọng tài điều hành 90 phút", price: 150000, unit: "Trận", status: "ACTIVE" },
    ],
    slotBlocks: [],
    activityLogs: [
      {
        id: 1,
        userId: 2,
        userName: "Khách hàng Demo",
        actionType: "CREATE_BOOKING",
        targetType: "BOOKING",
        targetId: "2",
        description: "Đặt giữ chỗ 4 giờ đơn SB-DEMO-0002",
        oldValue: null,
        newValue: "WAITING_FOR_DEPOSIT",
        createdAt: nowIso,
      },
      {
        id: 2,
        userId: 1,
        userName: "Chủ sân Demo Bách Khoa",
        actionType: "CONFIRM_DEPOSIT",
        targetType: "BOOKING",
        targetId: "1",
        description: "Xác nhận cọc đơn SB-DEMO-0001",
        oldValue: "WAITING_FOR_DEPOSIT",
        newValue: "CONFIRMED",
        createdAt: nowIso,
      },
      {
        id: 3,
        userId: 1,
        userName: "Chủ sân Demo Bách Khoa",
        actionType: "SETTLE_BOOKING",
        targetType: "BOOKING",
        targetId: "3",
        description: "Chốt hóa đơn hoàn tất đơn SB-DEMO-0003",
        oldValue: "CONFIRMED",
        newValue: "COMPLETED",
        createdAt: "2026-11-20T18:00:00.000Z",
      },
    ],
    notifications: [
      {
        id: 1,
        userId: 1,
        type: "DEPOSIT_REPORTED",
        title: "Khách báo đã chuyển khoản cọc",
        message: "Đơn SB-DEMO-0002 vừa gửi báo cáo chuyển cọc 300.000đ. Vui lòng kiểm tra và xác nhận.",
        targetType: "BOOKING",
        targetId: "2",
        read: false,
        createdAt: nowIso,
        readAt: null,
      },
      {
        id: 2,
        userId: 2,
        type: "BOOKING_CONFIRMED",
        title: "Đặt sân đã được xác nhận",
        message: "Đơn SB-DEMO-0001 tại Cụm Sân Bóng Đá Bách Khoa đã được chủ sân xác nhận cọc.",
        targetType: "BOOKING",
        targetId: "1",
        read: false,
        createdAt: nowIso,
        readAt: null,
      },
    ],
    matchPosts: createDefaultMatchPosts(today, nowIso),
  };
}

function loadDb(): StaticDatabase {
  try {
    const raw = window.localStorage.getItem(DB_STORAGE_KEY);
    if (!raw) {
      const initial = createInitialDb();
      saveDb(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as StaticDatabase;
    if (!parsed || parsed.version !== DB_VERSION || !Array.isArray(parsed.venues)) {
      const initial = createInitialDb();
      saveDb(initial);
      return initial;
    }
    let migrated = false;
    if (!Array.isArray(parsed.matchPosts)) {
      const today = getLocalTodayStr();
      const nowIso = new Date().toISOString();
      parsed.matchPosts = createDefaultMatchPosts(today, nowIso);
      parsed.seq = {
        ...parsed.seq,
        matchPost: parsed.seq?.matchPost ?? 7,
        matchPostComment: parsed.seq?.matchPostComment ?? 4,
      };
      migrated = true;
    }
    if (!Array.isArray(parsed.users)) {
      parsed.users = [];
    }
    let owner2 = parsed.users.find((u) => u.email.toLowerCase() === "owner2@soccerbooker.vn");
    if (!owner2) {
      const id = parsed.users.some((u) => u.id === 3) ? Math.max(parsed.seq?.user ?? 5, 5) : 3;
      owner2 = {
        id,
        username: "Chủ sân Demo Hoàng Mai",
        email: "owner2@soccerbooker.vn",
        phoneNumber: "0912345679",
        password: "Demo@123",
        role: "PITCH_OWNER",
        createdAt: "2026-10-02T08:00:00.000Z",
      };
      parsed.users.push(owner2);
      migrated = true;
    }
    for (const v of parsed.venues) {
      if (v.id >= 6 && v.id <= 10 && v.ownerUserId === 1) {
        v.ownerUserId = owner2.id;
        migrated = true;
      }
    }
    if (!parsed.users.some((u) => u.email.toLowerCase() === "client2@soccerbooker.vn")) {
      const id = parsed.users.some((u) => u.id === 4)
        ? Math.max(parsed.seq?.user ?? 5, ...parsed.users.map((u) => u.id + 1), 5)
        : 4;
      parsed.users.push({
        id,
        username: "Khách hàng Demo 2",
        email: "client2@soccerbooker.vn",
        phoneNumber: "0987654322",
        password: "Demo@123",
        role: "CLIENT",
        createdAt: "2026-10-06T09:30:00.000Z",
      });
      migrated = true;
    }
    if (!parsed.users.some((u) => u.email.toLowerCase() === "owner_bk@soccerbooker.vn")) {
      const id = parsed.users.some((u) => u.id === 5)
        ? Math.max(parsed.seq?.user ?? 6, ...parsed.users.map((u) => u.id + 1), 6)
        : 5;
      parsed.users.push({
        id,
        username: "Chủ sân Bóng đá Bách Khoa",
        email: "owner_bk@soccerbooker.vn",
        phoneNumber: "0912000001",
        password: "Demo@123",
        role: "PITCH_OWNER",
        createdAt: "2026-10-03T08:00:00.000Z",
      });
      migrated = true;
    }
    const maxUserId = parsed.users.reduce((max, u) => Math.max(max, u.id), 0);
    if ((parsed.seq?.user ?? 0) <= maxUserId) {
      parsed.seq = { ...parsed.seq, user: maxUserId + 1 };
      migrated = true;
    }
    if (migrated) {
      saveDb(parsed);
    }
    expireHoldsInPlace(parsed);
    return parsed;
  } catch {
    return createInitialDb();
  }
}

function saveDb(db: StaticDatabase): void {
  try {
    window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore quota errors in private mode
  }
}

function expireHoldsInPlace(db: StaticDatabase): void {
  const nowMs = Date.now();
  let changed = false;
  for (const b of db.bookings) {
    if ((b.status === "WAITING_FOR_DEPOSIT" || b.status === "PENDING") && b.expiresAt) {
      if (new Date(b.expiresAt).getTime() < nowMs) {
        b.status = "EXPIRED";
        b.updatedAt = new Date().toISOString();
        changed = true;
      }
    }
  }
  if (changed) {
    saveDb(db);
  }
}

async function parseBody(config: InternalAxiosRequestConfig): Promise<Record<string, unknown>> {
  if (!config.data) return {};
  if (typeof config.data === "string") {
    try {
      return JSON.parse(config.data) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  if (config.data instanceof FormData) {
    const obj: Record<string, unknown> = {};
    for (const [key, value] of config.data.entries()) {
      if (typeof value === "string") {
        if (key === "venue" || key === "data") {
          try {
            Object.assign(obj, JSON.parse(value));
          } catch {
            obj[key] = value;
          }
        } else {
          obj[key] = value;
        }
      } else if (value instanceof Blob) {
        if (key === "venue" || key === "data" || value.type.includes("json")) {
          try {
            const text = typeof value.text === "function" ? await value.text() : "";
            if (text) {
              Object.assign(obj, JSON.parse(text));
            }
          } catch {
            // ignore invalid JSON blob
          }
        } else {
          obj[key] = value;
        }
      }
    }
    return obj;
  }
  return config.data as Record<string, unknown>;
}

function makeResponse<T>(config: InternalAxiosRequestConfig, data: T, status = 200): AxiosResponse<T> {
  return {
    data,
    status,
    statusText: status === 201 ? "Created" : "OK",
    headers: new AxiosHeaders(),
    config,
  };
}

function makeError(config: InternalAxiosRequestConfig, status: number, message: string): never {
  const response: AxiosResponse = {
    data: { success: false, message },
    status,
    statusText: "Error",
    headers: new AxiosHeaders(),
    config,
  };
  throw new AxiosError(message, String(status), config, undefined, response);
}

function getCurrentUser(db: StaticDatabase, config: InternalAxiosRequestConfig): StoredUser | null {
  const authHeader =
    (config.headers?.Authorization as string | undefined) ||
    (config.headers?.authorization as string | undefined) ||
    (getTokenFromStorage() ? `Bearer ${getTokenFromStorage()}` : undefined);

  if (!authHeader) return null;
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  const match = token.match(/^sb-local-(\d+)$/);
  if (match) {
    const id = Number(match[1]);
    return db.users.find((u) => u.id === id) ?? null;
  }
  const email = window.sessionStorage.getItem("userEmail");
  if (email) {
    return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
  }
  return null;
}

function getSlotPriceForDate(pitch: StoredPitch, slotNumber: number, dateStr: string): number {
  const cfg = pitch.slotPrices.find((s) => s.slotNumber === slotNumber);
  const dt = new Date(`${dateStr}T00:00:00Z`);
  const day = dt.getUTCDay();
  const isWeekend = day === 0 || day === 6;
  if (!cfg) return 400000;
  return isWeekend ? cfg.weekendPrice : cfg.weekdayPrice;
}

export function resetStaticDemoDatabase(): void {
  const fresh = createInitialDb();
  saveDb(fresh);
}

function requirePitchOwner(
  config: InternalAxiosRequestConfig,
  currentUser: StoredUser | null,
): StoredUser {
  if (!currentUser) {
    makeError(config, 401, "Vui lòng đăng nhập.");
  }
  if (currentUser.role !== "PITCH_OWNER") {
    makeError(config, 403, "Bạn không có quyền Chủ sân để thực hiện thao tác này.");
  }
  return currentUser;
}

function isVenueOwnedByUser(venue: StoredVenue, user: StoredUser | null): boolean {
  if (!user) return true;
  if (user.email.toLowerCase() === "owner_bk@soccerbooker.vn") {
    return venue.id === 1 || venue.ownerUserId === user.id;
  }
  return venue.ownerUserId === user.id;
}

function requireVenueOwnership(
  db: StaticDatabase,
  config: InternalAxiosRequestConfig,
  currentUser: StoredUser | null,
  venueId: number,
): StoredVenue {
  const owner = requirePitchOwner(config, currentUser);
  const venue = db.venues.find((v) => v.id === venueId);
  if (!venue) {
    makeError(config, 404, "Không tìm thấy cụm sân.");
  }
  if (!isVenueOwnedByUser(venue, owner)) {
    makeError(config, 403, "Bạn không có quyền thao tác trên cụm sân của chủ sân khác.");
  }
  return venue;
}

function requirePitchOwnership(
  db: StaticDatabase,
  config: InternalAxiosRequestConfig,
  currentUser: StoredUser | null,
  pitchId: number,
): { pitch: StoredPitch; venue: StoredVenue } {
  const owner = requirePitchOwner(config, currentUser);
  const pitch = db.pitches.find((p) => p.id === pitchId);
  if (!pitch) {
    makeError(config, 404, "Không tìm thấy sân con.");
  }
  const venue = db.venues.find((v) => v.id === pitch.venueId);
  if (!venue || !isVenueOwnedByUser(venue, owner)) {
    makeError(config, 403, "Bạn không có quyền thao tác trên sân của chủ sân khác.");
  }
  return { pitch, venue };
}

function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split("-");
  if (!year || !month) return monthKey;
  return `T${Number(month)}/${year}`;
}

function buildAddOnsFromInput(
  db: StaticDatabase,
  servicesInput: unknown,
): { addOns: StoredBookingAddOn[]; serviceTotal: number } {
  if (!Array.isArray(servicesInput)) {
    return { addOns: [], serviceTotal: 0 };
  }
  const addOns: StoredBookingAddOn[] = [];
  let serviceTotal = 0;
  for (const item of servicesInput as Array<{ serviceId?: number; quantity?: number }>) {
    const serviceId = Number(item?.serviceId);
    const quantity = Number(item?.quantity || 0);
    if (!serviceId || quantity <= 0) continue;
    const svc = db.services.find((s) => s.id === serviceId);
    if (!svc) continue;
    const totalPrice = svc.price * quantity;
    serviceTotal += totalPrice;
    addOns.push({
      id: addOns.length + 1,
      serviceId: svc.id,
      serviceName: svc.name,
      name: svc.name,
      unit: svc.unit,
      price: svc.price,
      quantity,
      totalPrice,
    });
  }
  return { addOns, serviceTotal };
}

function getBookingBreakdown(b: StoredBooking): {
  pitchPrice: number;
  serviceTotal: number;
  addOns: StoredBookingAddOn[];
} {
  const addOns = Array.isArray(b.addOns) ? b.addOns : [];
  const serviceTotal = addOns.reduce((sum, a) => sum + Number(a.totalPrice || a.price * a.quantity), 0);
  const pitchPrice = b.pitchPrice !== undefined ? b.pitchPrice : Math.max(0, b.totalPrice - serviceTotal);
  return { pitchPrice, serviceTotal, addOns };
}

function parseSlotHours(ts: StoredTimeSlot | undefined): number {
  if (!ts) return 1.5;
  const [sh, sm] = ts.startTime.split(":").map(Number);
  const [eh, em] = ts.endTime.split(":").map(Number);
  const diff = ((eh * 60 + em) - (sh * 60 + sm)) / 60;
  return diff > 0 ? diff : 1.5;
}

function isBookingInTimeRange(
  bookingDate: string,
  timeRange: string | null,
  startDate: string | null,
  endDate: string | null,
): boolean {
  if (!timeRange || timeRange === "all") return true;
  const todayStr = getLocalTodayStr();
  if (timeRange === "today") {
    return bookingDate === todayStr;
  }
  if (timeRange === "7d") {
    const from = getLocalTodayStr(new Date(Date.now() - 6 * 24 * 3600 * 1000));
    return bookingDate >= from;
  }
  if (timeRange === "30d") {
    const from = getLocalTodayStr(new Date(Date.now() - 29 * 24 * 3600 * 1000));
    return bookingDate >= from;
  }
  if (timeRange === "custom") {
    if (startDate && bookingDate < startDate) return false;
    if (endDate && bookingDate > endDate) return false;
    return true;
  }
  return true;
}

export const localMockAdapter: AxiosAdapter = async (config) => {
  const db = loadDb();
  const method = (config.method || "get").toUpperCase();
  const rawUrl = config.url || "/";
  const cleanUrl = rawUrl.replace(/^https?:\/\/[^/]+/i, "").replace(/^\/api\/v1/, "");
  const [pathname, queryStr = ""] = cleanUrl.split("?");
  const params = new URLSearchParams(queryStr);
  if (config.params && typeof config.params === "object") {
    for (const [k, v] of Object.entries(config.params as Record<string, unknown>)) {
      if (v !== undefined && v !== null) params.set(k, String(v));
    }
  }
  const body = await parseBody(config);
  const currentUser = getCurrentUser(db, config);

  // ==================== 1. AUTH ====================
  if (method === "POST" && pathname === "/auth/login") {
    const identifier = String(body.email || body.identifier || "").trim().toLowerCase();
    const password = String(body.password || "");
    const requestedRole = String(body.role || "PLAYER").toUpperCase();

    const user = db.users.find(
      (u) => u.email.toLowerCase() === identifier || u.phoneNumber === identifier,
    );
    if (!user || user.password !== password) {
      makeError(config, 401, "Email/SĐT hoặc mật khẩu không chính xác.");
    }
    if ((requestedRole === "ADMIN" || requestedRole === "OWNER") && user.role !== "PITCH_OWNER") {
      makeError(config, 403, "Tài khoản này không có quyền Chủ sân.");
    }

    return makeResponse(config, {
      token: `sb-local-${user.id}`,
      type: "Bearer",
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    });
  }

  if (method === "POST" && pathname === "/auth/register") {
    const email = String(body.email || "").trim();
    const phone = String(body.phone || body.phoneNumber || "").trim();
    const username = String(body.username || body.fullName || email.split("@")[0]).trim();
    const password = String(body.password || "");
    const asOwner = Boolean(body.asPitchOwner) || String(body.role || "").toUpperCase().includes("OWNER");

    if (!email || !password || password.length < 6) {
      makeError(config, 400, "Vui lòng nhập đầy đủ email và mật khẩu tối thiểu 6 ký tự.");
    }
    if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      makeError(config, 409, "Email này đã được đăng ký.");
    }

    const created: StoredUser = {
      id: db.seq.user++,
      username,
      email,
      phoneNumber: phone || "0900000000",
      password,
      role: asOwner ? "PITCH_OWNER" : "CLIENT",
      createdAt: new Date().toISOString(),
    };
    db.users.push(created);
    saveDb(db);

    return makeResponse(
      config,
      {
        token: `sb-local-${created.id}`,
        type: "Bearer",
        id: created.id,
        username: created.username,
        email: created.email,
        role: created.role,
      },
      201,
    );
  }

  if (method === "POST" && pathname === "/auth/refresh-token") {
    if (!currentUser) makeError(config, 401, "Phiên đăng nhập hết hạn.");
    return makeResponse(config, {
      token: `sb-local-${currentUser.id}`,
      type: "Bearer",
      id: currentUser.id,
      username: currentUser.username,
      email: currentUser.email,
      role: currentUser.role,
    });
  }

  if (method === "POST" && (pathname === "/auth/logout" || pathname === "/auth/forgot-password" || pathname === "/auth/reset-password")) {
    return makeResponse(config, { success: true, message: "Thành công (chế độ GitHub Static Demo)." });
  }

  // ==================== 2. USERS ====================
  if (method === "GET" && pathname === "/users/me") {
    if (!currentUser) makeError(config, 401, "Vui lòng đăng nhập.");
    return makeResponse(config, {
      id: currentUser.id,
      username: currentUser.username,
      email: currentUser.email,
      phoneNumber: currentUser.phoneNumber,
      role: currentUser.role,
      avatarUrl: null,
      teamId: null,
      membershipPoints: 120,
      walletBalance: currentUser.walletBalance ?? 0,
      createdAt: currentUser.createdAt,
    });
  }

  if (method === "POST" && pathname === "/wallet/top-up") {
    if (!currentUser) makeError(config, 401, "Vui lòng đăng nhập.");
    const amount = Number(body.amount || 0);
    if (!Number.isFinite(amount) || amount <= 0) {
      makeError(config, 400, "Số tiền nạp không hợp lệ.");
    }
    currentUser.walletBalance = (currentUser.walletBalance ?? 0) + amount;
    saveDb(db);
    return makeResponse(config, {
      walletBalance: currentUser.walletBalance,
      amount,
      success: true,
    });
  }

  if (method === "PATCH" && pathname === "/users/me") {
    if (!currentUser) makeError(config, 401, "Vui lòng đăng nhập.");
    if (body.username) currentUser.username = String(body.username).trim();
    if (body.phoneNumber !== undefined) currentUser.phoneNumber = String(body.phoneNumber).trim();
    saveDb(db);
    return makeResponse(config, {
      id: currentUser.id,
      username: currentUser.username,
      email: currentUser.email,
      phoneNumber: currentUser.phoneNumber,
      role: currentUser.role,
    });
  }

  if (method === "PATCH" && pathname === "/users/me/password") {
    if (!currentUser) makeError(config, 401, "Vui lòng đăng nhập.");
    if (String(body.currentPassword || "") !== currentUser.password) {
      makeError(config, 400, "Mật khẩu hiện tại không đúng.");
    }
    currentUser.password = String(body.newPassword || currentUser.password);
    saveDb(db);
    return makeResponse(config, { success: true });
  }

  // ==================== 3. PLAYER VENUES & AVAILABILITY ====================
  if (method === "GET" && pathname === "/player/venues") {
    const content = db.venues
      .filter((v) => v.isActive)
      .map((v) => {
        const venuePitches = db.pitches.filter((p) => p.venueId === v.id && p.isActive);
        const allPrices = venuePitches.flatMap((p) => p.slotPrices.map((s) => s.weekdayPrice));
        const minPrice = allPrices.length > 0 ? Math.min(...allPrices) : 300000;
        const venueReviews = db.reviews.filter((r) => venuePitches.some((p) => p.id === r.pitch_id));
        const avg =
          venueReviews.length > 0
            ? Number((venueReviews.reduce((s, r) => s + r.rating, 0) / venueReviews.length).toFixed(1))
            : 5.0;
        return {
          id: v.id,
          name: v.name,
          address: v.address,
          district: v.district,
          province: v.province,
          description: v.description,
          latitude: v.latitude,
          longitude: v.longitude,
          imageUrl: v.imageUrl,
          minPrice,
          averageRating: avg,
          reviewCount: venueReviews.length,
        };
      });
    return makeResponse(config, { content, totalPages: 1, totalElements: content.length });
  }

  const availMatch = pathname.match(/^\/player\/venues\/(\d+)\/availability$/);
  if (method === "GET" && availMatch) {
    const venueId = Number(availMatch[1]);
    const dateStr = params.get("date") || getLocalTodayStr();
    const venue = db.venues.find((v) => v.id === venueId);
    if (!venue) makeError(config, 404, "Không tìm thấy cụm sân.");

    const activeStatuses = new Set(["PENDING", "WAITING_FOR_DEPOSIT", "CONFIRMED", "COMPLETED", "NO_SHOW"]);
    const venuePitches = db.pitches.filter((p) => p.venueId === venueId && p.isActive);
    const pitches = venuePitches.map((p) => ({
      pitchId: p.id,
      pitchName: p.name,
      pitchType: p.pitchType,
      slots: db.timeSlots.map((ts) => {
        const blocked = db.slotBlocks.some(
          (blk) => blk.pitchId === p.id && blk.blockDate === dateStr && blk.timeSlotId === ts.timeSlotId,
        );
        const booking = db.bookings.find(
          (b) =>
            b.pitchId === p.id &&
            b.bookingDate === dateStr &&
            b.timeSlotId === ts.timeSlotId &&
            activeStatuses.has(b.status),
        );
        let status: "AVAILABLE" | "BOOKED" | "PENDING" | "PAST" = "AVAILABLE";
        if (blocked) status = "BOOKED";
        else if (booking) {
          status = booking.status === "WAITING_FOR_DEPOSIT" || booking.status === "PENDING" ? "PENDING" : "BOOKED";
        } else if (isSlotInPast(dateStr, ts.startTime)) {
          status = "PAST";
        }
        return {
          timeSlotId: ts.timeSlotId,
          slotNumber: ts.slotNumber,
          startTime: ts.startTime,
          endTime: ts.endTime,
          price: getSlotPriceForDate(p, ts.slotNumber, dateStr),
          status,
        };
      }),
    }));

    return makeResponse(config, {
      venueId: venue.id,
      venueName: venue.name,
      address: venue.address,
      district: venue.district,
      description: venue.description,
      imageUrl: venue.imageUrl,
      openTime: venue.openTime,
      closeTime: venue.closeTime,
      date: dateStr,
      pitches,
    });
  }

  const playerServicesMatch = pathname.match(/^\/player\/venues\/(\d+)\/services$/);
  if (method === "GET" && playerServicesMatch) {
    const venueId = Number(playerServicesMatch[1]);
    return makeResponse(
      config,
      db.services.filter((s) => s.venueId === venueId && s.status === "ACTIVE"),
    );
  }

  if (method === "POST" && pathname === "/player/bookings/recurring") {
    if (!currentUser) makeError(config, 401, "Vui lòng đăng nhập để đặt sân.");
    const pitchId = Number(body.pitchId);
    const timeSlotId = Number(body.timeSlotId);
    const startDate = String(body.startDate || body.bookingDate || "");
    const endDate = String(body.endDate || startDate);
    const pitch = db.pitches.find((p) => p.id === pitchId && p.isActive);
    if (!pitch) makeError(config, 404, "Không tìm thấy sân bóng.");
    const venue = db.venues.find((v) => v.id === pitch.venueId);
    const ts = db.timeSlots.find((s) => s.timeSlotId === timeSlotId);
    if (!ts) makeError(config, 400, "Khung giờ không hợp lệ.");

    const activeStatuses = new Set(["PENDING", "WAITING_FOR_DEPOSIT", "CONFIRMED", "COMPLETED", "NO_SHOW"]);
    const createdBookings: Array<Record<string, unknown>> = [];
    const skippedOccurrences: string[] = [];
    let cursor = new Date(`${startDate}T00:00:00Z`);
    const limit = new Date(`${endDate}T00:00:00Z`);
    let guard = 0;
    while (cursor <= limit && guard < 12) {
      const dateStr = cursor.toISOString().slice(0, 10);
      const conflict = db.bookings.some(
        (b) =>
          b.pitchId === pitchId &&
          b.bookingDate === dateStr &&
          b.timeSlotId === timeSlotId &&
          activeStatuses.has(b.status),
      );
      if (conflict) {
        skippedOccurrences.push(dateStr);
      } else {
        const totalPrice = getSlotPriceForDate(pitch, ts.slotNumber, dateStr);
        const depositAmount = Math.min(pitch.depositAmount || Math.round(totalPrice * 0.5), totalPrice);
        const id = db.seq.booking++;
        const bookingCode = `SB-${dateStr.replace(/-/g, "")}-${String(id).padStart(4, "0")}`;
        const nowIso = new Date().toISOString();
        const expiresAt = new Date(Date.now() + 4 * 3600 * 1000).toISOString();
        const item: StoredBooking = {
          id,
          bookingCode,
          userId: currentUser.id,
          customerName: currentUser.username,
          customerPhone: currentUser.phoneNumber,
          customerEmail: currentUser.email,
          pitchId,
          bookingDate: dateStr,
          timeSlotId,
          totalPrice,
          depositAmount,
          status: "WAITING_FOR_DEPOSIT",
          expiresAt,
          bankName: "MB Bank",
          accountNumber: "0389999888",
          accountHolder: "CHU SAN DEMO SOCCER BOOKER",
          transferInstruction: `COC ${bookingCode}`,
          reportedAmount: null,
          depositReportStatus: null,
          clientMessage: null,
          adminNote: "Đặt lịch định kỳ",
          reviewed: false,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        db.bookings.unshift(item);
        createdBookings.push({
          id,
          bookingId: id,
          bookingCode,
          pitchId,
          pitchName: pitch.name,
          venueName: venue?.name ?? "",
          bookingDate: dateStr,
          startTime: ts.startTime,
          endTime: ts.endTime,
          totalPrice,
          depositAmount,
          status: item.status,
          expiresAt,
          bankName: item.bankName,
          accountNumber: item.accountNumber,
          accountHolder: item.accountHolder,
          transferInstruction: item.transferInstruction,
        });
      }
      cursor = new Date(cursor.getTime() + 7 * 24 * 3600 * 1000);
      guard++;
    }
    if (createdBookings.length === 0) {
      makeError(config, 409, "Tất cả các ngày định kỳ đều đã bị đặt.");
    }
    saveDb(db);
    return makeResponse(config, {
      bookings: createdBookings,
      skippedOccurrences,
      totalPrice: createdBookings.reduce((s, b) => s + Number(b.totalPrice || 0), 0),
    }, 201);
  }

  // ==================== 4. PLAYER BOOKINGS & DEPOSIT REPORTS ====================
  if (method === "POST" && pathname === "/player/bookings") {
    if (!currentUser) makeError(config, 401, "Vui lòng đăng nhập để đặt sân.");
    const pitchId = Number(body.pitchId);
    const bookingDate = String(body.bookingDate);
    const timeSlotId = Number(body.timeSlotId);

    const pitch = db.pitches.find((p) => p.id === pitchId && p.isActive);
    if (!pitch) makeError(config, 404, "Không tìm thấy sân bóng.");
    const venue = db.venues.find((v) => v.id === pitch.venueId);
    const ts = db.timeSlots.find((s) => s.timeSlotId === timeSlotId);
    if (!ts) makeError(config, 400, "Khung giờ không hợp lệ.");
    if (isSlotInPast(bookingDate, ts.startTime)) {
      makeError(config, 400, "Không thể đặt khung giờ đã qua");
    }

    const blocked = db.slotBlocks.some(
      (blk) => blk.pitchId === pitchId && blk.blockDate === bookingDate && blk.timeSlotId === timeSlotId,
    );
    if (blocked) makeError(config, 409, "Khung giờ này đang bảo trì.");

    const activeStatuses = new Set(["PENDING", "WAITING_FOR_DEPOSIT", "CONFIRMED", "COMPLETED", "NO_SHOW"]);
    const conflict = db.bookings.find(
      (b) =>
        b.pitchId === pitchId &&
        b.bookingDate === bookingDate &&
        b.timeSlotId === timeSlotId &&
        activeStatuses.has(b.status),
    );
    if (conflict) makeError(config, 409, "Khung giờ này vừa có người khác đặt giữ chỗ.");

    const { addOns: reqAddOns, serviceTotal: reqServiceTotal } = buildAddOnsFromInput(db, body.services);
    const basePrice = getSlotPriceForDate(pitch, ts.slotNumber, bookingDate);
    const totalPrice = basePrice + reqServiceTotal;
    const depositAmount = Math.min(pitch.depositAmount || Math.round(basePrice * 0.5), totalPrice);
    const id = db.seq.booking++;
    const bookingCode = `SB-${bookingDate.replace(/-/g, "")}-${String(id).padStart(4, "0")}`;
    const nowIso = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 4 * 3600 * 1000).toISOString();

    const created: StoredBooking = {
      id,
      bookingCode,
      userId: currentUser.id,
      customerName: currentUser.username,
      customerPhone: currentUser.phoneNumber,
      customerEmail: currentUser.email,
      pitchId,
      bookingDate,
      timeSlotId,
      pitchPrice: basePrice,
      addOns: reqAddOns,
      totalPrice,
      depositAmount,
      status: "WAITING_FOR_DEPOSIT",
      expiresAt,
      bankName: "MB Bank",
      accountNumber: "0389999888",
      accountHolder: "CHU SAN DEMO SOCCER BOOKER",
      transferInstruction: `COC ${bookingCode}`,
      reportedAmount: null,
      depositReportStatus: null,
      clientMessage: null,
      adminNote: null,
      reviewed: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    db.bookings.unshift(created);
    db.activityLogs.unshift({
      id: db.seq.log++,
      userId: currentUser.id,
      userName: currentUser.username,
      actionType: "CREATE_BOOKING",
      targetType: "BOOKING",
      targetId: String(id),
      description: `Tạo đơn ${bookingCode} giữ chỗ 4 giờ`,
      oldValue: null,
      newValue: "WAITING_FOR_DEPOSIT",
      createdAt: nowIso,
    });
    saveDb(db);

    return makeResponse(
      config,
      {
        id,
        bookingId: id,
        bookingCode,
        pitchId,
        pitchName: pitch.name,
        venueName: venue?.name ?? "",
        bookingDate,
        startTime: ts.startTime,
        endTime: ts.endTime,
        pitchPrice: basePrice,
        serviceTotal: reqServiceTotal,
        totalPrice,
        depositAmount,
        addOns: reqAddOns,
        status: created.status,
        expiresAt,
        bankName: created.bankName,
        accountNumber: created.accountNumber,
        accountHolder: created.accountHolder,
        transferInstruction: created.transferInstruction,
      },
      201,
    );
  }

  if (method === "GET" && pathname === "/player/bookings") {
    if (!currentUser) makeError(config, 401, "Vui lòng đăng nhập.");
    const content = db.bookings
      .filter((b) => b.userId === currentUser.id)
      .map((b) => {
        const pitch = db.pitches.find((p) => p.id === b.pitchId);
        const venue = pitch ? db.venues.find((v) => v.id === pitch.venueId) : undefined;
        const ts = db.timeSlots.find((s) => s.timeSlotId === b.timeSlotId);
        return {
          id: b.id,
          bookingCode: b.bookingCode,
          pitchId: b.pitchId,
          pitchName: pitch?.name ?? `Sân #${b.pitchId}`,
          venueName: venue?.name ?? "",
          bookingDate: b.bookingDate,
          startTime: ts?.startTime ?? "17:30",
          endTime: ts?.endTime ?? "19:00",
          totalPrice: b.totalPrice,
          depositAmount: b.depositAmount,
          status: b.status,
          expiresAt: b.expiresAt,
          bankName: b.bankName,
          accountNumber: b.accountNumber,
          accountHolder: b.accountHolder,
          transferInstruction: b.transferInstruction,
          reviewed: b.reviewed,
          depositReported: b.depositReportStatus !== null,
        };
      });
    return makeResponse(config, { content, totalPages: 1, totalElements: content.length });
  }

  const cancelMatch = pathname.match(/^\/player\/bookings\/(\d+)\/(?:cancel|cancel-unpaid)$/);
  if ((method === "PATCH" || method === "POST") && cancelMatch) {
    if (!currentUser) makeError(config, 401, "Vui lòng đăng nhập.");
    const bookingId = Number(cancelMatch[1]);
    const booking = db.bookings.find((b) => b.id === bookingId);
    if (!booking) makeError(config, 404, "Không tìm thấy đơn.");
    if (booking.userId !== currentUser.id) makeError(config, 403, "Không có quyền hủy đơn khác.");
    const oldStatus = booking.status;
    booking.status = "CANCELLED";
    booking.expiresAt = null;
    booking.updatedAt = new Date().toISOString();
    db.activityLogs.unshift({
      id: db.seq.log++,
      userId: currentUser.id,
      userName: currentUser.username,
      actionType: "CANCEL_BOOKING",
      targetType: "BOOKING",
      targetId: String(bookingId),
      description: `Khách hủy đơn ${booking.bookingCode}`,
      oldValue: oldStatus,
      newValue: "CANCELLED",
      createdAt: booking.updatedAt,
    });
    saveDb(db);
    return makeResponse(config, { success: true });
  }

  const reschedMatch = pathname.match(/^\/player\/bookings\/(\d+)\/reschedule$/);
  if (method === "PATCH" && reschedMatch) {
    if (!currentUser) makeError(config, 401, "Vui lòng đăng nhập.");
    const bookingId = Number(reschedMatch[1]);
    const booking = db.bookings.find((b) => b.id === bookingId);
    if (!booking) makeError(config, 404, "Không tìm thấy đơn.");
    const nextDate = String(body.bookingDate || booking.bookingDate);
    const nextSlotId = Number(body.timeSlotId || booking.timeSlotId);

    const activeStatuses = new Set(["PENDING", "WAITING_FOR_DEPOSIT", "CONFIRMED", "COMPLETED", "NO_SHOW"]);
    const conflict = db.bookings.find(
      (b) =>
        b.id !== bookingId &&
        b.pitchId === booking.pitchId &&
        b.bookingDate === nextDate &&
        b.timeSlotId === nextSlotId &&
        activeStatuses.has(b.status),
    );
    if (conflict) makeError(config, 409, "Khung giờ mới đã có người đặt.");
    const pitch = db.pitches.find((p) => p.id === booking.pitchId);
    const ts = db.timeSlots.find((s) => s.timeSlotId === nextSlotId);
    if (!pitch || !ts) makeError(config, 400, "Ca mới không hợp lệ.");

    booking.bookingDate = nextDate;
    booking.timeSlotId = nextSlotId;
    booking.totalPrice = getSlotPriceForDate(pitch, ts.slotNumber, nextDate);
    booking.updatedAt = new Date().toISOString();
    saveDb(db);
    return makeResponse(config, {
      id: booking.id,
      pitchId: booking.pitchId,
      pitchName: pitch.name,
      bookingDate: booking.bookingDate,
      startTime: ts.startTime,
      endTime: ts.endTime,
      totalPrice: booking.totalPrice,
      depositAmount: booking.depositAmount,
      status: booking.status,
    });
  }

  const depositReportMatch = pathname.match(/^\/bookings\/(\d+)\/deposit-reports$/);
  if (method === "POST" && depositReportMatch) {
    if (!currentUser) makeError(config, 401, "Vui lòng đăng nhập.");
    const bookingId = Number(depositReportMatch[1]);
    const booking = db.bookings.find((b) => b.id === bookingId);
    if (!booking) makeError(config, 404, "Không tìm thấy đơn.");
    if (booking.userId !== currentUser.id) makeError(config, 403, "Không có quyền báo cọc đơn này.");

    const amount = Number(body.reportedAmount || booking.depositAmount);
    const msg = String(body.clientMessage || "");
    booking.reportedAmount = amount;
    booking.depositReportStatus = "REPORTED";
    booking.clientMessage = msg;
    booking.updatedAt = new Date().toISOString();

    const pitch = db.pitches.find((p) => p.id === booking.pitchId);
    const venue = pitch ? db.venues.find((v) => v.id === pitch.venueId) : undefined;
    db.notifications.unshift({
      id: db.seq.notification++,
      userId: venue?.ownerUserId ?? 1,
      type: "DEPOSIT_REPORTED",
      title: "Khách báo đã chuyển khoản cọc",
      message: `${currentUser.username} vừa báo CK ${amount.toLocaleString("vi-VN")}đ cho đơn ${booking.bookingCode}.`,
      targetType: "BOOKING",
      targetId: String(bookingId),
      read: false,
      createdAt: booking.updatedAt,
      readAt: null,
    });
    db.activityLogs.unshift({
      id: db.seq.log++,
      userId: currentUser.id,
      userName: currentUser.username,
      actionType: "REPORT_DEPOSIT",
      targetType: "BOOKING",
      targetId: String(bookingId),
      description: `Khách báo chuyển khoản ${amount.toLocaleString("vi-VN")}đ (${booking.bookingCode})`,
      oldValue: null,
      newValue: "REPORTED",
      createdAt: booking.updatedAt,
    });
    saveDb(db);
    return makeResponse(config, { success: true, data: booking }, 201);
  }

  // ==================== 5. REVIEWS & COMMENTS ====================
  if (method === "POST" && pathname === "/player/reviews") {
    if (!currentUser) makeError(config, 401, "Vui lòng đăng nhập.");
    const bookingId = Number(body.bookingId);
    const booking = db.bookings.find((b) => b.id === bookingId);
    if (!booking) makeError(config, 404, "Không tìm thấy đơn.");
    const created: StoredReview = {
      review_id: db.seq.review++,
      booking_id: bookingId,
      pitch_id: booking.pitchId,
      client_user_id: currentUser.id,
      client_name: currentUser.username,
      rating: Number(body.rating || 5),
      comment: String(body.content || ""),
      created_at: new Date().toISOString(),
    };
    db.reviews.unshift(created);
    booking.reviewed = true;
    saveDb(db);
    return makeResponse(config, { ...created, rewardPoints: 10 }, 201);
  }

  const pitchReviewsMatch = pathname.match(/^\/pitches\/(\d+)\/reviews$/);
  if (method === "GET" && pitchReviewsMatch) {
    const pitchId = Number(pitchReviewsMatch[1]);
    return makeResponse(config, {
      success: true,
      data: db.reviews.filter((r) => r.pitch_id === pitchId),
    });
  }

  const pitchCommentsMatch = pathname.match(/^\/pitches\/(\d+)\/comments$/);
  if (method === "GET" && pitchCommentsMatch) {
    const pitchId = Number(pitchCommentsMatch[1]);
    return makeResponse(config, {
      success: true,
      data: db.comments.filter((c) => c.target_type === "PITCH" && c.target_id === pitchId),
    });
  }

  if (method === "POST" && pitchCommentsMatch) {
    if (!currentUser) makeError(config, 401, "Vui lòng đăng nhập để bình luận.");
    const pitchId = Number(pitchCommentsMatch[1]);
    const content = String(body.content || "").trim();
    if (!content) makeError(config, 400, "Nội dung bình luận không được để trống.");
    const created: StoredComment = {
      comment_id: db.seq.comment++,
      target_type: "PITCH",
      target_id: pitchId,
      author_user_id: currentUser.id,
      author_name: currentUser.username,
      content,
      created_at: new Date().toISOString(),
    };
    db.comments.unshift(created);
    saveDb(db);
    return makeResponse(config, { success: true, data: created }, 201);
  }

  if (method === "GET" && pathname === "/admin/feedback") {
    const owner = requirePitchOwner(config, currentUser);
    const venueIdParam = params.get("venueId");
    const filterVenueId =
      venueIdParam && venueIdParam !== "all" && venueIdParam !== "ALL"
        ? Number(venueIdParam)
        : null;

    const ownedVenues = db.venues.filter(
      (v) =>
        v.isActive &&
        isVenueOwnedByUser(v, owner) &&
        (!filterVenueId || v.id === filterVenueId),
    );
    const venueMap = new Map(ownedVenues.map((v) => [v.id, v]));
    const pitches = db.pitches.filter((p) => p.isActive && venueMap.has(p.venueId));
    const pitchMap = new Map(pitches.map((p) => [p.id, p]));

    const reviews = db.reviews
      .filter((r) => pitchMap.has(r.pitch_id))
      .map((r) => {
        const pitch = pitchMap.get(r.pitch_id)!;
        const venue = venueMap.get(pitch.venueId)!;
        const booking = db.bookings.find((b) => b.id === r.booking_id);
        return {
          id: r.review_id,
          pitchId: r.pitch_id,
          pitchName: pitch.name,
          venueId: venue.id,
          venueName: venue.name,
          reviewerName: r.client_name,
          bookingCode: booking?.bookingCode ?? null,
          rating: r.rating,
          comment: r.comment,
          createdAt: r.created_at,
        };
      });

    const comments = db.comments
      .filter((c) => c.target_type === "PITCH" && pitchMap.has(c.target_id))
      .map((c) => {
        const pitch = pitchMap.get(c.target_id)!;
        const venue = venueMap.get(pitch.venueId)!;
        const author = db.users.find((u) => u.id === c.author_user_id);
        return {
          id: c.comment_id,
          pitchId: c.target_id,
          pitchName: pitch.name,
          venueId: venue.id,
          venueName: venue.name,
          authorName: c.author_name,
          authorRole: author?.role ?? "CLIENT",
          content: c.content,
          createdAt: c.created_at,
        };
      });

    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? Number((reviews.reduce((sum, item) => sum + item.rating, 0) / totalReviews).toFixed(1))
        : 0;

    return makeResponse(config, {
      summary: {
        averageRating,
        totalReviews,
        totalComments: comments.length,
      },
      reviews,
      comments,
    });
  }

  if (method === "POST" && pathname === "/comments") {
    if (!currentUser) makeError(config, 401, "Vui lòng đăng nhập để bình luận.");
    const created: StoredComment = {
      comment_id: db.seq.comment++,
      target_type: String(body.targetType || "PITCH"),
      target_id: Number(body.targetId),
      author_user_id: currentUser.id,
      author_name: currentUser.username,
      content: String(body.content || ""),
      created_at: new Date().toISOString(),
    };
    db.comments.unshift(created);
    saveDb(db);
    return makeResponse(config, { success: true, data: created }, 201);
  }

  // ==================== 6. ADMIN / OWNER VENUES & PITCHES ====================
  if (method === "GET" && pathname === "/admin/venues") {
    if (currentUser && currentUser.role === "CLIENT") {
      makeError(config, 403, "Bạn không có quyền Chủ sân để thực hiện thao tác này.");
    }
    const content = db.venues
      .filter((v) => v.isActive && isVenueOwnedByUser(v, currentUser))
      .map((v) => ({
        id: String(v.id),
        name: v.name,
        address: v.address,
        district: v.district,
        description: v.description,
        imageUrl: v.imageUrl,
        phone: currentUser?.phoneNumber ?? "0912000001",
        email: currentUser?.email ?? "owner_bk@soccerbooker.vn",
      }));
    return makeResponse(config, { content, totalPages: 1, totalElements: content.length });
  }

  if (method === "POST" && pathname === "/admin/venues") {
    const owner = currentUser ? requirePitchOwner(config, currentUser) : null;
    const avatarUrl =
      typeof body.imageUrl === "string" && body.imageUrl.trim()
        ? body.imageUrl.trim()
        : body.avatar instanceof Blob && typeof URL !== "undefined" && typeof URL.createObjectURL === "function"
          ? URL.createObjectURL(body.avatar)
          : "./Old_Trafford.jpg";
    const created: StoredVenue = {
      id: db.seq.venue++,
      ownerUserId: owner?.id ?? 1,
      name: String(body.name || "Cụm sân mới"),
      address: String(body.address || "Hà Nội"),
      district: String(body.district || "Hà Nội"),
      province: String(body.province || "Hà Nội"),
      description: String(body.description || ""),
      latitude: 21.0285,
      longitude: 105.8542,
      imageUrl: avatarUrl,
      openTime: "06:00",
      closeTime: "22:00",
      isActive: true,
    };
    db.venues.push(created);
    saveDb(db);
    return makeResponse(
      config,
      {
        id: created.id,
        name: created.name,
        address: created.address,
        district: created.district,
        description: created.description,
        imageUrl: created.imageUrl,
        revenue: 0,
        totalPitches: 0,
      },
      201,
    );
  }

  const adminVenueUpdateMatch = pathname.match(/^\/admin\/venues\/(\d+)$/);
  if (method === "PUT" && adminVenueUpdateMatch) {
    const venueId = Number(adminVenueUpdateMatch[1]);
    const venue = requireVenueOwnership(db, config, currentUser, venueId);
    if (body.name !== undefined && String(body.name).trim()) venue.name = String(body.name);
    if (body.address !== undefined && String(body.address).trim()) venue.address = String(body.address);
    if (body.district !== undefined && String(body.district).trim()) venue.district = String(body.district).trim();
    if (body.description !== undefined) venue.description = String(body.description);
    if (typeof body.imageUrl === "string" && body.imageUrl.trim()) {
      venue.imageUrl = body.imageUrl.trim();
    } else if (body.avatar instanceof Blob && typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
      venue.imageUrl = URL.createObjectURL(body.avatar);
    }
    saveDb(db);
    return makeResponse(config, {
      id: venue.id,
      name: venue.name,
      address: venue.address,
      district: venue.district,
      description: venue.description,
      imageUrl: venue.imageUrl,
      revenue: 0,
      totalPitches: db.pitches.filter((p) => p.venueId === venue.id && p.isActive).length,
    });
  }

  if (method === "DELETE" && adminVenueUpdateMatch) {
    const venueId = Number(adminVenueUpdateMatch[1]);
    const venue = requireVenueOwnership(db, config, currentUser, venueId);
    venue.isActive = false;
    saveDb(db);
    return makeResponse(config, { success: true });
  }

  const adminVenuePitchesMatch = pathname.match(/^\/admin\/venues\/(\d+)\/pitches$/);
  if (method === "GET" && adminVenuePitchesMatch) {
    const venueId = Number(adminVenuePitchesMatch[1]);
    const venue = requireVenueOwnership(db, config, currentUser, venueId);
    const content = db.pitches
      .filter((p) => p.venueId === venueId && p.isActive)
      .map((p) => ({
        id: p.id,
        name: p.name,
        pitchType: p.pitchType === "SAN_5" ? "5" : p.pitchType === "SAN_11" ? "11" : "7",
        isActive: p.isActive,
        venueId: p.venueId,
        venueName: venue.name,
        basePrice: p.slotPrices[0]?.weekdayPrice ?? 300000,
        slotPrices: p.slotPrices,
      }));
    return makeResponse(config, { content, totalPages: 1, totalElements: content.length });
  }

  if (method === "POST" && adminVenuePitchesMatch) {
    const venueId = Number(adminVenuePitchesMatch[1]);
    const venue = requireVenueOwnership(db, config, currentUser, venueId);
    const pTypeRaw = String(body.pitchType || "SAN_7");
    const pitchType: "SAN_5" | "SAN_7" | "SAN_11" =
      pTypeRaw.includes("5") ? "SAN_5" : pTypeRaw.includes("11") ? "SAN_11" : "SAN_7";
    const incomingPrices = Array.isArray(body.slotPrices)
      ? (body.slotPrices as SlotPriceConfig[])
      : makeSlotPrices(pitchType === "SAN_5" ? "5" : pitchType === "SAN_11" ? "11" : "7");
    const created: StoredPitch = {
      id: db.seq.pitch++,
      venueId,
      name: String(body.name || "Sân mới"),
      pitchType,
      isActive: body.isActive !== false,
      depositAmount: 300000,
      slotPrices: incomingPrices,
    };
    db.pitches.push(created);
    saveDb(db);
    return makeResponse(
      config,
      {
        id: created.id,
        name: created.name,
        pitchType: pitchType === "SAN_5" ? "5" : pitchType === "SAN_11" ? "11" : "7",
        isActive: created.isActive,
        venueId,
        venueName: venue.name,
        basePrice: created.slotPrices[0]?.weekdayPrice ?? 300000,
        slotPrices: created.slotPrices,
      },
      201,
    );
  }

  const adminPitchMatch = pathname.match(/^\/admin\/pitches\/(\d+)$/);
  if (method === "PUT" && adminPitchMatch) {
    const pitchId = Number(adminPitchMatch[1]);
    const { pitch } = requirePitchOwnership(db, config, currentUser, pitchId);
    if (body.name) pitch.name = String(body.name);
    if (body.pitchType) {
      const t = String(body.pitchType);
      pitch.pitchType = t.includes("5") ? "SAN_5" : t.includes("11") ? "SAN_11" : "SAN_7";
    }
    if (body.isActive !== undefined) pitch.isActive = Boolean(body.isActive);
    if (Array.isArray(body.slotPrices)) pitch.slotPrices = body.slotPrices as SlotPriceConfig[];
    saveDb(db);
    return makeResponse(config, {
      id: pitch.id,
      name: pitch.name,
      pitchType: pitch.pitchType === "SAN_5" ? "5" : pitch.pitchType === "SAN_11" ? "11" : "7",
      isActive: pitch.isActive,
      venueId: pitch.venueId,
      slotPrices: pitch.slotPrices,
    });
  }

  if (method === "DELETE" && adminPitchMatch) {
    const pitchId = Number(adminPitchMatch[1]);
    const { pitch } = requirePitchOwnership(db, config, currentUser, pitchId);
    pitch.isActive = false;
    saveDb(db);
    return makeResponse(config, { success: true });
  }

  const adminBlockSlotMatch = pathname.match(/^\/admin\/pitches\/(\d+)\/block-slot$/);
  if (method === "POST" && adminBlockSlotMatch) {
    const pitchId = Number(adminBlockSlotMatch[1]);
    requirePitchOwnership(db, config, currentUser, pitchId);
    const blockDate = String(body.blockDate || "").trim();
    const timeSlotId = Number(body.timeSlotId);
    const reason = String(body.reason || "Bảo trì sân").trim();
    if (!blockDate || !Number.isFinite(timeSlotId) || timeSlotId <= 0) {
      makeError(config, 400, "Thiếu thông tin ngày hoặc khung giờ cần khóa.");
    }
    const existing = db.slotBlocks.find(
      (b) => b.pitchId === pitchId && b.blockDate === blockDate && b.timeSlotId === timeSlotId,
    );
    if (existing) {
      existing.reason = reason;
      saveDb(db);
      return makeResponse(config, { success: true, data: existing });
    }
    const created: StoredSlotBlock = {
      pitchId,
      blockDate,
      timeSlotId,
      reason,
    };
    db.slotBlocks.push(created);
    saveDb(db);
    return makeResponse(config, { success: true, data: created }, 201);
  }

  if (method === "DELETE" && adminBlockSlotMatch) {
    const pitchId = Number(adminBlockSlotMatch[1]);
    requirePitchOwnership(db, config, currentUser, pitchId);
    const blockDate = String(params.get("blockDate") || body.blockDate || "").trim();
    const timeSlotId = Number(params.get("timeSlotId") ?? body.timeSlotId);
    if (!blockDate || !Number.isFinite(timeSlotId) || timeSlotId <= 0) {
      makeError(config, 400, "Thiếu thông tin ngày hoặc khung giờ cần mở khóa.");
    }
    db.slotBlocks = db.slotBlocks.filter(
      (b) => !(b.pitchId === pitchId && b.blockDate === blockDate && b.timeSlotId === timeSlotId),
    );
    saveDb(db);
    return makeResponse(config, { success: true });
  }

  const adminServicesMatch = pathname.match(/^\/admin\/venues\/(\d+)\/services$/);
  if (method === "GET" && adminServicesMatch) {
    const venueId = Number(adminServicesMatch[1]);
    requireVenueOwnership(db, config, currentUser, venueId);
    return makeResponse(config, db.services.filter((s) => s.venueId === venueId));
  }
  if (method === "POST" && adminServicesMatch) {
    const venueId = Number(adminServicesMatch[1]);
    requireVenueOwnership(db, config, currentUser, venueId);
    const item: StoredService = {
      id: db.seq.service++,
      venueId,
      name: String(body.name || "Dịch vụ mới"),
      description: body.description ? String(body.description) : null,
      price: Number(body.price || 20000),
      unit: String(body.unit || "Lượt"),
      status: "ACTIVE",
    };
    db.services.push(item);
    saveDb(db);
    return makeResponse(config, item, 201);
  }

  const adminServiceItemMatch = pathname.match(/^\/admin\/services\/(\d+)$/);
  if (method === "PUT" && adminServiceItemMatch) {
    const serviceId = Number(adminServiceItemMatch[1]);
    const item = db.services.find((s) => s.id === serviceId);
    if (!item) makeError(config, 404, "Không tìm thấy dịch vụ.");
    requireVenueOwnership(db, config, currentUser, item.venueId);
    if (body.name) item.name = String(body.name);
    if (body.description !== undefined) item.description = body.description ? String(body.description) : null;
    if (body.price !== undefined) item.price = Number(body.price);
    if (body.unit) item.unit = String(body.unit);
    if (body.status === "ACTIVE" || body.status === "INACTIVE") item.status = body.status;
    saveDb(db);
    return makeResponse(config, item);
  }
  if (method === "DELETE" && adminServiceItemMatch) {
    const serviceId = Number(adminServiceItemMatch[1]);
    const item = db.services.find((s) => s.id === serviceId);
    if (!item) makeError(config, 404, "Không tìm thấy dịch vụ.");
    requireVenueOwnership(db, config, currentUser, item.venueId);
    db.services = db.services.filter((s) => s.id !== serviceId);
    saveDb(db);
    return makeResponse(config, { success: true });
  }

  // ==================== 7. ADMIN BOOKINGS, SCHEDULES & STATS ====================
  if (method === "GET" && pathname === "/admin/bookings") {
    if (currentUser && currentUser.role === "CLIENT") {
      makeError(config, 403, "Bạn không có quyền Chủ sân để thực hiện thao tác này.");
    }
    const ownedVenueIds = new Set(
      db.venues
        .filter((v) => isVenueOwnedByUser(v, currentUser))
        .map((v) => v.id),
    );
    const venueIdParam = params.get("venueId");
    const filterVenueId = venueIdParam && venueIdParam !== "all" ? Number(venueIdParam) : null;
    const content = db.bookings
      .filter((b) => {
        const p = db.pitches.find((x) => x.id === b.pitchId);
        if (!p || !ownedVenueIds.has(p.venueId)) return false;
        if (filterVenueId && p.venueId !== filterVenueId) return false;
        return true;
      })
      .map((b) => {
        const p = db.pitches.find((x) => x.id === b.pitchId);
        const v = p ? db.venues.find((x) => x.id === p.venueId) : undefined;
        const ts = db.timeSlots.find((s) => s.timeSlotId === b.timeSlotId);
        const { pitchPrice, serviceTotal, addOns } = getBookingBreakdown(b);
        return {
          id: b.id,
          bookingCode: b.bookingCode,
          customerName: b.customerName,
          customerPhone: b.customerPhone,
          venueName: v?.name ?? "",
          pitchName: p?.name ?? "",
          bookingDate: b.bookingDate,
          startTime: ts?.startTime ?? "17:30",
          endTime: ts?.endTime ?? "19:00",
          pitchPrice,
          serviceTotal,
          totalPrice: pitchPrice + serviceTotal,
          depositAmount: b.depositAmount,
          status: b.status,
          depositReportStatus: b.depositReportStatus,
          reportedAmount: b.reportedAmount,
          depositNote: b.clientMessage || null,
          clientNote: b.clientMessage || null,
          addOns,
        };
      });
    return makeResponse(config, { content, totalPages: 1, totalElements: content.length });
  }

  if (method === "GET" && pathname === "/admin/bookings/schedules") {
    if (currentUser && currentUser.role === "CLIENT") {
      makeError(config, 403, "Bạn không có quyền Chủ sân để thực hiện thao tác này.");
    }
    const ownedVenueIds = new Set(
      db.venues
        .filter((v) => isVenueOwnedByUser(v, currentUser))
        .map((v) => v.id),
    );
    const dateStr = params.get("date") || getLocalTodayStr();
    const venueIdParam = params.get("venueId");
    const filterVenueId = venueIdParam && venueIdParam !== "ALL" && venueIdParam !== "all" ? Number(venueIdParam) : null;
    const activeStatuses = new Set(["PENDING", "WAITING_FOR_DEPOSIT", "CONFIRMED", "COMPLETED", "NO_SHOW"]);

    const schedules = db.pitches
      .filter((p) => p.isActive && ownedVenueIds.has(p.venueId) && (!filterVenueId || p.venueId === filterVenueId))
      .map((p) => {
        const v = db.venues.find((x) => x.id === p.venueId);
        return {
          pitchId: p.id,
          pitchName: p.name,
          venueName: v?.name ?? "",
          slots: db.timeSlots.map((ts) => {
            const blk = db.slotBlocks.find(
              (b) => b.pitchId === p.id && b.blockDate === dateStr && b.timeSlotId === ts.timeSlotId,
            );
            const booking = db.bookings.find(
              (b) =>
                b.pitchId === p.id &&
                b.bookingDate === dateStr &&
                b.timeSlotId === ts.timeSlotId &&
                activeStatuses.has(b.status),
            );
            let status: "AVAILABLE" | "BOOKED" | "MAINTENANCE" = "AVAILABLE";
            if (blk) status = "MAINTENANCE";
            else if (booking) status = "BOOKED";
            return {
              timeSlotId: ts.timeSlotId,
              slotNumber: ts.slotNumber,
              startTime: ts.startTime,
              endTime: ts.endTime,
              status,
              customerName: booking?.customerName ?? (blk ? blk.reason : null),
              customerPhone: booking?.customerPhone ?? null,
              depositAmount: booking?.depositAmount ?? 0,
              price: getSlotPriceForDate(p, ts.slotNumber, dateStr),
            };
          }),
        };
      });
    return makeResponse(config, schedules);
  }

  const adminStatusMatch = pathname.match(/^\/admin\/bookings\/(\d+)\/status$/);
  if (method === "PATCH" && adminStatusMatch) {
    const bookingId = Number(adminStatusMatch[1]);
    const booking = db.bookings.find((b) => b.id === bookingId);
    if (!booking) makeError(config, 404, "Không tìm thấy đơn.");
    const pitch = db.pitches.find((p) => p.id === booking.pitchId);
    if (!pitch) makeError(config, 404, "Không tìm thấy sân con của đơn.");
    requireVenueOwnership(db, config, currentUser, pitch.venueId);
    const raw = String(body.status || "").toUpperCase();
    const oldStatus = booking.status;
    booking.status =
      raw === "BOOKED" || raw === "CONFIRMED"
        ? "CONFIRMED"
        : raw === "COMPLETED"
        ? "COMPLETED"
        : raw === "NO_SHOW"
        ? "NO_SHOW"
        : raw === "REJECTED"
        ? "REJECTED"
        : "CANCELLED";
    if (booking.status === "CONFIRMED") {
      booking.depositReportStatus = "CONFIRMED";
      booking.expiresAt = null;
      db.notifications.unshift({
        id: db.seq.notification++,
        userId: booking.userId,
        type: "DEPOSIT_CONFIRMED",
        title: "Chủ sân đã xác nhận cọc",
        message: `Đơn ${booking.bookingCode} đã được xác nhận cọc.`,
        targetType: "BOOKING",
        targetId: String(booking.id),
        read: false,
        createdAt: new Date().toISOString(),
        readAt: null,
      });
    } else if (booking.status === "REJECTED") {
      booking.depositReportStatus = "REJECTED";
      booking.expiresAt = null;
      db.notifications.unshift({
        id: db.seq.notification++,
        userId: booking.userId,
        type: "DEPOSIT_REJECTED",
        title: "Chủ sân từ chối xác nhận cọc",
        message: `Đơn ${booking.bookingCode} bị từ chối${body.adminNote ? `: ${String(body.adminNote)}` : "."}`,
        targetType: "BOOKING",
        targetId: String(booking.id),
        read: false,
        createdAt: new Date().toISOString(),
        readAt: null,
      });
    }
    booking.adminNote = String(body.adminNote || booking.adminNote || "");
    booking.updatedAt = new Date().toISOString();

    db.activityLogs.unshift({
      id: db.seq.log++,
      userId: currentUser?.id ?? 1,
      userName: currentUser?.username ?? "Chủ sân",
      actionType: `STATUS_${booking.status}`,
      targetType: "BOOKING",
      targetId: String(bookingId),
      description: booking.adminNote || `Chuyển đơn ${booking.bookingCode} sang ${booking.status}`,
      oldValue: oldStatus,
      newValue: booking.status,
      createdAt: booking.updatedAt,
    });
    saveDb(db);
    return makeResponse(config, { success: true });
  }

  const adminBookingDetailMatch = pathname.match(/^\/admin\/bookings\/(\d+)$/);
  if (method === "GET" && adminBookingDetailMatch) {
    const bookingId = Number(adminBookingDetailMatch[1]);
    const b = db.bookings.find((x) => x.id === bookingId);
    if (!b) makeError(config, 404, "Không tìm thấy đơn.");
    const p = db.pitches.find((x) => x.id === b.pitchId);
    if (!p) makeError(config, 404, "Không tìm thấy sân con của đơn.");
    const v = requireVenueOwnership(db, config, currentUser, p.venueId);
    const ts = db.timeSlots.find((s) => s.timeSlotId === b.timeSlotId);
    const { pitchPrice, serviceTotal, addOns } = getBookingBreakdown(b);
    return makeResponse(config, {
      id: b.id,
      bookingCode: b.bookingCode,
      venueId: v.id,
      venueName: v.name,
      pitchName: p.name,
      bookingDate: b.bookingDate,
      startTime: ts?.startTime ?? "17:30",
      endTime: ts?.endTime ?? "19:00",
      status: b.status,
      customerName: b.customerName,
      customerPhone: b.customerPhone,
      customerEmail: b.customerEmail,
      pitchPrice,
      serviceTotal,
      totalPrice: pitchPrice + serviceTotal,
      depositAmount: b.depositAmount,
      paymentStatus: b.depositReportStatus ?? "PENDING",
      reportedAmount: b.reportedAmount,
      depositReportStatus: b.depositReportStatus,
      depositNote: b.clientMessage || null,
      clientNote: b.clientMessage || null,
      adminNote: b.adminNote,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
      addOns,
    });
  }

  const availSvcMatch = pathname.match(/^\/admin\/bookings\/(\d+)\/available-services$/);
  if (method === "GET" && availSvcMatch) {
    const bookingId = Number(availSvcMatch[1]);
    const b = db.bookings.find((x) => x.id === bookingId);
    if (!b) makeError(config, 404, "Không tìm thấy đơn.");
    const p = db.pitches.find((x) => x.id === b.pitchId);
    if (!p) makeError(config, 404, "Không tìm thấy sân con của đơn.");
    requireVenueOwnership(db, config, currentUser, p.venueId);
    return makeResponse(config, db.services.filter((s) => s.venueId === p.venueId && s.status === "ACTIVE"));
  }

  const settleMatch = pathname.match(/^\/admin\/bookings\/(\d+)\/settle$/);
  if (method === "POST" && settleMatch) {
    const bookingId = Number(settleMatch[1]);
    const b = db.bookings.find((x) => x.id === bookingId);
    if (!b) makeError(config, 404, "Không tìm thấy đơn.");
    const p = db.pitches.find((x) => x.id === b.pitchId);
    if (!p) makeError(config, 404, "Không tìm thấy sân con của đơn.");
    const v = requireVenueOwnership(db, config, currentUser, p.venueId);
    const ts = db.timeSlots.find((s) => s.timeSlotId === b.timeSlotId);
    const { pitchPrice, addOns: existingAddOns } = getBookingBreakdown(b);
    const { addOns: newAddOns } = buildAddOnsFromInput(db, body.services);
    const mergedAddOns: StoredBookingAddOn[] = [
      ...existingAddOns,
      ...newAddOns.map((a, idx) => ({ ...a, id: existingAddOns.length + idx + 1 })),
    ];
    const totalServiceAmount = mergedAddOns.reduce((sum, a) => sum + a.totalPrice, 0);
    const oldStatus = b.status;
    b.pitchPrice = pitchPrice;
    b.addOns = mergedAddOns;
    b.totalPrice = pitchPrice + totalServiceAmount;
    b.status = "COMPLETED";
    b.adminNote = String(body.adminNote || "Đã chốt hóa đơn hoàn tất");
    b.updatedAt = new Date().toISOString();
    db.activityLogs.unshift({
      id: db.seq.log++,
      userId: currentUser?.id ?? 1,
      userName: currentUser?.username ?? "Chủ sân",
      actionType: "SETTLE_BOOKING",
      targetType: "BOOKING",
      targetId: String(bookingId),
      description: `Chốt hóa đơn ${b.bookingCode} (${b.totalPrice.toLocaleString("vi-VN")}đ)`,
      oldValue: oldStatus,
      newValue: "COMPLETED",
      createdAt: b.updatedAt,
    });
    saveDb(db);
    return makeResponse(config, {
      id: b.id,
      bookingCode: b.bookingCode,
      venueId: v.id,
      venueName: v.name,
      pitchName: p.name,
      bookingDate: b.bookingDate,
      startTime: ts?.startTime ?? "17:30",
      endTime: ts?.endTime ?? "19:00",
      status: b.status,
      customerName: b.customerName,
      customerPhone: b.customerPhone,
      customerEmail: b.customerEmail,
      pitchPrice,
      serviceTotal: totalServiceAmount,
      totalPrice: b.totalPrice,
      depositAmount: b.depositAmount,
      paymentStatus: "PAID",
      depositNote: b.clientMessage || null,
      clientNote: b.clientMessage || null,
      adminNote: b.adminNote,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
      addOns: mergedAddOns,
    });
  }

  const invoiceMatch = pathname.match(/^\/(?:admin|player)\/bookings\/(\d+)\/invoice\.pdf$/);
  if (method === "GET" && invoiceMatch) {
    const bookingId = Number(invoiceMatch[1]);
    const b = db.bookings.find((x) => x.id === bookingId);
    const text = `SOCCER BOOKER INVOICE\nCode: ${b?.bookingCode ?? bookingId}\nCustomer: ${b?.customerName ?? "Demo"}\nDate: ${b?.bookingDate ?? ""}\nTotal: ${b?.totalPrice ?? 0} VND\nDeposit: ${b?.depositAmount ?? 0} VND\nStatus: ${b?.status ?? ""}\n`;
    return makeResponse(config, new Blob([text], { type: "application/pdf" }));
  }

  if (method === "GET" && pathname === "/admin/dashboard/stats") {
    if (currentUser && currentUser.role === "CLIENT") {
      makeError(config, 403, "Bạn không có quyền Chủ sân để thực hiện thao tác này.");
    }
    const ownedVenueIds = new Set(
      db.venues
        .filter((v) => isVenueOwnedByUser(v, currentUser))
        .map((v) => v.id),
    );
    const facilityIdParam = params.get("facilityId");
    const filterVenueId =
      facilityIdParam && facilityIdParam !== "ALL" && facilityIdParam !== "all"
        ? Number(facilityIdParam)
        : null;
    const timeRange = params.get("timeRange");
    const startDate = params.get("startDate");
    const endDate = params.get("endDate");
    const relevantPitches = db.pitches.filter(
      (p) => p.isActive && ownedVenueIds.has(p.venueId) && (!filterVenueId || p.venueId === filterVenueId),
    );
    const pitchIds = new Set(relevantPitches.map((p) => p.id));
    const allFacilityBookings = db.bookings.filter((b) => pitchIds.has(b.pitchId));
    const relevantBookings = allFacilityBookings.filter((b) =>
      isBookingInTimeRange(b.bookingDate, timeRange, startDate, endDate),
    );
    const paidBookings = relevantBookings.filter(
      (b) => b.status === "CONFIRMED" || b.status === "COMPLETED",
    );
    let pitchRevenue = 0;
    let serviceRevenue = 0;
    let actualUsedHours = 0;
    const serviceMap = new Map<
      number,
      { serviceId: number; serviceName: string; unit: string; quantitySold: number; revenue: number }
    >();

    for (const b of paidBookings) {
      const { pitchPrice, serviceTotal, addOns } = getBookingBreakdown(b);
      pitchRevenue += pitchPrice;
      serviceRevenue += serviceTotal;
      const ts = db.timeSlots.find((s) => s.timeSlotId === b.timeSlotId);
      actualUsedHours += parseSlotHours(ts);
      for (const a of addOns) {
        const existing = serviceMap.get(a.serviceId);
        if (existing) {
          existing.quantitySold += a.quantity;
          existing.revenue += a.totalPrice;
        } else {
          serviceMap.set(a.serviceId, {
            serviceId: a.serviceId,
            serviceName: a.serviceName,
            unit: a.unit,
            quantitySold: a.quantity,
            revenue: a.totalPrice,
          });
        }
      }
    }

    const totalRevenue = pitchRevenue + serviceRevenue;
    const canceledBookings = relevantBookings.filter((b) =>
      ["CANCELLED", "REJECTED", "EXPIRED"].includes(b.status),
    ).length;
    const uniqueCustomers = new Set(relevantBookings.map((b) => b.userId)).size;
    const totalSlots = Math.max(relevantPitches.length * 6, 1);
    const occupancyRate = Math.min(100, Math.round((relevantBookings.length / totalSlots) * 100));

    const pitchPerformances = relevantPitches
      .map((p) => {
        const list = relevantBookings.filter((b) => b.pitchId === p.id);
        const paidList = list.filter((b) => b.status === "CONFIRMED" || b.status === "COMPLETED");
        let pPitchRev = 0;
        let pSvcRev = 0;
        for (const b of paidList) {
          const { pitchPrice, serviceTotal } = getBookingBreakdown(b);
          pPitchRev += pitchPrice;
          pSvcRev += serviceTotal;
        }
        return {
          pitchId: p.id,
          pitchName: p.name,
          bookingCount: list.filter((b) => ["CONFIRMED", "COMPLETED", "WAITING_FOR_DEPOSIT"].includes(b.status)).length,
          pitchRevenue: pPitchRev,
          serviceRevenue: pSvcRev,
          revenue: pPitchRev + pSvcRev,
        };
      })
      .sort((a, b) => b.bookingCount - a.bookingCount);

    const serviceBreakdown = Array.from(serviceMap.values()).sort(
      (a, b) => b.revenue - a.revenue || b.quantitySold - a.quantitySold || a.serviceId - b.serviceId,
    );

    const monthMap = new Map<
      string,
      { month: string; label: string; pitchRevenue: number; serviceRevenue: number; totalRevenue: number; bookingCount: number }
    >();
    for (const b of allFacilityBookings) {
      if (b.status !== "CONFIRMED" && b.status !== "COMPLETED") continue;
      const month = b.bookingDate.slice(0, 7);
      if (!/^\d{4}-\d{2}$/.test(month)) continue;
      const { pitchPrice, serviceTotal } = getBookingBreakdown(b);
      const entry = monthMap.get(month) ?? {
        month,
        label: formatMonthLabel(month),
        pitchRevenue: 0,
        serviceRevenue: 0,
        totalRevenue: 0,
        bookingCount: 0,
      };
      entry.pitchRevenue += pitchPrice;
      entry.serviceRevenue += serviceTotal;
      entry.totalRevenue += pitchPrice + serviceTotal;
      entry.bookingCount += 1;
      monthMap.set(month, entry);
    }
    const monthlyRevenue = Array.from(monthMap.values()).sort((a, b) => a.month.localeCompare(b.month));

    return makeResponse(config, {
      totalRevenue,
      pitchRevenue,
      serviceRevenue,
      totalBookings: relevantBookings.length,
      canceledBookings,
      uniqueCustomers,
      occupancyRate,
      actualUsedHours: Number(actualUsedHours.toFixed(1)),
      pitchPerformances,
      serviceBreakdown,
      monthlyRevenue,
    });
  }

  if (method === "GET" && pathname === "/admin/dashboard/recent-orders") {
    if (currentUser && currentUser.role === "CLIENT") {
      makeError(config, 403, "Bạn không có quyền Chủ sân để thực hiện thao tác này.");
    }
    const ownedVenueIds = new Set(
      db.venues
        .filter((v) => isVenueOwnedByUser(v, currentUser))
        .map((v) => v.id),
    );
    const facilityIdParam = params.get("facilityId") || params.get("venueId");
    const filterVenueId =
      facilityIdParam && facilityIdParam !== "ALL" && facilityIdParam !== "all"
        ? Number(facilityIdParam)
        : null;
    const timeRange = params.get("timeRange");
    const startDate = params.get("startDate");
    const endDate = params.get("endDate");
    const recent = db.bookings
      .filter((b) => {
        const p = db.pitches.find((x) => x.id === b.pitchId);
        if (!p || !ownedVenueIds.has(p.venueId)) return false;
        if (filterVenueId && p.venueId !== filterVenueId) return false;
        return isBookingInTimeRange(b.bookingDate, timeRange, startDate, endDate);
      })
      .slice(0, 8)
      .map((b) => {
        const p = db.pitches.find((x) => x.id === b.pitchId);
        const ts = db.timeSlots.find((s) => s.timeSlotId === b.timeSlotId);
        return {
          id: b.bookingCode || `#${b.id}`,
          customerName: b.customerName,
          fieldName: p?.name ?? `Sân #${b.pitchId}`,
          bookingTime: `${b.bookingDate} ${ts?.startTime ?? "17:30"}`,
          price: b.totalPrice,
          status: b.status,
        };
      });
    return makeResponse(config, recent);
  }

  if (method === "GET" && pathname === "/admin/activity-logs") {
    const size = Number(params.get("size") || 10);
    const page = Number(params.get("page") || 0);
    const slice = db.activityLogs.slice(page * size, page * size + size);
    return makeResponse(config, {
      content: slice,
      totalPages: Math.max(1, Math.ceil(db.activityLogs.length / size)),
      totalElements: db.activityLogs.length,
      size,
      number: page,
    });
  }

  // ==================== 7.5. MATCH POSTS (FACEBOOK-STYLE FEED) ====================
  if (method === "GET" && pathname === "/match-posts") {
    const teamSize = params.get("teamSize")?.trim() || "";
    const skillLevel = params.get("skillLevel")?.trim() || "";
    const costSplit = params.get("costSplit")?.trim() || "";
    const status = params.get("status")?.trim() || "";
    const q = normalizeViText(params.get("q") || "");

    const filtered = db.matchPosts
      .filter((post) => {
        if (teamSize && post.teamSize !== teamSize) return false;
        if (skillLevel && post.skillLevel !== skillLevel) return false;
        if (costSplit && post.costSplit !== costSplit) return false;
        if (status && post.status !== status) return false;
        if (q) {
          const searchablePhone = currentUser ? post.contactPhone : "";
          const haystack = normalizeViText(
            `${post.caption} ${post.venueName} ${post.authorName} ${post.teamName} ${post.timeRange} ${searchablePhone}`,
          );
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((post) => {
        if (currentUser) {
          return {
            ...post,
            phoneHidden: false,
          };
        }
        return {
          ...post,
          contactPhone: null,
          phoneHidden: true,
          comments: post.comments.map((comment) => {
            const { contactPhone: _omitted, ...rest } = comment;
            return rest;
          }),
        };
      });

    return makeResponse(config, filtered);
  }

  if (method === "POST" && pathname === "/match-posts") {
    if (!currentUser) {
      makeError(config, 401, "Vui lòng đăng nhập để đăng bài tìm kèo.");
    }
    const teamSize = String(body.teamSize || "") as MatchPostTeamSize;
    const skillLevel = String(body.skillLevel || "") as MatchPostSkillLevel;
    const costSplit = String(body.costSplit || "") as MatchPostCostSplit;
    const venueName = String(body.venueName || "").trim();
    const venueId = body.venueId ? Number(body.venueId) : null;
    const hasBookedPitch = Boolean(body.hasBookedPitch);
    const matchDate = String(body.matchDate || "").trim();
    const timeRange = String(body.timeRange || "").trim();
    const contactPhone = String(body.contactPhone || "").trim();
    const caption = String(body.caption || "").trim();
    const teamName = String(body.teamName || currentUser.username).trim();

    if (!VALID_TEAM_SIZES.includes(teamSize)) {
      makeError(config, 400, "Loại sân không hợp lệ (5v5, 7v7, 11v11).");
    }
    if (!venueName) {
      makeError(config, 400, "Vui lòng chọn sân bóng hoặc nhập khu vực thi đấu.");
    }
    if (!matchDate || !timeRange) {
      makeError(config, 400, "Vui lòng chọn ngày đá và khung giờ thi đấu.");
    }
    if (!VALID_SKILL_LEVELS.includes(skillLevel)) {
      makeError(config, 400, "Trình độ không hợp lệ.");
    }
    if (!VALID_COST_SPLITS.includes(costSplit)) {
      makeError(config, 400, "Hình thức chia tiền sân không hợp lệ.");
    }
    if (!VN_PHONE_REGEX.test(contactPhone)) {
      makeError(config, 400, "Số điện thoại liên hệ không đúng định dạng Việt Nam (10 số, bắt đầu bằng 03/05/07/08/09).");
    }
    if (!caption) {
      makeError(config, 400, "Vui lòng nhập nội dung bài đăng tìm kèo.");
    }

    const nowIso = new Date().toISOString();
    const newPost: StoredMatchPost = {
      id: db.seq.matchPost++,
      authorUserId: currentUser.id,
      authorName: currentUser.username,
      teamName,
      teamSize,
      venueId,
      venueName,
      hasBookedPitch,
      matchDate,
      timeRange,
      skillLevel,
      costSplit,
      contactPhone,
      caption,
      status: "OPEN",
      comments: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.matchPosts.unshift(newPost);
    saveDb(db);
    return makeResponse(config, newPost, 201);
  }

  const matchPostStatusMatch = pathname.match(/^\/match-posts\/(\d+)\/status$/);
  if (method === "PATCH" && matchPostStatusMatch) {
    if (!currentUser) {
      makeError(config, 401, "Vui lòng đăng nhập để thực hiện thao tác này.");
    }
    const postId = Number(matchPostStatusMatch[1]);
    const post = db.matchPosts.find((p) => p.id === postId);
    if (!post) {
      makeError(config, 404, "Không tìm thấy bài đăng tìm kèo.");
    }
    if (post.authorUserId !== currentUser.id) {
      makeError(config, 403, "Chỉ tác giả bài đăng mới có quyền thay đổi trạng thái.");
    }
    const nextStatus = String(body.status || "") as MatchPostStatus;
    if (!VALID_MATCH_STATUSES.includes(nextStatus)) {
      makeError(config, 400, "Trạng thái bài đăng không hợp lệ.");
    }
    post.status = nextStatus;
    post.updatedAt = new Date().toISOString();
    saveDb(db);
    return makeResponse(config, post);
  }

  const matchPostCommentMatch = pathname.match(/^\/match-posts\/(\d+)\/comments$/);
  if (method === "POST" && matchPostCommentMatch) {
    if (!currentUser) {
      makeError(config, 401, "Vui lòng đăng nhập để bình luận nhận kèo.");
    }
    const postId = Number(matchPostCommentMatch[1]);
    const post = db.matchPosts.find((p) => p.id === postId);
    if (!post) {
      makeError(config, 404, "Không tìm thấy bài đăng tìm kèo.");
    }
    const message = String(body.message || "").trim();
    const contactPhone = body.contactPhone ? String(body.contactPhone).trim() : undefined;
    if (!message) {
      makeError(config, 400, "Vui lòng nhập nội dung bình luận.");
    }
    if (contactPhone && !VN_PHONE_REGEX.test(contactPhone)) {
      makeError(config, 400, "Số điện thoại liên hệ không đúng định dạng Việt Nam.");
    }

    const nowIso = new Date().toISOString();
    const newComment: StoredMatchPostComment = {
      id: db.seq.matchPostComment++,
      authorUserId: currentUser.id,
      authorName: currentUser.username,
      ...(contactPhone ? { contactPhone } : {}),
      message,
      createdAt: nowIso,
    };

    post.comments.push(newComment);
    post.updatedAt = nowIso;

    if (post.authorUserId !== currentUser.id) {
      db.notifications.unshift({
        id: db.seq.notification++,
        userId: post.authorUserId,
        type: "MATCH_COMMENT",
        title: "Có đội bình luận nhận kèo",
        message: `${currentUser.username} vừa bình luận vào bài tìm kèo tại ${post.venueName}.`,
        targetType: "MATCH_POST",
        targetId: String(post.id),
        read: false,
        createdAt: nowIso,
        readAt: null,
      });
    }

    saveDb(db);
    return makeResponse(config, newComment, 201);
  }

  const matchPostDeleteMatch = pathname.match(/^\/match-posts\/(\d+)$/);
  if (method === "DELETE" && matchPostDeleteMatch) {
    if (!currentUser) {
      makeError(config, 401, "Vui lòng đăng nhập để thực hiện thao tác này.");
    }
    const postId = Number(matchPostDeleteMatch[1]);
    const index = db.matchPosts.findIndex((p) => p.id === postId);
    if (index === -1) {
      makeError(config, 404, "Không tìm thấy bài đăng tìm kèo.");
    }
    if (db.matchPosts[index].authorUserId !== currentUser.id) {
      makeError(config, 403, "Chỉ tác giả bài đăng mới có quyền xóa bài viết.");
    }
    db.matchPosts.splice(index, 1);
    saveDb(db);
    return makeResponse(config, { success: true, id: postId });
  }

  // ==================== 8. NOTIFICATIONS ====================
  if (method === "GET" && pathname === "/notifications") {
    const userId = currentUser?.id;
    const list = db.notifications.filter((n) => !userId || !n.userId || n.userId === userId);
    return makeResponse(config, { content: list.slice(0, 12), totalElements: list.length, totalPages: 1, size: 12, number: 0 });
  }
  if (method === "GET" && pathname === "/notifications/unread-count") {
    const userId = currentUser?.id;
    const unreadCount = db.notifications.filter((n) => (!userId || !n.userId || n.userId === userId) && !n.read).length;
    return makeResponse(config, { unreadCount });
  }
  const notifReadMatch = pathname.match(/^\/notifications\/(\d+)\/read$/);
  if (method === "PATCH" && notifReadMatch) {
    const id = Number(notifReadMatch[1]);
    const item = db.notifications.find((n) => n.id === id);
    if (item) {
      item.read = true;
      item.readAt = new Date().toISOString();
      saveDb(db);
    }
    return makeResponse(config, item ?? {});
  }
  if (method === "PATCH" && pathname === "/notifications/read-all") {
    const nowIso = new Date().toISOString();
    for (const n of db.notifications) {
      n.read = true;
      n.readAt = nowIso;
    }
    saveDb(db);
    return makeResponse(config, { success: true });
  }

  // Default fallback for unhandled endpoints in demo mode
  return makeResponse(config, {});
};
