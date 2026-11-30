-- Personas del panel acotadas a unas apps (0.7.0), igual que las llaves: vacío = todas las de la organización.
-- Sirve para darle el panel entero de SUS apps al programador de un cliente (marcar obligatorias, retirar, ver
-- equipos, cambiar la firma registrada, sacar llaves de esas apps) sin que vea ni toque las demás. Una persona o
-- llave acotada no administra la organización: usuarios, correo de salida ni apps nuevas.
alter table apk.usuario add column if not exists apps text[] not null default '{}';
