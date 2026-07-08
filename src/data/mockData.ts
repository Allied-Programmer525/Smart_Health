/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { HealthCentre, Medicine, Patient, Bed, DoctorAttendance, LabTest, AuditLog, Notification, AIRecommendation, User } from '../types';

export const mockUsers: User[] = [
  {
    id: 'usr-1',
    name: 'Dr. Aarav Mehta',
    email: 'aarav.mehta@smarthealth.gov.in',
    role: 'Admin',
    healthCentreId: 'hc-all',
    healthCentreName: 'District HQ Office',
    avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=150'
  },
  {
    id: 'usr-2',
    name: 'Shree K. G. Patel',
    email: 'kalyanpur.district@smarthealth.gov.in',
    role: 'District Admin',
    healthCentreId: 'hc-all',
    healthCentreName: 'Kalyanpur District HQ',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
  },
  {
    id: 'usr-3',
    name: 'Smt. Priya Sharma',
    email: 'priya.sharma@smarthealth.gov.in',
    role: 'PHC Admin',
    healthCentreId: 'hc-1',
    healthCentreName: 'Kalyanpur CHC',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150'
  },
  {
    id: 'usr-4',
    name: 'Dr. Vivek Anand',
    email: 'vivek.anand@smarthealth.gov.in',
    role: 'Doctor',
    healthCentreId: 'hc-2',
    healthCentreName: 'Vikasnagar PHC',
    avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=150'
  },
  {
    id: 'usr-5',
    name: 'Anjali Deshmukh',
    email: 'anjali.lab@smarthealth.gov.in',
    role: 'Lab Staff',
    healthCentreId: 'hc-1',
    healthCentreName: 'Kalyanpur CHC',
    avatar: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?w=150'
  },
  {
    id: 'usr-6',
    name: 'Ramanlal Trivedi',
    email: 'raman.pharmacist@smarthealth.gov.in',
    role: 'Pharmacist',
    healthCentreId: 'hc-2',
    healthCentreName: 'Vikasnagar PHC',
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150'
  }
];

export const mockHealthCentres: HealthCentre[] = [
  {
    id: 'hc-1',
    name: 'Kalyanpur CHC',
    type: 'CHC',
    district: 'Kalyanpur',
    block: 'Kalyanpur Block A',
    latitude: 22.83,
    longitude: 74.25,
    bedsTotal: 30,
    bedsOccupied: 22,
    doctorCount: 8,
    doctorPresent: 6,
    staffCount: 15,
    distanceToDistrictCentreKm: 0
  },
  {
    id: 'hc-2',
    name: 'Vikasnagar PHC',
    type: 'PHC',
    district: 'Kalyanpur',
    block: 'Kalyanpur Block A',
    latitude: 22.91,
    longitude: 74.15,
    bedsTotal: 6,
    bedsOccupied: 5,
    doctorCount: 2,
    doctorPresent: 2,
    staffCount: 6,
    distanceToDistrictCentreKm: 15
  },
  {
    id: 'hc-3',
    name: 'Rampur PHC',
    type: 'PHC',
    district: 'Kalyanpur',
    block: 'Kalyanpur Block B',
    latitude: 22.75,
    longitude: 74.35,
    bedsTotal: 6,
    bedsOccupied: 1,
    doctorCount: 2,
    doctorPresent: 1,
    staffCount: 5,
    distanceToDistrictCentreKm: 18
  },
  {
    id: 'hc-4',
    name: 'Chandanpur PHC',
    type: 'PHC',
    district: 'Kalyanpur',
    block: 'Kalyanpur Block B',
    latitude: 22.80,
    longitude: 74.45,
    bedsTotal: 8,
    bedsOccupied: 7,
    doctorCount: 3,
    doctorPresent: 1,
    staffCount: 7,
    distanceToDistrictCentreKm: 24
  },
  {
    id: 'hc-5',
    name: 'Sundergarh PHC',
    type: 'PHC',
    district: 'Kalyanpur',
    block: 'Kalyanpur Block C',
    latitude: 22.68,
    longitude: 74.20,
    bedsTotal: 6,
    bedsOccupied: 2,
    doctorCount: 2,
    doctorPresent: 2,
    staffCount: 5,
    distanceToDistrictCentreKm: 22
  },
  {
    id: 'hc-6',
    name: 'Navapura CHC',
    type: 'CHC',
    district: 'Kalyanpur',
    block: 'Kalyanpur Block C',
    latitude: 22.95,
    longitude: 74.32,
    bedsTotal: 25,
    bedsOccupied: 11,
    doctorCount: 6,
    doctorPresent: 4,
    staffCount: 12,
    distanceToDistrictCentreKm: 28
  },
  {
    id: 'hc-7',
    name: 'Gopalpur PHC',
    type: 'PHC',
    district: 'Kalyanpur',
    block: 'Kalyanpur Block A',
    latitude: 22.87,
    longitude: 74.05,
    bedsTotal: 6,
    bedsOccupied: 4,
    doctorCount: 2,
    doctorPresent: 0, // Staffing alert triggered!
    staffCount: 4,
    distanceToDistrictCentreKm: 19
  }
];

