/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

// Load mock data
import {
  mockHealthCentres,
  mockMedicines,
  mockPatients,
  mockBeds,
  mockDoctorAttendance,
  mockLabTests,
  mockNotifications,
  mockAIRecommendations,
  mockAuditLogs,
  mockUsers
} from './src/data/mockData.js';
import { Medicine, Patient, AuditLog, Notification, AIRecommendation, Bed, DoctorAttendance, LabTest } from './src/types.js';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Mutable in-memory DB
let dbHealthCentres = [...mockHealthCentres];
let dbMedicines = [...mockMedicines];
let dbPatients = [...mockPatients];
let dbBeds = [...mockBeds];
let dbDoctorAttendance = [...mockDoctorAttendance];
let dbLabTests = [...mockLabTests];
let dbNotifications = [...mockNotifications];
let dbAIRecommendations = [...mockAIRecommendations];
let dbAuditLogs = [...mockAuditLogs];

// Initialize Gemini Client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (error) {
    console.error('Error initializing Gemini client:', error);
  }
} else {
  console.warn('GEMINI_API_KEY environment variable is not set. Chat and dynamic recommendations will fall back to simulated AI response.');
}

// Custom Helper to Log Audit
function createAudit(user: string, role: any, action: string, module: string, description: string) {
  const newLog: AuditLog = {
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    user,
    role,
    action,
    module,
    description
  };
  dbAuditLogs.unshift(newLog);
  // Keep logs at max 100 in memory
  if (dbAuditLogs.length > 100) {
    dbAuditLogs.pop();
  }
}

// Custom Helper to Push Notification
function pushNotification(title: string, message: string, type: 'info' | 'warning' | 'alert' | 'success') {
  const newNotif: Notification = {
    id: `not-${Date.now()}`,
    title,
    message,
    type,
    read: false,
    createdAt: new Date().toISOString()
  };
  dbNotifications.unshift(newNotif);
}

// ================= API ROUTES =================

// Auth simulation - lists users
app.get('/api/users', (req, res) => {
  res.json(mockUsers);
});

// Audit logs
app.get('/api/audit-logs', (req, res) => {
  res.json(dbAuditLogs);
});

// Notifications
app.get('/api/notifications', (req, res) => {
  res.json(dbNotifications);
});

app.post('/api/notifications/:id/read', (req, res) => {
  const { id } = req.params;
  const notif = dbNotifications.find(n => n.id === id);
  if (notif) {
    notif.read = true;
  }
  res.json({ success: true, notifications: dbNotifications });
});

// Health Centres
app.get('/api/health-centres', (req, res) => {
  res.json(dbHealthCentres);
});

// Medicine Inventory
app.get('/api/medicines', (req, res) => {
  const { centreId } = req.query;
  if (centreId) {
    res.json(dbMedicines.filter(m => m.healthCentreId === centreId));
  } else {
    res.json(dbMedicines);
  }
});

// Adjust stock manually
app.post('/api/medicines/:id/adjust', (req, res) => {
  const { id } = req.params;
  const { adjustment, userName, userRole } = req.body; // Positive or negative
  
  const medIndex = dbMedicines.findIndex(m => m.id === id);
  if (medIndex === -1) {
    return res.status(404).json({ error: 'Medicine not found' });
  }

  const med = dbMedicines[medIndex];
  const oldStock = med.stock;
  const newStock = Math.max(0, oldStock + Number(adjustment));
  
  dbMedicines[medIndex] = {
    ...med,
    stock: newStock,
    // Simulate stock forecasting model shift
    predictedDemand: Math.round(newStock * 1.15)
  };

  const updatedMed = dbMedicines[medIndex];
  const centre = dbHealthCentres.find(c => c.id === updatedMed.healthCentreId);
  const centreName = centre ? centre.name : 'Unknown Centre';

  createAudit(
    userName || 'Pharmacist',
    userRole || 'Pharmacist',
    'STOCK_ADJUSTMENT',
    'Inventory',
    `Adjusted stock of ${updatedMed.name} at ${centreName} from ${oldStock} to ${newStock} units.`
  );

  // Check threshold alert
  if (newStock <= updatedMed.threshold && oldStock > updatedMed.threshold) {
    pushNotification(
      `Critical Stock Alert: ${updatedMed.name}`,
      `${centreName} has critically low stock of ${updatedMed.name} (${newStock} units remaining). Threshold is ${updatedMed.threshold}.`,
      'alert'
    );
  }

  res.json({ success: true, medicine: updatedMed });
});

