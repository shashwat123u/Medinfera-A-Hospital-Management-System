const prisma = require('../../config/database');
const config = require('../../config');
const AppError = require('../../utils/AppError');
const { emitToUser } = require('../../config/socket');

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_DATA_PATTERN = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/;

const getDoctorProfile = async (actor) => {
  const doctor = await prisma.doctorProfile.findUnique({ where: { userId: actor.id } });
  if (!doctor || doctor.hospitalId !== actor.hospitalId) {
    throw AppError.forbidden('A doctor profile is required to manage fracture scans');
  }
  return doctor;
};

const getPatientProfile = async (userId) => {
  const patient = await prisma.patientProfile.findFirst({
    where: { userId, deletedAt: null, isActive: true },
  });
  if (!patient) throw AppError.notFound('Patient profile not found');
  return patient;
};

const scanInclude = {
  patient: { select: { id: true, firstName: true, lastName: true } },
  doctor: {
    select: {
      user: { select: { firstName: true, lastName: true } },
    },
  },
};

const scanListSelect = {
  id: true,
  patientId: true,
  doctorId: true,
  isFractured: true,
  prediction: true,
  confidenceScore: true,
  doctorNotes: true,
  recommendations: true,
  status: true,
  sentAt: true,
  createdAt: true,
  patient: { select: { id: true, firstName: true, lastName: true } },
  doctor: {
    select: {
      user: { select: { firstName: true, lastName: true } },
    },
  },
};

const getScans = async (actor) => {
  if (actor.role === 'PATIENT') {
    const patient = await getPatientProfile(actor.id);
    return prisma.boneFractureScan.findMany({
      where: { patientId: patient.id, hospitalId: patient.hospitalId, status: 'SENT' },
      select: scanListSelect,
      orderBy: { sentAt: 'desc' },
    });
  }

  const doctor = await getDoctorProfile(actor);
  return prisma.boneFractureScan.findMany({
    where: { hospitalId: doctor.hospitalId, doctorId: doctor.id },
    select: scanListSelect,
    orderBy: { createdAt: 'desc' },
  });
};

const getScan = async (id, actor) => {
  const where = { id };
  if (actor.role === 'PATIENT') {
    const patient = await getPatientProfile(actor.id);
    where.patientId = patient.id;
    where.hospitalId = patient.hospitalId;
    where.status = 'SENT';
  } else {
    const doctor = await getDoctorProfile(actor);
    where.hospitalId = doctor.hospitalId;
    where.doctorId = doctor.id;
  }

  const scan = await prisma.boneFractureScan.findFirst({ where, include: scanInclude });
  if (!scan) throw AppError.notFound('Fracture scan not found');
  return scan;
};