export const mockMedicines: Medicine[] = [
  // hc-1 Kalyanpur CHC (Hub)
  { id: 'med-1', name: 'Paracetamol 500mg', category: 'Analgesics', batchNo: 'P-10142', expiryDate: '2026-12-15', stock: 4500, threshold: 1000, predictedDemand: 3800, healthCentreId: 'hc-1' },
  { id: 'med-2', name: 'Amoxicillin 250mg', category: 'Antibiotics', batchNo: 'A-22041', expiryDate: '2026-09-30', stock: 2400, threshold: 500, predictedDemand: 1800, healthCentreId: 'hc-1' },
  { id: 'med-3', name: 'Metformin 500mg', category: 'Antidiabetic', batchNo: 'M-55210', expiryDate: '2027-04-10', stock: 3200, threshold: 800, predictedDemand: 2900, healthCentreId: 'hc-1' },
  { id: 'med-4', name: 'Atorvastatin 10mg', category: 'Cardiovascular', batchNo: 'AT-8902', expiryDate: '2026-08-18', stock: 1500, threshold: 400, predictedDemand: 1200, healthCentreId: 'hc-1' },
  { id: 'med-5', name: 'ORS Packets', category: 'Rehydration', batchNo: 'ORS-901', expiryDate: '2026-07-30', stock: 800, threshold: 300, predictedDemand: 1400, healthCentreId: 'hc-1' },
  { id: 'med-6', name: 'Artesunate 50mg', category: 'Antimalarial', batchNo: 'ART-503', expiryDate: '2026-08-25', stock: 650, threshold: 150, predictedDemand: 300, healthCentreId: 'hc-1' },
  { id: 'med-7', name: 'Cetirizine 10mg', category: 'Antihistamines', batchNo: 'C-7740', expiryDate: '2026-11-20', stock: 3000, threshold: 600, predictedDemand: 2200, healthCentreId: 'hc-1' },

  // hc-2 Vikasnagar PHC (Spoke)
  { id: 'med-8', name: 'Paracetamol 500mg', category: 'Analgesics', batchNo: 'P-10143', expiryDate: '2026-12-15', stock: 120, threshold: 200, predictedDemand: 450, healthCentreId: 'hc-2' }, // Alert: Below threshold
  { id: 'med-9', name: 'Amoxicillin 250mg', category: 'Antibiotics', batchNo: 'A-22045', expiryDate: '2026-09-30', stock: 450, threshold: 150, predictedDemand: 380, healthCentreId: 'hc-2' },
  { id: 'med-10', name: 'ORS Packets', category: 'Rehydration', batchNo: 'ORS-904', expiryDate: '2026-07-28', stock: 45, threshold: 100, predictedDemand: 220, healthCentreId: 'hc-2' }, // Alert: Low stock and high summer demand
  { id: 'med-11', name: 'Metformin 500mg', category: 'Antidiabetic', batchNo: 'M-55212', expiryDate: '2027-02-15', stock: 600, threshold: 150, predictedDemand: 400, healthCentreId: 'hc-2' },
  { id: 'med-12', name: 'Cetirizine 10mg', category: 'Antihistamines', batchNo: 'C-7742', expiryDate: '2026-07-15', stock: 350, threshold: 100, predictedDemand: 250, healthCentreId: 'hc-2' }, // Alert: Near expiry!

  // hc-4 Chandanpur PHC (Spoke with high overcrowding/demand)
  { id: 'med-13', name: 'Paracetamol 500mg', category: 'Analgesics', batchNo: 'P-10145', expiryDate: '2026-10-15', stock: 50, threshold: 200, predictedDemand: 600, healthCentreId: 'hc-4' }, // Alert: Critically low stock!
  { id: 'med-14', name: 'Artesunate 50mg', category: 'Antimalarial', batchNo: 'ART-506', expiryDate: '2026-08-22', stock: 420, threshold: 100, predictedDemand: 180, healthCentreId: 'hc-4' }, // Surplus of antimalarials
  { id: 'med-15', name: 'Amoxicillin 250mg', category: 'Antibiotics', batchNo: 'A-22049', expiryDate: '2026-10-30', stock: 80, threshold: 150, predictedDemand: 410, healthCentreId: 'hc-4' }, // Alert: Low stock

  // hc-7 Gopalpur PHC (Under-resourced Spoke)
  { id: 'med-16', name: 'Paracetamol 500mg', category: 'Analgesics', batchNo: 'P-10149', expiryDate: '2026-12-15', stock: 800, threshold: 150, predictedDemand: 200, healthCentreId: 'hc-7' },
  { id: 'med-17', name: 'Atorvastatin 10mg', category: 'Cardiovascular', batchNo: 'AT-8908', expiryDate: '2026-09-12', stock: 650, threshold: 100, predictedDemand: 80, healthCentreId: 'hc-7' }, // Surplus of statins
  { id: 'med-18', name: 'ORS Packets', category: 'Rehydration', batchNo: 'ORS-912', expiryDate: '2026-08-01', stock: 400, threshold: 100, predictedDemand: 150, healthCentreId: 'hc-7' }
];