// Patients OPD/IPD
app.get('/api/patients', (req, res) => {
  const { centreId } = req.query;
  if (centreId) {
    res.json(dbPatients.filter(p => p.healthCentreId === centreId));
  } else {
    res.json(dbPatients);
  }
});

// Register a new patient
app.post('/api/patients', (req, res) => {
  const { name, age, gender, contact, type, complaint, bedType, healthCentreId, userName, userRole } = req.body;
  
  const centre = dbHealthCentres.find(c => c.id === healthCentreId);
  if (!centre) {
    return res.status(404).json({ error: 'Health Centre not found' });
  }

  // Generate Patient ID
  const patientId = `pt-${Date.now()}`;
  let assignedBedId = undefined;
  
  // IPD bed allocation logic
  if (type === 'IPD' && bedType) {
    const availableBed = dbBeds.find(b => b.healthCentreId === healthCentreId && b.type === bedType && !b.occupied);
    if (availableBed) {
      assignedBedId = availableBed.id;
      availableBed.occupied = true;
      availableBed.patientId = patientId;
      availableBed.patientName = name;
      
      // Update Health Centre occupancy
      centre.bedsOccupied = Math.min(centre.bedsTotal, centre.bedsOccupied + 1);
    } else {
      // Return warning but register anyway as Waitlist, or throw error
      pushNotification(
        'Admission Queue Warning',
        `No available ${bedType} beds at ${centre.name}. Patient ${name} registered without immediate bed allocation.`,
        'warning'
      );
    }
  }

  const newPatient: Patient = {
    id: patientId,
    name,
    age: Number(age),
    gender,
    contact,
    type,
    bedId: assignedBedId,
    complaint,
    status: type === 'IPD' ? 'Under Treatment' : 'Registered',
    registeredAt: new Date().toISOString(),
    healthCentreId
  };

  dbPatients.unshift(newPatient);

  createAudit(
    userName || 'Staff',
    userRole || 'PHC Admin',
    'PATIENT_REGISTER',
    'Patient Management',
    `Registered ${type} Patient: ${name} (${age}/${gender}) at ${centre.name}.${assignedBedId ? ` Assigned bed ${dbBeds.find(b => b.id === assignedBedId)?.number}.` : ''}`
  );

  // Check for overcrowding warning (e.g. occupancy > 85%)
  const occupancyPct = (centre.bedsOccupied / centre.bedsTotal) * 100;
  if (occupancyPct >= 85) {
    pushNotification(
      `Overcrowding alert: ${centre.name}`,
      `Bed occupancy at ${centre.name} has reached ${Math.round(occupancyPct)}% (${centre.bedsOccupied}/${centre.bedsTotal} beds). Staff recommendations initiated.`,
      'warning'
    );
  }

  res.json({ success: true, patient: newPatient, healthCentres: dbHealthCentres, beds: dbBeds });
});

// Beds Status
app.get('/api/beds', (req, res) => {
  const { centreId } = req.query;
  if (centreId) {
    res.json(dbBeds.filter(b => b.healthCentreId === centreId));
  } else {
    res.json(dbBeds);
  }
});

