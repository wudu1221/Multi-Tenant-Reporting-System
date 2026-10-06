-- CreateEnum
CREATE TYPE "Role" AS ENUM ('SUPER_ADMIN', 'SUPER_MANAGER', 'CENTER_ADMIN', 'MANAGER', 'STAFF');

-- CreateEnum
CREATE TYPE "AuditAction" AS ENUM ('LOGIN', 'LOGOUT', 'PASSWORD_CHANGED', 'USER_CREATED', 'USER_UPDATED', 'USER_ACTIVATED', 'USER_DEACTIVATED', 'USER_ROLE_CHANGED', 'CENTER_CREATED', 'CENTER_UPDATED', 'CENTER_ACTIVATED', 'CENTER_DEACTIVATED', 'GLOBAL_ORGANIZATION_CREATED', 'GLOBAL_ORGANIZATION_UPDATED', 'GLOBAL_ORGANIZATION_ACTIVATED', 'GLOBAL_ORGANIZATION_DEACTIVATED', 'GLOBAL_SERVICE_CREATED', 'GLOBAL_SERVICE_UPDATED', 'GLOBAL_SERVICE_ACTIVATED', 'GLOBAL_SERVICE_DEACTIVATED', 'ORGANIZATION_CREATED', 'ORGANIZATION_UPDATED', 'ORGANIZATION_ACTIVATED', 'ORGANIZATION_DEACTIVATED', 'SERVICE_CREATED', 'SERVICE_UPDATED', 'SERVICE_ACTIVATED', 'SERVICE_DEACTIVATED', 'FINANCIAL_REPORTING_ENABLED', 'FINANCIAL_REPORTING_DISABLED', 'REPORT_CREATED', 'REPORT_UPDATED', 'REPORT_SUBMITTED', 'REPORT_EDITED', 'EXCEL_EXPORT', 'PDF_EXPORT');