export const mockBeds: Bed[] = [
  // hc-1 Kalyanpur CHC (30 beds total, showing sample)
  { id: 'bed-1', number: 'CHC-A1', type: 'General', occupied: true, patientId: 'pt-1', patientName: 'Ramesh Patel', healthCentreId: 'hc-1' },
  { id: 'bed-2', number: 'CHC-A2', type: 'General', occupied: true, patientId: 'pt-2', patientName: 'Sita Devi', healthCentreId: 'hc-1' },
  { id: 'bed-3', number: 'CHC-A3', type: 'General', occupied: false, healthCentreId: 'hc-1' },
  { id: 'bed-4', number: 'CHC-A4', type: 'General', occupied: false, healthCentreId: 'hc-1' },
  { id: 'bed-5', number: 'CHC-ICU1', type: 'ICU', occupied: true, patientId: 'pt-3', patientName: 'Gopal Prasad', healthCentreId: 'hc-1' },
  { id: 'bed-6', number: 'CHC-ICU2', type: 'ICU', occupied: false, healthCentreId: 'hc-1' },
  { id: 'bed-7', number: 'CHC-MAT1', type: 'Maternity', occupied: true, patientId: 'pt-4', patientName: 'Rekha Ben', healthCentreId: 'hc-1' },
  { id: 'bed-8', number: 'CHC-PED1', type: 'Pediatric', occupied: true, patientId: 'pt-5', patientName: 'Chintu Kumar', healthCentreId: 'hc-1' },

  // hc-2 Vikasnagar PHC (6 beds total)
  { id: 'bed-9', number: 'VN-1', type: 'General', occupied: true, patientId: 'pt-6', patientName: 'Lal Singh', healthCentreId: 'hc-2' },
  { id: 'bed-10', number: 'VN-2', type: 'General', occupied: true, patientId: 'pt-7', patientName: 'Meera Bai', healthCentreId: 'hc-2' },
  { id: 'bed-11', number: 'VN-3', type: 'Maternity', occupied: true, patientId: 'pt-8', patientName: 'Savita Parmar', healthCentreId: 'hc-2' },
  { id: 'bed-12', number: 'VN-4', type: 'Maternity', occupied: true, patientId: 'pt-9', patientName: 'Fatima Shaikh', healthCentreId: 'hc-2' },
  { id: 'bed-13', number: 'VN-5', type: 'Pediatric', occupied: true, patientId: 'pt-10', patientName: 'Bunty Patel', healthCentreId: 'hc-2' },
  { id: 'bed-14', number: 'VN-6', type: 'Pediatric', occupied: false, healthCentreId: 'hc-2' }, // 5 occupied out of 6

  // hc-4 Chandanpur PHC (8 beds total - OVERCROWDED)
  { id: 'bed-15', number: 'CP-1', type: 'General', occupied: true, patientId: 'pt-11', patientName: 'Dinesh Kumar', healthCentreId: 'hc-4' },
  { id: 'bed-16', number: 'CP-2', type: 'General', occupied: true, patientId: 'pt-12', patientName: 'Kamla Devi', healthCentreId: 'hc-4' },
  { id: 'bed-17', number: 'CP-3', type: 'General', occupied: true, patientId: 'pt-13', patientName: 'Hari Prasad', healthCentreId: 'hc-4' },
  { id: 'bed-18', number: 'CP-4', type: 'Maternity', occupied: true, patientId: 'pt-14', patientName: 'Geeta Ben', healthCentreId: 'hc-4' },
  { id: 'bed-19', number: 'CP-5', type: 'Maternity', occupied: true, patientId: 'pt-15', patientName: 'Kusum Vaghela', healthCentreId: 'hc-4' },
  { id: 'bed-20', number: 'CP-6', type: 'Pediatric', occupied: true, patientId: 'pt-16', patientName: 'Rajesh Solanki', healthCentreId: 'hc-4' },
  { id: 'bed-21', number: 'CP-7', type: 'Pediatric', occupied: true, patientId: 'pt-17', patientName: 'Kajal Patel', healthCentreId: 'hc-4' },
  { id: 'bed-22', number: 'CP-8', type: 'General', occupied: false, healthCentreId: 'hc-4' } // 7 occupied out of 8. High occupancy!
];

