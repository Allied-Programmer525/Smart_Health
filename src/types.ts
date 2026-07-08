/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Role = 'Admin' | 'District Admin' | 'PHC Admin' | 'Doctor' | 'Lab Staff' | 'Pharmacist';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  healthCentreId: string;
  healthCentreName: string;
  avatar?: string;
}

export type CentreType = 'PHC' | 'CHC';

export interface HealthCentre {
  id: string;
  name: string;
  type: CentreType;
  district: string;
  block: string;
  latitude: number;
  longitude: number;
  bedsTotal: number;
  bedsOccupied: number;
  doctorCount: number;
  doctorPresent: number;
  staffCount: number;
  distanceToDistrictCentreKm: number;
}

export interface Medicine {
  id: string;
  name: string;
  category: string;
  batchNo: string;
  expiryDate: string; // ISO String or YYYY-MM-DD
  stock: number;
  threshold: number;
  predictedDemand: number; // For ML forecasting
  healthCentreId: string;
}

export type PatientType = 'OPD' | 'IPD';

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  contact: string;
  type: PatientType;
  bedId?: string;
  complaint: string;
  status: 'Registered' | 'Triage' | 'Under Treatment' | 'Discharged';
  registeredAt: string;
  diagnosedBy?: string;
  healthCentreId: string;
}

export interface Bed {
  id: string;
  number: string;
  type: 'General' | 'ICU' | 'Maternity' | 'Pediatric';
  occupied: boolean;
  patientId?: string;
  patientName?: string;
  healthCentreId: string;
}

export interface DoctorAttendance {
  id: string;
  doctorName: string;
  specialty: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: 'Present' | 'Absent' | 'On Leave';
  predictedAttendance: boolean; // ML forecast if they will be present tomorrow
  healthCentreId: string;
}

export interface LabTest {
  id: string;
  name: string;
  cost: number;
  category: string;
  turnAroundTimeHours: number;
  available: boolean;
  healthCentreId: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: Role;
  action: string;
  module: string;
  description: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'alert' | 'success';
  read: boolean;
  createdAt: string;
}

export interface AIRecommendation {
  id: string;
  type: 'medicine' | 'doctor' | 'bed';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  sourceId: string;
  sourceName: string;
  targetId: string;
  targetName: string;
  item: string;
  quantityOrDetails: string;
  status: 'Pending' | 'Approved' | 'Declined';
  reasoning: string;
}