// Discharge patient / free bed
app.post('/api/beds/:id/discharge', (req, res) => {
  const { id } = req.params;
  const { userName, userRole } = req.body;

  const bed = dbBeds.find(b => b.id === id);
  if (!bed || !bed.occupied) {
    return res.status(400).json({ error: 'Bed is not occupied or not found' });
  }

  const patientId = bed.patientId;
  const patientName = bed.patientName;
  const centre = dbHealthCentres.find(c => c.id === bed.healthCentreId);

  // Free the bed
  bed.occupied = false;
  bed.patientId = undefined;
  bed.patientName = undefined;

  // Update patient status
  if (patientId) {
    const patient = dbPatients.find(p => p.id === patientId);
    if (patient) {
      patient.status = 'Discharged';
      patient.bedId = undefined;
    }
  }

  // Update Centre Occupancy
  if (centre) {
    centre.bedsOccupied = Math.max(0, centre.bedsOccupied - 1);
  }

  createAudit(
    userName || 'Doctor',
    userRole || 'Doctor',
    'PATIENT_DISCHARGE',
    'Patient Management',
    `Discharged Patient ${patientName || 'Unknown'} from bed ${bed.number} at ${centre ? centre.name : 'Unknown'}.`
  );

  res.json({ success: true, beds: dbBeds, healthCentres: dbHealthCentres });
});

// Doctor Attendance Tracking
app.get('/api/doctor-attendance', (req, res) => {
  const { centreId } = req.query;
  if (centreId) {
    res.json(dbDoctorAttendance.filter(a => a.healthCentreId === centreId));
  } else {
    res.json(dbDoctorAttendance);
  }
});

app.post('/api/doctor-attendance/toggle', (req, res) => {
  const { id, status, userName, userRole } = req.body;
  const attIndex = dbDoctorAttendance.findIndex(a => a.id === id);
  if (attIndex === -1) {
    return res.status(404).json({ error: 'Attendance record not found' });
  }

  const att = dbDoctorAttendance[attIndex];
  const oldStatus = att.status;
  
  dbDoctorAttendance[attIndex] = {
    ...att,
    status,
    checkIn: status === 'Present' ? '09:00' : undefined,
    checkOut: status === 'Present' ? undefined : undefined,
    // Simple mock predictive ML shift
    predictedAttendance: status === 'Present' ? true : false
  };

  const centre = dbHealthCentres.find(c => c.id === att.healthCentreId);
  
  // Re-calculate present count in Health Centre
  if (centre) {
    const activeAttendanceForCentre = dbDoctorAttendance.filter(a => a.healthCentreId === centre.id && a.status === 'Present');
    centre.doctorPresent = activeAttendanceForCentre.length;
  }

  createAudit(
    userName || 'Admin',
    userRole || 'PHC Admin',
    'ATTENDANCE_UPDATE',
    'Staffing',
    `Updated Dr. ${att.doctorName} attendance to ${status} at ${centre ? centre.name : 'Unknown'}.`
  );

  // Check staffing shortage alert
  if (centre && centre.doctorPresent === 0) {
    pushNotification(
      `Critical Staffing Shortage: ${centre.name}`,
      `${centre.name} currently has 0 doctors present. Reassignment recommendation triggered.`,
      'alert'
    );
  }

  res.json({ success: true, attendance: dbDoctorAttendance, healthCentres: dbHealthCentres });
});

// Lab test availability
app.get('/api/lab-tests', (req, res) => {
  const { centreId } = req.query;
  if (centreId) {
    res.json(dbLabTests.filter(t => t.healthCentreId === centreId));
  } else {
    res.json(dbLabTests);
  }
});

app.post('/api/lab-tests/:id/toggle', (req, res) => {
  const { id } = req.params;
  const { userName, userRole } = req.body;

  const testIndex = dbLabTests.findIndex(t => t.id === id);
  if (testIndex === -1) {
    return res.status(404).json({ error: 'Lab test not found' });
  }

  const test = dbLabTests[testIndex];
  const originalState = test.available;
  test.available = !originalState;

  const centre = dbHealthCentres.find(c => c.id === test.healthCentreId);

  createAudit(
    userName || 'Lab Technician',
    userRole || 'Lab Staff',
    'LAB_TEST_UPDATE',
    'Laboratory',
    `Toggled lab test "${test.name}" at ${centre ? centre.name : 'Unknown'} to ${test.available ? 'AVAILABLE' : 'UNAVAILABLE'}.`
  );

  if (!test.available) {
    pushNotification(
      `Lab Equipment Maintenance Alert`,
      `Testing service "${test.name}" is temporarily suspended at ${centre ? centre.name : 'Unknown'}. Alternative hub routing enabled.`,
      'warning'
    );
  }

  res.json({ success: true, labTests: dbLabTests });
});