export const mockPatients: Patient[] = [
  { id: 'pt-1', name: 'Ramesh Patel', age: 48, gender: 'Male', contact: '9876543210', type: 'IPD', bedId: 'bed-1', complaint: 'Chronic Hypertension & Chest Pain', status: 'Under Treatment', registeredAt: '2026-07-04T09:15:00', healthCentreId: 'hc-1' },
  { id: 'pt-2', name: 'Sita Devi', age: 32, gender: 'Female', contact: '8765432109', type: 'IPD', bedId: 'bed-2', complaint: 'Post-Op Observation', status: 'Under Treatment', registeredAt: '2026-07-05T11:30:00', healthCentreId: 'hc-1' },
  { id: 'pt-3', name: 'Gopal Prasad', age: 60, gender: 'Male', contact: '7654321098', type: 'IPD', bedId: 'bed-5', complaint: 'Acute Respiratory Distress', status: 'Under Treatment', registeredAt: '2026-07-06T02:10:00', healthCentreId: 'hc-1' },
  { id: 'pt-4', name: 'Rekha Ben', age: 26, gender: 'Female', contact: '9012345678', type: 'IPD', bedId: 'bed-7', complaint: 'Maternity Labour Delivery', status: 'Under Treatment', registeredAt: '2026-07-06T06:45:00', healthCentreId: 'hc-1' },
  { id: 'pt-5', name: 'Chintu Kumar', age: 5, gender: 'Male', contact: '9988776655', type: 'IPD', bedId: 'bed-8', complaint: 'High Fever & Dehydration', status: 'Under Treatment', registeredAt: '2026-07-06T08:00:00', healthCentreId: 'hc-1' },

  { id: 'pt-6', name: 'Lal Singh', age: 55, gender: 'Male', contact: '8877665544', type: 'IPD', bedId: 'bed-9', complaint: 'Gastroenteritis', status: 'Under Treatment', registeredAt: '2026-07-05T14:20:00', healthCentreId: 'hc-2' },
  { id: 'pt-7', name: 'Meera Bai', age: 42, gender: 'Female', contact: '7766554433', type: 'IPD', bedId: 'bed-10', complaint: 'Severe Migraine & Vomiting', status: 'Under Treatment', registeredAt: '2026-07-06T10:00:00', healthCentreId: 'hc-2' },
  { id: 'pt-8', name: 'Savita Parmar', age: 24, gender: 'Female', contact: '6655443322', type: 'IPD', bedId: 'bed-11', complaint: 'Maternity Antenatal Care', status: 'Under Treatment', registeredAt: '2026-07-06T11:05:00', healthCentreId: 'hc-2' },

  // Active OPD Patients for real-time queue demonstration
  { id: 'pt-101', name: 'Amit Shah', age: 34, gender: 'Male', contact: '9898989898', type: 'OPD', complaint: 'Seasonal Fever & Cough', status: 'Triage', registeredAt: '2026-07-06T19:30:00', healthCentreId: 'hc-2' },
  { id: 'pt-102', name: 'Nirmala S.', age: 50, gender: 'Female', contact: '9797979797', type: 'OPD', complaint: 'Joint Pain & Osteoarthritis Checkup', status: 'Registered', registeredAt: '2026-07-06T19:45:00', healthCentreId: 'hc-2' },
  { id: 'pt-103', name: 'Karsanbhai Patel', age: 67, gender: 'Male', contact: '9696969696', type: 'OPD', complaint: 'Blood Sugar Monitoring', status: 'Registered', registeredAt: '2026-07-06T20:00:00', healthCentreId: 'hc-2' }
];

