import type { LucideIcon } from "lucide-react";

export interface PitchPerformanceDto {
  pitchId: number;
  pitchName: string;
  bookingCount: number;
  pitchRevenue?: number;
  serviceRevenue?: number;
  revenue: number;
}

export interface ServiceRevenueBreakdownDto {
  serviceId: number;
  serviceName: string;
  unit: string;
  quantitySold: number;
  revenue: number;
}

export interface MonthlyRevenueDto {
  month: string;
  label: string;
  pitchRevenue: number;
  serviceRevenue: number;
  totalRevenue: number;
  bookingCount: number;
}

export interface DashboardStatsResponse {
  totalRevenue: number;
  pitchRevenue?: number;
  serviceRevenue?: number;
  totalBookings: number;
  canceledBookings: number;
  uniqueCustomers: number;
  occupancyRate: number;
  actualUsedHours?: number;
  pitchPerformances: PitchPerformanceDto[];
  serviceBreakdown?: ServiceRevenueBreakdownDto[];
  monthlyRevenue?: MonthlyRevenueDto[];
}

export interface RecentOrderDto {
  id: string;
  customerName: string;
  fieldName: string;
  bookingTime: string;
  price: number;
  status: string;
}

export interface DashboardStatCard {
  title: string;
  value: string;
  icon: LucideIcon;
  trend: {
    value: string;
    direction: "up" | "down";
  };
}

export interface TournamentTeam {
  id: number;
  name: string;
  logoUrl?: string;
}

export interface TournamentMatch {
  id: number;
  homeTeamId: number | null; // null if BYE or TBD
  awayTeamId: number | null; // null if BYE or TBD
  homeScore?: number;
  awayScore?: number;
  roundNumber: number;
  nextMatchId?: number; // Used for Knockout bracket
  status: "SCHEDULED" | "IN_PROGRESS" | "FINISHED";
}

export interface TeamStanding {
  teamId: number;
  teamName: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

export interface TopPlayerStatDto {
  playerId: number;
  playerName: string;
  teamId: number;
  teamName: string;
  totalValue: number;
}