// AI Recommendations List
app.get('/api/recommendations', (req, res) => {
  res.json(dbAIRecommendations);
});

// Approve or Decline AI Recommendation (Executing high-fidelity action)
app.post('/api/recommendations/:id/action', (req, res) => {
  const { id } = req.params;
  const { action, userName, userRole } = req.body; // 'Approved' | 'Declined'

  const recIndex = dbAIRecommendations.findIndex(r => r.id === id);
  if (recIndex === -1) {
    return res.status(404).json({ error: 'Recommendation not found' });
  }

  const rec = dbAIRecommendations[recIndex];
  rec.status = action;

  createAudit(
    userName || 'District Admin',
    userRole || 'District Admin',
    'RECOMMENDATION_ACTION',
    'AI Intelligence',
    `${action} AI recommendation: "${rec.title}"`
  );

  // If approved, execute actual high-fidelity state change!
  if (action === 'Approved') {
    if (rec.type === 'medicine') {
      // Find source and target medicine records
      const sourceMed = dbMedicines.find(m => m.healthCentreId === rec.sourceId && m.name.toLowerCase().includes(rec.item.split(' ')[0].toLowerCase()));
      const targetMed = dbMedicines.find(m => m.healthCentreId === rec.targetId && m.name.toLowerCase().includes(rec.item.split(' ')[0].toLowerCase()));
      
      // Parse quantity
      const qtyMatch = rec.quantityOrDetails.match(/(\d+[,.]?\d*)/);
      const qty = qtyMatch ? parseInt(qtyMatch[0].replace(/,/g, ''), 10) : 100;

      if (sourceMed) {
        sourceMed.stock = Math.max(0, sourceMed.stock - qty);
      }
      
      if (targetMed) {
        targetMed.stock = targetMed.stock + qty;
      } else {
        // If target doesn't carry this medicine, create record
        const newMedRecord: Medicine = {
          id: `med-${Date.now()}`,
          name: rec.item,
          category: sourceMed ? sourceMed.category : 'General',
          batchNo: sourceMed ? sourceMed.batchNo : 'T-9900',
          expiryDate: sourceMed ? sourceMed.expiryDate : '2026-12-31',
          stock: qty,
          threshold: 150,
          predictedDemand: Math.round(qty * 1.2),
          healthCentreId: rec.targetId
        };
        dbMedicines.push(newMedRecord);
      }

      pushNotification(
        'Stock Redistribution Executed',
        `Successfully transferred ${qty} units of ${rec.item} from ${rec.sourceName} to ${rec.targetName} as recommended by AI.`,
        'success'
      );
    } else if (rec.type === 'doctor') {
      // Temporary staff allocation
      const sourceCentre = dbHealthCentres.find(c => c.id === rec.sourceId);
      const targetCentre = dbHealthCentres.find(c => c.id === rec.targetId);

      if (sourceCentre) {
        sourceCentre.doctorPresent = Math.max(0, sourceCentre.doctorPresent - 1);
      }
      if (targetCentre) {
        targetCentre.doctorPresent = targetCentre.doctorPresent + 1;
      }

      pushNotification(
        'Doctor Reassignment Executed',
        `Doctor deployed from ${rec.sourceName} to ${rec.targetName} to address critical emergency staffing gaps.`,
        'success'
      );
    }
  }

  res.json({
    success: true,
    recommendations: dbAIRecommendations,
    medicines: dbMedicines,
    healthCentres: dbHealthCentres
  });
});