export const mockDoctorAttendance: DoctorAttendance[] = [
  // hc-1 Kalyanpur CHC
  { id: 'att-1', doctorName: 'Dr. Rajesh Sharma', specialty: 'General Medicine', date: '2026-07-06', checkIn: '08:55', status: 'Present', predictedAttendance: true, healthCentreId: 'hc-1' },
  { id: 'att-2', doctorName: 'Dr. Sunita Patel', specialty: 'Gynaecology', date: '2026-07-06', checkIn: '09:05', status: 'Present', predictedAttendance: true, healthCentreId: 'hc-1' },
  { id: 'att-3', doctorName: 'Dr. Anil Verma', specialty: 'Pediatrics', date: '2026-07-06', checkIn: '08:45', status: 'Present', predictedAttendance: true, healthCentreId: 'hc-1' },
  { id: 'att-4', doctorName: 'Dr. Neha Gupta', specialty: 'Surgery', date: '2026-07-06', status: 'On Leave', predictedAttendance: false, healthCentreId: 'hc-1' },

  // hc-2 Vikasnagar PHC
  { id: 'att-5', doctorName: 'Dr. Vivek Anand', specialty: 'General Medicine', date: '2026-07-06', checkIn: '09:00', status: 'Present', predictedAttendance: true, healthCentreId: 'hc-2' },
  { id: 'att-6', doctorName: 'Dr. Sarika Deshmukh', specialty: 'Community Health', date: '2026-07-06', checkIn: '09:12', status: 'Present', predictedAttendance: true, healthCentreId: 'hc-2' },

  // hc-7 Gopalpur PHC (Zero present! Staffing anomaly)
  { id: 'att-7', doctorName: 'Dr. Harish Vyas', specialty: 'General Medicine', date: '2026-07-06', status: 'Absent', predictedAttendance: false, healthCentreId: 'hc-7' },
  { id: 'att-8', doctorName: 'Dr. Rupal Shah', specialty: 'Community Health', date: '2026-07-06', status: 'On Leave', predictedAttendance: true, healthCentreId: 'hc-7' }
];

