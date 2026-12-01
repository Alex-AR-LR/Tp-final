-- CreateEnum
CREATE TYPE "EstadoPresupuesto" AS ENUM ('PENDIENTE', 'ACEPTADO', 'RECHAZADO');

-- CreateTable
CREATE TABLE "usuario" (
    "id_usuario" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,

    CONSTRAINT "usuario_pkey" PRIMARY KEY ("id_usuario")
);

-- CreateTable
CREATE TABLE "cliente" (
    "id_cliente" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "telefono" TEXT,
    "email" TEXT,

    CONSTRAINT "cliente_pkey" PRIMARY KEY ("id_cliente")
);

-- CreateTable
CREATE TABLE "trabajo" (
    "id_trabajo" SERIAL NOT NULL,
    "id_cliente" INTEGER NOT NULL,
    "descripcion" TEXT NOT NULL,
    "fecha_registro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trabajo_pkey" PRIMARY KEY ("id_trabajo")
);

-- CreateTable
CREATE TABLE "presupuesto" (
    "id_presupuesto" SERIAL NOT NULL,
    "id_trabajo" INTEGER NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "total" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "estado" "EstadoPresupuesto" NOT NULL DEFAULT 'PENDIENTE',
    "observaciones" TEXT,

    CONSTRAINT "presupuesto_pkey" PRIMARY KEY ("id_presupuesto")
);

-- CreateTable
CREATE TABLE "material" (
    "id_material" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "unidad_medida" TEXT NOT NULL,
    "precio_referencia" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "material_pkey" PRIMARY KEY ("id_material")
);

-- CreateTable
CREATE TABLE "detalle_material" (
    "id_detalle_material" SERIAL NOT NULL,
    "id_presupuesto" INTEGER NOT NULL,
    "id_material" INTEGER NOT NULL,
    "cantidad" DECIMAL(12,3) NOT NULL,
    "precio_unitario" DECIMAL(12,2) NOT NULL,
    "subtotal" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "detalle_material_pkey" PRIMARY KEY ("id_detalle_material")
);

-- CreateTable
CREATE TABLE "operacion" (
    "id_operacion" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "tarifa_hora" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "operacion_pkey" PRIMARY KEY ("id_operacion")
);

-- CreateTable
CREATE TABLE "detalle_operacion" (
    "id_detalle_operacion" SERIAL NOT NULL,
    "id_presupuesto" INTEGER NOT NULL,
    "id_operacion" INTEGER NOT NULL,
    "tiempo_estimado" DECIMAL(8,2) NOT NULL,
    "tarifa_hora_aplicada" DECIMAL(12,2) NOT NULL,
    "costo_operacion" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "detalle_operacion_pkey" PRIMARY KEY ("id_detalle_operacion")
);

-- CreateTable
CREATE TABLE "maquina" (
    "id_maquina" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,

    CONSTRAINT "maquina_pkey" PRIMARY KEY ("id_maquina")
);

-- CreateTable
CREATE TABLE "detalle_operacion_maquina" (
    "id_detalle_maquina" SERIAL NOT NULL,
    "id_detalle_operacion" INTEGER NOT NULL,
    "id_maquina" INTEGER NOT NULL,
    "tiempo_uso" DECIMAL(8,2) NOT NULL,

    CONSTRAINT "detalle_operacion_maquina_pkey" PRIMARY KEY ("id_detalle_maquina")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuario_email_key" ON "usuario"("email");

-- CreateIndex
CREATE INDEX "trabajo_id_cliente_idx" ON "trabajo"("id_cliente");

-- CreateIndex
CREATE INDEX "presupuesto_id_trabajo_idx" ON "presupuesto"("id_trabajo");

-- CreateIndex
CREATE INDEX "presupuesto_estado_idx" ON "presupuesto"("estado");

-- CreateIndex
CREATE INDEX "detalle_material_id_presupuesto_idx" ON "detalle_material"("id_presupuesto");

-- CreateIndex
CREATE INDEX "detalle_operacion_id_presupuesto_idx" ON "detalle_operacion"("id_presupuesto");

-- CreateIndex
CREATE INDEX "detalle_operacion_maquina_id_detalle_operacion_idx" ON "detalle_operacion_maquina"("id_detalle_operacion");

-- AddForeignKey
ALTER TABLE "trabajo" ADD CONSTRAINT "trabajo_id_cliente_fkey" FOREIGN KEY ("id_cliente") REFERENCES "cliente"("id_cliente") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "presupuesto" ADD CONSTRAINT "presupuesto_id_trabajo_fkey" FOREIGN KEY ("id_trabajo") REFERENCES "trabajo"("id_trabajo") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detalle_material" ADD CONSTRAINT "detalle_material_id_presupuesto_fkey" FOREIGN KEY ("id_presupuesto") REFERENCES "presupuesto"("id_presupuesto") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detalle_material" ADD CONSTRAINT "detalle_material_id_material_fkey" FOREIGN KEY ("id_material") REFERENCES "material"("id_material") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detalle_operacion" ADD CONSTRAINT "detalle_operacion_id_presupuesto_fkey" FOREIGN KEY ("id_presupuesto") REFERENCES "presupuesto"("id_presupuesto") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detalle_operacion" ADD CONSTRAINT "detalle_operacion_id_operacion_fkey" FOREIGN KEY ("id_operacion") REFERENCES "operacion"("id_operacion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detalle_operacion_maquina" ADD CONSTRAINT "detalle_operacion_maquina_id_detalle_operacion_fkey" FOREIGN KEY ("id_detalle_operacion") REFERENCES "detalle_operacion"("id_detalle_operacion") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detalle_operacion_maquina" ADD CONSTRAINT "detalle_operacion_maquina_id_maquina_fkey" FOREIGN KEY ("id_maquina") REFERENCES "maquina"("id_maquina") ON DELETE RESTRICT ON UPDATE CASCADE;