// Dynamic AI Recommendations Generator powered by Google Gemini!
app.post('/api/recommendations/generate', async (req, res) => {
  const { userName, userRole } = req.body;
  
  if (!ai) {
    // If Gemini key is missing, return fallback simulated new recommendation
    const fallbackRec: AIRecommendation = {
      id: `rec-${Date.now()}`,
      type: 'medicine',
      title: 'Transfer ORS packets to Chandanpur PHC',
      description: 'Transfer 400 packets of ORS from Navapura CHC (Hub) to Chandanpur PHC (low stock due to seasonal spike).',
      priority: 'high',
      sourceId: 'hc-6',
      sourceName: 'Navapura CHC',
      targetId: 'hc-4',
      targetName: 'Chandanpur PHC',
      item: 'ORS Packets',
      quantityOrDetails: '400 units (Batch ORS-901)',
      status: 'Pending',
      reasoning: 'Gastroenteritis cases at Chandanpur PHC are projected to rise by 35% in the next week based on temperature and humidity spikes. Their current stock of ORS is depleted.'
    };
    dbAIRecommendations.unshift(fallbackRec);
    
    createAudit(
      userName || 'System',
      userRole || 'Admin',
      'RECOMMENDATION_GENERATE',
      'AI Intelligence',
      'Triggered AI recommendations model engine (Simulated Fallback Mode).'
    );
    
    return res.json({ success: true, recommendations: dbAIRecommendations });
  }

  try {
    // Format current critical state for Gemini context
    const lowStockMedicines = dbMedicines.filter(m => m.stock <= m.threshold).map(m => ({
      name: m.name,
      centre: dbHealthCentres.find(hc => hc.id === m.healthCentreId)?.name,
      stock: m.stock,
      threshold: m.threshold,
      centreId: m.healthCentreId
    }));

    const understaffedCentres = dbHealthCentres.filter(hc => hc.doctorPresent === 0).map(hc => ({
      name: hc.name,
      id: hc.id,
      doctorCount: hc.doctorCount,
      doctorPresent: hc.doctorPresent
    }));

    const overcrowdedCentres = dbHealthCentres.filter(hc => (hc.bedsOccupied / hc.bedsTotal) >= 0.8).map(hc => ({
      name: hc.name,
      id: hc.id,
      bedsTotal: hc.bedsTotal,
      bedsOccupied: hc.bedsOccupied
    }));

    const systemContextPrompt = `
      You are the AI Intelligence Core of the Smart Health Portal for Primary and Community Health Centres (PHCs/CHCs).
      Analyze the current medical health centre operational deficits and generate exactly 1 or 2 new high-fidelity resource optimization recommendations in JSON format.
      Here is the current state of critical deficits:
      1. Low Stock Medicines (Below Safety Threshold):
      ${JSON.stringify(lowStockMedicines, null, 2)}
      
      2. Severely Understaffed Centres (0 Doctors Present):
      ${JSON.stringify(understaffedCentres, null, 2)}
      
      3. Overcrowded Centres (>=80% Bed Occupancy):
      ${JSON.stringify(overcrowdedCentres, null, 2)}

      Other centres available for sourcing (Hubs & Surpluses):
      - Kalyanpur CHC (hc-1): beds total 30, occupied 22, doctors present 6, stock: Paracetamol (4500), Amoxicillin (2400), Metformin (3200).
      - Navapura CHC (hc-6): beds total 25, occupied 11, doctors present 4.

      Your recommendation MUST address one of these real deficits and propose transferring resources from a CHC hub (hc-1 or hc-6) to the struggling PHC.
      
      Format your response strictly as a JSON array of recommendation objects. Each object MUST match this JSON Schema structure:
      {
        "type": "medicine" or "doctor" or "bed",
        "title": "Clear action-oriented title",
        "description": "Short explanation of the proposed transfer",
        "priority": "high" or "medium" or "low",
        "sourceId": "source health centre id (e.g. hc-1)",
        "sourceName": "source health centre name",
        "targetId": "recipient health centre id",
        "targetName": "recipient health centre name",
        "item": "name of medicine/role to transfer",
        "quantityOrDetails": "exact quantity (e.g. '1,000 units' or 'Dr. XYZ (3 days)')",
        "reasoning": "Data-driven clinical and logistics reasoning explaining why this is recommended based on stock limits and demand forecasts"
      }
      Do not include any Markdown tags, code block wraps (like \`\`\`json), or preamble. Return ONLY the raw JSON string.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: systemContextPrompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const cleanText = response.text || '[]';
    const parsedRecs = JSON.parse(cleanText.trim());

    if (Array.isArray(parsedRecs)) {
      parsedRecs.forEach((item: any) => {
        const fullRec: AIRecommendation = {
          id: `rec-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          type: item.type || 'medicine',
          title: item.title || 'Resource Transfer Proposal',
          description: item.description || 'Transfer proposal of health resources.',
          priority: item.priority || 'medium',
          sourceId: item.sourceId || 'hc-1',
          sourceName: item.sourceName || 'Kalyanpur CHC',
          targetId: item.targetId || 'hc-2',
          targetName: item.targetName || 'Vikasnagar PHC',
          item: item.item || 'General Supplies',
          quantityOrDetails: item.quantityOrDetails || '100 units',
          status: 'Pending',
          reasoning: item.reasoning || 'Forecasted demand optimization'
        };
        dbAIRecommendations.unshift(fullRec);
      });

      createAudit(
        userName || 'System',
        userRole || 'Admin',
        'RECOMMENDATION_GENERATE',
        'AI Intelligence',
        `Successfully generated ${parsedRecs.length} live clinical recommendations using Google Gemini AI.`
      );
    }

    res.json({ success: true, recommendations: dbAIRecommendations });

  } catch (err: any) {
    console.error('Gemini Recommendation Generation Error:', err);
    res.status(500).json({ error: 'Failed to generate recommendations using AI', details: err.message });
  }
});