const analyzeScan = async ({ patientId, imageData }, actor) => {
  const doctor = await getDoctorProfile(actor);
  if (!patientId || typeof patientId !== 'string') {
    throw AppError.badRequest('Patient is required');
  }
  if (typeof imageData !== 'string') {
    throw AppError.badRequest('A PNG or JPEG X-ray image is required');
  }

  const match = IMAGE_DATA_PATTERN.exec(imageData);
  if (!match) throw AppError.badRequest('Image must be a base64-encoded PNG or JPEG');
  const imageBytes = Buffer.from(match[2], 'base64');
  if (!imageBytes.length || imageBytes.length > MAX_IMAGE_BYTES) {
    throw AppError.badRequest('Image must be no larger than 5 MB');
  }
  if ((match[1] === 'png' && !imageBytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) ||
      (match[1] === 'jpeg' && (imageBytes[0] !== 0xff || imageBytes[1] !== 0xd8 || imageBytes[2] !== 0xff))) {
    throw AppError.badRequest('Image content does not match its file type');
  }

  const patient = await prisma.patientProfile.findFirst({
    where: { id: patientId, hospitalId: doctor.hospitalId, deletedAt: null, isActive: true },
    select: { id: true },
  });
  if (!patient) throw AppError.notFound('Active patient not found in your hospital');
  if (!config.fractureAiApiKey) {
    throw new AppError('Fracture analysis service is not configured', 503);
  }

  let aiResponse;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      aiResponse = await fetch(`${config.fractureAiUrl.replace(/\/$/, '')}/api/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': config.fractureAiApiKey,
        },
        body: JSON.stringify({ image: imageData }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }
  } catch (error) {
    throw new AppError(`Fracture analysis service is unavailable: ${error.name === 'AbortError' ? 'request timed out' : 'connection failed'}`, 503);
  }

  if (!aiResponse.ok) {
    throw new AppError('Fracture analysis service could not process this image', 502);
  }

  let result;
  try {
    result = await aiResponse.json();
  } catch {
    throw new AppError('Fracture analysis service returned an invalid response', 502);
  }
  const prediction = result?.data;
  if (!result?.success || typeof prediction?.isFractured !== 'boolean' ||
      !Number.isFinite(prediction?.confidence) || prediction.confidence < 0 || prediction.confidence > 100) {
    throw new AppError('Fracture analysis service returned an invalid result', 502);
  }

  return prisma.boneFractureScan.create({
    data: {
      hospitalId: doctor.hospitalId,
      patientId: patient.id,
      doctorId: doctor.id,
      imageData,
      isFractured: prediction.isFractured,
      prediction: prediction.prediction,
      confidenceScore: prediction.confidence,
      status: 'DRAFT',
    },
    select: scanListSelect,
  });
};

const sendScan = async (id, { doctorNotes, recommendations }, actor) => {
  const doctor = await getDoctorProfile(actor);
  if (typeof doctorNotes !== 'string' || !doctorNotes.trim()) {
    throw AppError.badRequest('A doctor assessment is required before sending the report');
  }
  if (doctorNotes.length > 5000) {
    throw AppError.badRequest('Doctor notes must be 5,000 characters or fewer');
  }
  if (recommendations !== undefined && (typeof recommendations !== 'string' || recommendations.length > 5000)) {
    throw AppError.badRequest('Recommendations must be 5,000 characters or fewer');
  }

  const scan = await prisma.boneFractureScan.findFirst({
    where: { id, hospitalId: doctor.hospitalId, doctorId: doctor.id, status: 'DRAFT' },
    include: { patient: { select: { userId: true, firstName: true, lastName: true } } },
  });
  if (!scan) throw AppError.notFound('Draft fracture scan not found');
  if (!scan.patient.userId) {
    throw AppError.badRequest('This patient has no linked account to receive the report');
  }

  const sentAt = new Date();
  const notification = await prisma.$transaction(async (transaction) => {
    const updated = await transaction.boneFractureScan.updateMany({
      where: { id, hospitalId: doctor.hospitalId, doctorId: doctor.id, status: 'DRAFT' },
      data: {
        doctorNotes: doctorNotes.trim(),
        recommendations: recommendations?.trim() || null,
        status: 'SENT',
        sentAt,
      },
    });
    if (updated.count !== 1) throw AppError.conflict('This scan has already been sent');

    return transaction.notification.create({
      data: {
        hospitalId: doctor.hospitalId,
        userId: scan.patient.userId,
        type: 'GENERAL',
        title: 'Your X-ray report is ready',
        message: `Dr. ${actor.firstName} ${actor.lastName} sent you an X-ray report.`,
        entityType: 'BONE_FRACTURE_SCAN',
        entityId: id,
        metadata: { scanId: id },
      },
    });
  });

  emitToUser(scan.patient.userId, 'notification:new', {
    id: notification.id,
    type: notification.type,
    title: notification.title,
    message: notification.message,
    entityType: notification.entityType,
    entityId: notification.entityId,
    createdAt: notification.createdAt,
  });

  return prisma.boneFractureScan.findUnique({ where: { id }, include: scanInclude });
};

module.exports = { getScans, getScan, analyzeScan, sendScan };