export const mockLabTests: LabTest[] = [
  { id: 'test-1', name: 'Complete Blood Count (CBC)', cost: 50, category: 'Hematology', turnAroundTimeHours: 4, available: true, healthCentreId: 'hc-1' },
  { id: 'test-2', name: 'Blood Glucose (Fasting & PP)', cost: 20, category: 'Biochemistry', turnAroundTimeHours: 2, available: true, healthCentreId: 'hc-1' },
  { id: 'test-3', name: 'Malaria Smear (RDT)', cost: 15, category: 'Microbiology', turnAroundTimeHours: 1, available: true, healthCentreId: 'hc-1' },
  { id: 'test-4', name: 'Widal Test (Typhoid)', cost: 40, category: 'Serology', turnAroundTimeHours: 6, available: true, healthCentreId: 'hc-1' },
  { id: 'test-5', name: 'Dengue NS1 Antigen', cost: 120, category: 'Serology', turnAroundTimeHours: 3, available: true, healthCentreId: 'hc-1' },
  { id: 'test-6', name: 'Sputum for AFB (TB)', cost: 0, category: 'Microbiology', turnAroundTimeHours: 24, available: true, healthCentreId: 'hc-1' }, // Free under government program

  // PHC level has basic tests
  { id: 'test-7', name: 'Blood Glucose (RDT)', cost: 10, category: 'Biochemistry', turnAroundTimeHours: 1, available: true, healthCentreId: 'hc-2' },
  { id: 'test-8', name: 'Malaria Smear (RDT)', cost: 15, category: 'Microbiology', turnAroundTimeHours: 1, available: true, healthCentreId: 'hc-2' },
  { id: 'test-9', name: 'Pregnancy Urine Test', cost: 5, category: 'Urine', turnAroundTimeHours: 0.5, available: true, healthCentreId: 'hc-2' },
  { id: 'test-10', name: 'CBC Auto-Analyzer Test', cost: 50, category: 'Hematology', turnAroundTimeHours: 6, available: false, healthCentreId: 'hc-2' } // Machine down!
];

export const mockNotifications: Notification[] = [
  { id: 'not-1', title: 'Critical Stock Alert: Paracetamol', message: 'Chandanpur PHC has critically low stock of Paracetamol 500mg (50 units remaining). Historical demand predicts stockout in 12 hours.', type: 'alert', read: false, createdAt: '2026-07-06T15:30:00' },
  { id: 'not-2', title: 'Overcrowding warning: Chandanpur PHC', message: 'Chandanpur PHC bed occupancy is currently at 88% (7/8 beds occupied). Alert level: Amber.', type: 'warning', read: false, createdAt: '2026-07-06T16:00:00' },
  { id: 'not-3', title: 'Staffing Alert: Gopalpur PHC', message: 'Gopalpur PHC has 0/2 doctors checked in today. Dr. Harish is absent, and Dr. Rupal is on approved leave. Nurse Practitioner currently handling triage.', type: 'alert', read: false, createdAt: '2026-07-06T09:15:00' },
  { id: 'not-4', title: 'Resource Allocation Approved', message: 'District Admin approved transfer of 500 packets of ORS from Kalyanpur CHC to Vikasnagar PHC.', type: 'success', read: true, createdAt: '2026-07-06T10:45:00' },
  { id: 'not-5', title: 'Medicine Expiry warning', message: 'Vikasnagar PHC has 350 units of Cetirizine 10mg expiring in 9 days (Batch C-7742). Use or transfer immediately.', type: 'warning', read: false, createdAt: '2026-07-06T08:00:00' }
];

