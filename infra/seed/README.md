# Seeds de desarrollo

SQL fuera de Flyway para la base `wac_ds_appointments`. No crea usuarios, contraseñas ni tokens: el owner sale de `DevelopmentAuthBootstrap` y del entorno.

Cada script se puede ejecutar más de una vez. El catálogo no se duplica. Los clientes y las citas demo solo se insertan si ese email y esa hora de inicio aún no existen. Las citas se anclan al lunes de la semana actual en `Europe/Madrid`, desde la semana pasada hasta la siguiente.

Ejecutar desde la raíz del repositorio, con el contenedor `wac-ds-appointments-postgres` en marcha. `psql` entra por el socket local del contenedor, así que el comando no lleva contraseña.

```powershell
docker cp .\infra\seed\01-aura-studio.sql wac-ds-appointments-postgres:/tmp/01-aura-studio.sql
docker exec wac-ds-appointments-postgres psql -U wacds -d wac_ds_appointments -v ON_ERROR_STOP=1 -f /tmp/01-aura-studio.sql

docker cp .\infra\seed\02-motorline-taller.sql wac-ds-appointments-postgres:/tmp/02-motorline-taller.sql
docker exec wac-ds-appointments-postgres psql -U wacds -d wac_ds_appointments -v ON_ERROR_STOP=1 -f /tmp/02-motorline-taller.sql

docker cp .\infra\seed\03-clinica-halden.sql wac-ds-appointments-postgres:/tmp/03-clinica-halden.sql
docker exec wac-ds-appointments-postgres psql -U wacds -d wac_ds_appointments -v ON_ERROR_STOP=1 -f /tmp/03-clinica-halden.sql

docker cp .\infra\seed\04-grava.sql wac-ds-appointments-postgres:/tmp/04-grava.sql
docker exec wac-ds-appointments-postgres psql -U wacds -d wac_ds_appointments -v ON_ERROR_STOP=1 -f /tmp/04-grava.sql

docker cp .\infra\seed\05-defiendeme-abogados.sql wac-ds-appointments-postgres:/tmp/05-defiendeme-abogados.sql
docker exec wac-ds-appointments-postgres psql -U wacds -d wac_ds_appointments -v ON_ERROR_STOP=1 -f /tmp/05-defiendeme-abogados.sql

docker cp .\infra\seed\06-barra.sql wac-ds-appointments-postgres:/tmp/06-barra.sql
docker exec wac-ds-appointments-postgres psql -U wacds -d wac_ds_appointments -v ON_ERROR_STOP=1 -f /tmp/06-barra.sql
```

`03-clinica-halden.sql` carga el slug `clinica-halden`. `04-grava.sql` carga el slug `grava`. `05-defiendeme-abogados.sql` carga el slug `defiendeme-abogados`. `06-barra.sql` carga el slug `barra`. Los cuatro dejan el precio en 0 y no insertan clientes ni citas. La web pública no muestra ese importe.

## Reset

`infra/seed/reset-dev.ps1` pide escribir `RESET`. Si la confirmación no coincide, no hace nada. Después guarda un `pg_dump` en `infra/seed/backups/` (ignorado en git), borra solo clientes, citas y recordatorios de `aura-studio`, `motorline-taller`, `clinica-halden`, `grava`, `defiendeme-abogados` y `barra`, y aplica los seis seeds. No lo lances desde un entorno que no sea el de desarrollo local.

```powershell
powershell -NoProfile -File .\infra\seed\reset-dev.ps1
```
