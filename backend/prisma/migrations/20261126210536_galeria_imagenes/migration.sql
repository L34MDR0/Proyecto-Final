-- AlterTable
ALTER TABLE "productos" ADD COLUMN     "imagenes" TEXT[] DEFAULT ARRAY[]::TEXT[];