// AI Chatbot Powered by Google Gemini
app.post('/api/chat', async (req, res) => {
  const { message, history } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  if (!ai) {
    // Simulated fallback reply if key is missing
    const simulatedReplies = [
      "Hello! I am your Smart Health Advisor. The Kalyanpur CHC currently has 8 available beds and 6 doctors on duty. How else can I assist you with clinical distribution?",
      "Vikasnagar PHC's Paracetamol stock is below safety threshold (120 units remaining). I suggest clicking the 'Approve' button on AI Recommendations to trigger an automated logistics dispatch from Kalyanpur CHC.",
      "Primary Health Centres (PHCs) are designed for preventive, promotive, and basic curative healthcare for populations of 20,000 to 30,000. Community Health Centres (CHCs) serve as secondary-level referrers with 30-bed capacities, specialist staff, and full labs.",
      "I see a staffing shortage at Gopalpur PHC (0 doctors active today). I recommend transferring an on-duty medical officer from the Kalyanpur CHC hub immediately."
    ];
    const randomIndex = Math.floor(Math.random() * simulatedReplies.length);
    return res.json({ reply: simulatedReplies[randomIndex] });
  }

  try {
    const chatInstruction = `
      You are the Smart Health Assistant, a highly knowledgeable virtual advisor designed for PHC/CHC health workers, medical officers, and district administrators in India.
      Your goal is to answer queries about:
      - Patient registration, OPD/IPD operations, and bed availability.
      - Medicine stock levels, cold-chain safety thresholds, and ML-based stock redistribution.
      - Administrative issues, doctor check-ins, and emergency shifts.
      - General national public health schemes (like PM-JAY, National Health Mission, immunization schedules).
      
      Keep your answers highly concise, clear, and actionable. Avoid unnecessarily long clinical explanations. Use bullet points for structural clarity.
      Be friendly, empathetic, and culturally respectful.
      
      Here is the current state of the entire Kalyanpur District:
      - Health Centres: Kalyanpur CHC, Vikasnagar PHC, Rampur PHC, Chandanpur PHC, Sundergarh PHC, Navapura CHC, Gopalpur PHC.
      - Total District Beds: 91 beds across all centres. Currently 52 occupied.
      - Active Anomaly Alert: Gopalpur PHC has 0 doctors present today (both Dr. Harish and Dr. Rupal are away).
      - Active Stockout Threat: Chandanpur PHC is critically low on Paracetamol (50 units left) due to a local fever outbreak.
      
      Respond directly to the user's message in their context.
    `;

    const chatInstance = ai.chats.create({
      model: 'gemini-3.5-flash',
      config: {
        systemInstruction: chatInstruction,
        temperature: 0.7,
      }
    });

    // Populate history if available
    // For @google/genai, sendMessage handles the conversation.
    // If the client sends a history, we can send a single context message containing the past conversation, or loop through.
    // Let's create a single concatenated string of conversation for simplicity to avoid SDK chat session mismatch.
    let fullPrompt = '';
    if (history && history.length > 0) {
      fullPrompt = history.map((h: any) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.content}`).join('\n') + `\nUser: ${message}`;
    } else {
      fullPrompt = message;
    }

    const response = await chatInstance.sendMessage({
      message: fullPrompt
    });

    res.json({ reply: response.text });

  } catch (err: any) {
    console.error('Gemini Chat API Error:', err);
    res.status(500).json({ error: 'Chat Assistant encountered an error', details: err.message });
  }
});

// AI OCR Digitizer for paper clinical logs using Gemini!
app.post('/api/ocr', async (req, res) => {
  const { paperText, userName, userRole } = req.body;

  if (!paperText) {
    return res.status(400).json({ error: 'Raw text of paper logs is required' });
  }

  const defaultSchemaResponse = {
    name: "John Doe",
    age: 35,
    gender: "Male",
    contact: "9876543210",
    type: "OPD",
    complaint: "General fever",
    healthCentreId: "hc-2"
  };

  if (!ai) {
    // Mock parse response
    const lines = paperText.split('\n');
    const nameLine = lines.find((l: string) => l.toLowerCase().includes('name') || l.toLowerCase().includes('patient'));
    const ageLine = lines.find((l: string) => l.toLowerCase().includes('age') || l.toLowerCase().includes('yrs'));
    const complaintLine = lines.find((l: string) => l.toLowerCase().includes('complaint') || l.toLowerCase().includes('fever') || l.toLowerCase().includes('pain'));

    const mockParsed = {
      name: nameLine ? nameLine.split(/[:=-]/).pop()?.trim() : 'Simulated OCR Patient',
      age: ageLine ? parseInt(ageLine.replace(/\D/g, ''), 10) || 28 : 28,
      gender: paperText.toLowerCase().includes('female') || paperText.toLowerCase().includes('f/') ? 'Female' : 'Male',
      contact: '9440123456',
      type: paperText.toLowerCase().includes('ipd') || paperText.toLowerCase().includes('admit') ? 'IPD' : 'OPD',
      complaint: complaintLine ? complaintLine.split(/[:=-]/).pop()?.trim() : 'Seasonal Fever & Cough',
      healthCentreId: 'hc-2'
    };

    return res.json({ success: true, data: mockParsed, simulated: true });
  }

  try {
    const ocrInstruction = `
      You are an expert medical clerk assistant specializing in digitizing unstructured, hand-written medical register logs into structured JSON format.
      The user will provide a raw transcript of a paper log page (for example, "Name: Sharda Devi, Age 45, F, complains of chest tightness and severe migraine, admit to general ward").
      Your job is to parse this information and output a clean JSON object representing a patient record.
      
      The target JSON structure MUST be:
      {
        "name": "Extracted Patient Name (proper case)",
        "age": Extracted age as integer (default to 30 if not specified),
        "gender": "Male" or "Female" or "Other",
        "contact": "Extracted phone number if any, otherwise '9876543210'",
        "type": "IPD" if the log indicates admission, stay, bed allocation, or ward assignment; otherwise "OPD",
        "complaint": "Extracted primary complaint/symptoms/diagnosis",
        "bedType": "General" or "Maternity" or "Pediatric" or "ICU" (only include if type is IPD and text implies a ward type),
        "healthCentreId": "hc-2"
      }

      Do not output any introductory or summary text. Output ONLY the raw JSON object conforming exactly to this structure.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: paperText,
      config: {
        systemInstruction: ocrInstruction,
        responseMimeType: 'application/json',
      }
    });

    const parsedData = JSON.parse((response.text || '{}').trim());
    
    createAudit(
      userName || 'Clerk',
      userRole || 'PHC Admin',
      'OCR_DIGITIZE',
      'Patient Management',
      `Digitized paper register text for patient: ${parsedData.name || 'Unknown'}.`
    );

    res.json({ success: true, data: parsedData });

  } catch (err: any) {
    console.error('Gemini OCR Parsing Error:', err);
    res.status(500).json({ error: 'Failed to digitize paper log text', details: err.message });
  }
});


// ================= VITE OR STATIC SERVING =================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart Health Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