-- CreateTable
CREATE TABLE "global_organizations" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "global_organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "global_services" (
    "id" TEXT NOT NULL,
    "globalOrganizationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "global_services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "centers" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "centers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'STAFF',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "centerId" TEXT,
    "organizationId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organizations" (
    "id" TEXT NOT NULL,
    "centerId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "globalOrganizationId" TEXT,
    "moneyReportingEnabled" BOOLEAN NOT NULL DEFAULT false,
    "availableFrom" DATE,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "services" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "globalServiceId" TEXT,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "moneyReportingEnabled" BOOLEAN NOT NULL DEFAULT false,
    "availableFrom" DATE,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_reports" (
    "id" TEXT NOT NULL,
    "centerId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "submittedById" TEXT NOT NULL,
    "reportDate" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "daily_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "report_items" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "serviceId" TEXT NOT NULL,
    "serviceCount" INTEGER NOT NULL,
    "moneyReceived" DECIMAL(14,2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "report_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "action" "AuditAction" NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "global_organizations_name_key" ON "global_organizations"("name");

-- CreateIndex
CREATE UNIQUE INDEX "global_organizations_code_key" ON "global_organizations"("code");

-- CreateIndex
CREATE INDEX "global_organizations_isActive_idx" ON "global_organizations"("isActive");

-- CreateIndex
CREATE INDEX "global_services_globalOrganizationId_idx" ON "global_services"("globalOrganizationId");

-- CreateIndex
CREATE INDEX "global_services_globalOrganizationId_isActive_idx" ON "global_services"("globalOrganizationId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "global_services_globalOrganizationId_code_key" ON "global_services"("globalOrganizationId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "centers_code_key" ON "centers"("code");

-- CreateIndex
CREATE INDEX "centers_isActive_idx" ON "centers"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_centerId_idx" ON "users"("centerId");

-- CreateIndex
CREATE INDEX "users_organizationId_idx" ON "users"("organizationId");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");

-- CreateIndex
CREATE INDEX "users_isActive_idx" ON "users"("isActive");

-- CreateIndex
CREATE INDEX "users_centerId_role_idx" ON "users"("centerId", "role");

-- CreateIndex
CREATE INDEX "users_centerId_organizationId_idx" ON "users"("centerId", "organizationId");

-- CreateIndex
CREATE INDEX "organizations_centerId_idx" ON "organizations"("centerId");

-- CreateIndex
CREATE INDEX "organizations_centerId_isActive_idx" ON "organizations"("centerId", "isActive");

-- CreateIndex
CREATE INDEX "organizations_globalOrganizationId_idx" ON "organizations"("globalOrganizationId");

-- CreateIndex
CREATE INDEX "organizations_globalOrganizationId_isActive_idx" ON "organizations"("globalOrganizationId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "organizations_centerId_code_key" ON "organizations"("centerId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "organizations_centerId_name_key" ON "organizations"("centerId", "name");

-- CreateIndex
CREATE INDEX "services_organizationId_idx" ON "services"("organizationId");

-- CreateIndex
CREATE INDEX "services_organizationId_isActive_idx" ON "services"("organizationId", "isActive");

-- CreateIndex
CREATE INDEX "services_globalServiceId_idx" ON "services"("globalServiceId");

-- CreateIndex
CREATE INDEX "services_globalServiceId_isActive_idx" ON "services"("globalServiceId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "services_organizationId_code_key" ON "services"("organizationId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "services_organizationId_name_key" ON "services"("organizationId", "name");

-- CreateIndex
CREATE INDEX "daily_reports_centerId_reportDate_idx" ON "daily_reports"("centerId", "reportDate");

-- CreateIndex
CREATE INDEX "daily_reports_organizationId_reportDate_idx" ON "daily_reports"("organizationId", "reportDate");

-- CreateIndex
CREATE INDEX "daily_reports_submittedById_reportDate_idx" ON "daily_reports"("submittedById", "reportDate");

-- CreateIndex
CREATE INDEX "daily_reports_reportDate_idx" ON "daily_reports"("reportDate");

-- CreateIndex
CREATE INDEX "daily_reports_centerId_organizationId_reportDate_idx" ON "daily_reports"("centerId", "organizationId", "reportDate");

-- CreateIndex
CREATE UNIQUE INDEX "daily_reports_submittedById_reportDate_key" ON "daily_reports"("submittedById", "reportDate");

-- CreateIndex
CREATE INDEX "report_items_reportId_idx" ON "report_items"("reportId");

-- CreateIndex
CREATE INDEX "report_items_serviceId_idx" ON "report_items"("serviceId");

-- CreateIndex
CREATE UNIQUE INDEX "report_items_reportId_serviceId_key" ON "report_items"("reportId", "serviceId");

-- CreateIndex
CREATE INDEX "audit_logs_userId_idx" ON "audit_logs"("userId");

-- CreateIndex
CREATE INDEX "audit_logs_createdAt_idx" ON "audit_logs"("createdAt");

-- CreateIndex
CREATE INDEX "audit_logs_action_idx" ON "audit_logs"("action");

-- CreateIndex
CREATE INDEX "audit_logs_entityType_entityId_idx" ON "audit_logs"("entityType", "entityId");

-- AddForeignKey
ALTER TABLE "global_services" ADD CONSTRAINT "global_services_globalOrganizationId_fkey" FOREIGN KEY ("globalOrganizationId") REFERENCES "global_organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_centerId_fkey" FOREIGN KEY ("centerId") REFERENCES "centers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organizations" ADD CONSTRAINT "organizations_centerId_fkey" FOREIGN KEY ("centerId") REFERENCES "centers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organizations" ADD CONSTRAINT "organizations_globalOrganizationId_fkey" FOREIGN KEY ("globalOrganizationId") REFERENCES "global_organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "services" ADD CONSTRAINT "services_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "services" ADD CONSTRAINT "services_globalServiceId_fkey" FOREIGN KEY ("globalServiceId") REFERENCES "global_services"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_reports" ADD CONSTRAINT "daily_reports_centerId_fkey" FOREIGN KEY ("centerId") REFERENCES "centers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_reports" ADD CONSTRAINT "daily_reports_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_reports" ADD CONSTRAINT "daily_reports_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "report_items" ADD CONSTRAINT "report_items_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "daily_reports"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "report_items" ADD CONSTRAINT "report_items_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "services"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
