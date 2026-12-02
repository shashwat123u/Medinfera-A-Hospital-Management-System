CREATE TABLE "bone_fracture_scans" (
    "id" TEXT NOT NULL,
    "hospital_id" TEXT NOT NULL,
    "patient_id" TEXT NOT NULL,
    "doctor_id" TEXT NOT NULL,
    "image_data" TEXT NOT NULL,
    "is_fractured" BOOLEAN NOT NULL,
    "prediction" TEXT NOT NULL DEFAULT 'fractured',
    "confidence_score" DOUBLE PRECISION NOT NULL,
    "detected_bone" TEXT,
    "severity" TEXT,
    "doctor_notes" TEXT,
    "recommendations" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "sent_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "bone_fracture_scans_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "bone_fracture_scans_hospital_id_created_at_idx" ON "bone_fracture_scans"("hospital_id", "created_at");
CREATE INDEX "bone_fracture_scans_patient_id_status_idx" ON "bone_fracture_scans"("patient_id", "status");
CREATE INDEX "bone_fracture_scans_doctor_id_status_idx" ON "bone_fracture_scans"("doctor_id", "status");

ALTER TABLE "bone_fracture_scans" ADD CONSTRAINT "bone_fracture_scans_hospital_id_fkey"
    FOREIGN KEY ("hospital_id") REFERENCES "hospitals"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "bone_fracture_scans" ADD CONSTRAINT "bone_fracture_scans_patient_id_fkey"
    FOREIGN KEY ("patient_id") REFERENCES "patient_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "bone_fracture_scans" ADD CONSTRAINT "bone_fracture_scans_doctor_id_fkey"
    FOREIGN KEY ("doctor_id") REFERENCES "doctor_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
