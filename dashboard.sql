PRAGMA foreign_keys=OFF;
BEGIN TRANSACTION;
CREATE TABLE IF NOT EXISTS "datosDelCliente" (
	`id` text PRIMARY KEY,
	`nombre` text,
	`apellido` text,
	`direccion` text,
	`email` text,
	`telefono` text,
	`trabajo` text
);
INSERT INTO datosDelCliente VALUES('000-97-0001','Roberto','Vasallo','Isabela','vasallo@hotmail.com','(787)999-9999','Técnico');
INSERT INTO datosDelCliente VALUES('000-68-0002','Ignacio','Pérez','Ponce','perez@yahoo.com','(787)888-8888','Agrónomo');
CREATE TABLE IF NOT EXISTS "mercanciaTransportada" (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`mercancia` text,
	`vendedor` text,
	`fechaVenta` text,
	`precio` integer,
	`idCliente` text,
	CONSTRAINT `fk_mercanciaTransportada_idCliente_datosDelCliente_id_fk` FOREIGN KEY (`idCliente`) REFERENCES `datosDelCliente`(`id`)
);
INSERT INTO mercanciaTransportada VALUES(1,'Secadora','Nereida Martínez','2024-09-27',300,'000-97-0001');
INSERT INTO mercanciaTransportada VALUES(2,'Cafetera','José Sánchez','2024-09-26',20,'000-68-0002');
INSERT INTO mercanciaTransportada VALUES(3,'Televisor','Pepe Rosado','2024-09-28',1250,'000-97-0001');
INSERT INTO mercanciaTransportada VALUES(4,'Lavadora','Julio Soler','2024-09-29',750,'000-68-0002');
COMMIT;
