-- CreateEnum
CREATE TYPE "MayorStatus" AS ENUM ('Current', 'Past');

-- CreateTable
CREATE TABLE "Mayor" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "photo" BYTEA,
    "term" TEXT NOT NULL,
    "status" "MayorStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Mayor_pkey" PRIMARY KEY ("id")
);