export const mockAIRecommendations: AIRecommendation[] = [
  {
    id: 'rec-1',
    type: 'medicine',
    title: 'Redistribute Paracetamol to Chandanpur PHC',
    description: 'Transfer 1,500 units of Paracetamol 500mg from Kalyanpur CHC (Hub, 4,500 units in stock) to Chandanpur PHC (50 units in stock).',
    priority: 'high',
    sourceId: 'hc-1',
    sourceName: 'Kalyanpur CHC',
    targetId: 'hc-4',
    targetName: 'Chandanpur PHC',
    item: 'Paracetamol 500mg',
    quantityOrDetails: '1,500 units (Batch P-10142)',
    status: 'Pending',
    reasoning: 'Chandanpur PHC is facing high seasonal footfall (+45% above average) due to local dengue/malaria outbreak and has only 50 units left. Kalyanpur CHC has surplus stock exceeding its 30-day forecasted demand by 1,700 units.'
  },
  {
    id: 'rec-2',
    type: 'doctor',
    title: 'Deploy Dr. Anil Verma to Gopalpur PHC',
    description: 'Temporarily reassign Dr. Anil Verma (Pediatrician, Kalyanpur CHC) to Gopalpur PHC for 3 days or until Dr. Harish Vyas returns.',
    priority: 'high',
    sourceId: 'hc-1',
    sourceName: 'Kalyanpur CHC',
    targetId: 'hc-7',
    targetName: 'Gopalpur PHC',
    item: 'Pediatrician / General Duty Medical Officer',
    quantityOrDetails: 'Dr. Anil Verma (Full-Time, 3 Days)',
    status: 'Pending',
    reasoning: 'Gopalpur PHC is understaffed with 0 doctors present today, causing emergency patient diversion. Dr. Anil Verma at Kalyanpur CHC has a scheduled clinic day with low pre-registrations.'
  },
  {
    id: 'rec-3',
    type: 'medicine',
    title: 'Utilize Near-Expiry Cetirizine at Vikasnagar PHC',
    description: 'Transfer 250 units of near-expiry Cetirizine 10mg from Vikasnagar PHC to Kalyanpur CHC to ensure usage before expiry.',
    priority: 'medium',
    sourceId: 'hc-2',
    sourceName: 'Vikasnagar PHC',
    targetId: 'hc-1',
    targetName: 'Kalyanpur CHC',
    item: 'Cetirizine 10mg (Near Expiry)',
    quantityOrDetails: '250 units (Batch C-7742, Exp: July 15)',
    status: 'Pending',
    reasoning: 'Vikasnagar PHC average weekly dispatch of Cetirizine is only 15 units. Moving it to the district hub (Kalyanpur CHC, weekly dispatch of 350 units) ensures all near-expiry items are utilized instead of wasted.'
  },
  {
    id: 'rec-4',
    type: 'bed',
    title: 'Coordinate Patient Referrals from Chandanpur PHC to Navapura CHC',
    description: 'Initiate bedside-level pre-clearance for IPD referrals from overcrowded Chandanpur PHC (88% occupancy) to Navapura CHC (44% occupancy).',
    priority: 'medium',
    sourceId: 'hc-4',
    sourceName: 'Chandanpur PHC',
    targetId: 'hc-6',
    targetName: 'Navapura CHC',
    item: 'General Ward Referrals Coordination',
    quantityOrDetails: 'Up to 3 non-critical beds transfer',
    status: 'Pending',
    reasoning: 'Chandanpur PHC has general ward bed occupancy nearing 100%. Navapura CHC is just 12km away with 14 available general beds and active clinical oversight, providing an excellent safety valve.'
  }
];

export const mockAuditLogs: AuditLog[] = [
  { id: 'log-1', timestamp: '2026-07-06T19:55:00', user: 'Dr. Aarav Mehta', role: 'Admin', action: 'PATIENT_REGISTER', module: 'Patient Management', description: 'Registered new OPD Patient: Karsanbhai Patel (67/Male) for blood sugar check.' },
  { id: 'log-2', timestamp: '2026-07-06T18:42:00', user: 'Shree K. G. Patel', role: 'District Admin', action: 'INVENTORY_DISPATCH', module: 'Inventory', description: 'Approved dispatch of 500 ORS packets to Vikasnagar PHC.' },
  { id: 'log-3', timestamp: '2026-07-06T15:20:00', user: 'Ramanlal Trivedi', role: 'Pharmacist', action: 'STOCK_ADJUSTMENT', module: 'Inventory', description: 'Updated physical stock of Paracetamol 500mg due to local intake audit.' },
  { id: 'log-4', timestamp: '2026-07-06T09:05:00', user: 'Anjali Deshmukh', role: 'Lab Staff', action: 'LAB_TEST_UPDATE', module: 'Laboratory', description: 'Marked CBC Auto-Analyzer Test as unavailable due to calibration sensor failure.' },
  { id: 'log-5', timestamp: '2026-07-06T08:55:00', user: 'Dr. Vivek Anand', role: 'Doctor', action: 'USER_LOGIN', module: 'Authentication', description: 'Doctor Vivek Anand logged in successfully from terminal VN-PHC-1.' }
];
