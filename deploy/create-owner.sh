#!/usr/bin/env bash
# Crea o actualiza el OWNER de aura-studio o motorline-taller.
# La contraseña solo vive en memoria: no se escribe en disco, ni en el
# historial, ni en la línea de comandos. A la base llega el hash BCrypt.
set -euo pipefail

if [[ "${BASH_SOURCE[0]}" != "$0" ]]; then
  echo "Ejecuta el script, no lo importes." >&2
  return 1 2>/dev/null || exit 1
fi

if [[ $- == *x* ]]; then
  echo "No ejecutes este script con traza (bash -x)." >&2
  exit 1
fi

unset HISTFILE
set +o history
export LANG=C.UTF-8
export LC_ALL=C.UTF-8

cd "$(dirname "$0")"

if [[ ! -t 0 || ! -t 1 ]]; then
  echo "Ejecuta el script en una terminal. La contraseña se lee del teclado y no se muestra." >&2
  exit 1
fi

if [[ ! -f .env ]]; then
  echo "Falta deploy/.env" >&2
  exit 1
fi

set -a
# shellcheck disable=SC1091
source .env
set +a

if [[ -z "${POSTGRES_USER:-}" || -z "${POSTGRES_DB:-}" ]]; then
  echo "POSTGRES_USER y POSTGRES_DB son obligatorios" >&2
  exit 1
fi

if ! command -v python3 >/dev/null 2>&1; then
  echo "Hace falta python3 del sistema, sin paquetes extra, para extraer BCrypt de la imagen de la API." >&2
  exit 1
fi

if [[ -z "$(docker compose ps --status running -q api)" || -z "$(docker compose ps --status running -q postgres)" ]]; then
  echo "Los contenedores api y postgres tienen que estar en marcha." >&2
  exit 1
fi

work_dir=""
owner_password=""
owner_password_again=""
password_hash=""

cleanup() {
  stty echo 2>/dev/null || true
  unset owner_password owner_password_again password_hash
  if [[ -n "$work_dir" && -d "$work_dir" ]]; then
    rm -rf "$work_dir"
  fi
}
trap cleanup EXIT

trim() {
  local value="$1"
  value="${value#"${value%%[![:space:]]*}"}"
  value="${value%"${value##*[![:space:]]}"}"
  printf '%s' "$value"
}

read -r -p "Email: " owner_email
owner_email="$(trim "$owner_email")"
owner_email="${owner_email,,}"

if [[ -z "$owner_email" || ${#owner_email} -gt 255 || ! "$owner_email" =~ ^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$ ]]; then
  echo "El email no es válido." >&2
  exit 1
fi

read -r -p "Negocio (aura-studio o motorline-taller): " business_slug
business_slug="$(trim "$business_slug")"
business_slug="${business_slug,,}"

case "$business_slug" in
  aura-studio)
    first_name="Owner"
    last_name="Aura Studio"
    ;;
  motorline-taller)
    first_name="Owner"
    last_name="Motorline"
    ;;
  *)
    echo "El negocio tiene que ser aura-studio o motorline-taller." >&2
    exit 1
    ;;
esac

IFS= read -r -s -p "Contraseña: " owner_password
printf '\n'
IFS= read -r -s -p "Repite la contraseña: " owner_password_again
printf '\n'

if [[ "$owner_password" != "$owner_password_again" ]]; then
  echo "Las contraseñas no coinciden." >&2
  exit 1
fi
unset owner_password_again

if ((${#owner_password} < 12 || ${#owner_password} > 72)); then
  echo "La contraseña tiene que tener entre 12 y 72 caracteres." >&2
  exit 1
fi

umask 077
work_dir="$(mktemp -d)"

api_cid="$(docker compose ps -q api)"
docker cp "$api_cid:/app/app.jar" "$work_dir/app.jar"

python3 - "$work_dir/app.jar" "$work_dir/spring-security-crypto.jar" <<'PY'
import sys
import zipfile

source, dest = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(source) as archive:
    names = [
        name
        for name in archive.namelist()
        if name.startswith("BOOT-INF/lib/spring-security-crypto-")
        and name.endswith(".jar")
    ]
    if len(names) != 1:
        sys.stderr.write("bcrypt-jar\n")
        sys.exit(1)
    with archive.open(names[0]) as raw, open(dest, "wb") as out:
        out.write(raw.read())
PY

python3 - "$work_dir/HashOwnerPassword.class" <<'PY'
import base64
import pathlib
import sys

pathlib.Path(sys.argv[1]).write_bytes(base64.b64decode("""
yv66vgAAAEEAYgoAAgADBwAEDAAFAAYBABBqYXZhL2xhbmcvT2JqZWN0AQAGPGluaXQ+AQADKClWCQAIAAkHAAoMAAsADAEAEGphdmEvbGFuZy9TeXN0ZW0BAAJpbgEAFUxqYXZhL2lvL0lucHV0U3RyZWFtOwoADgAPBwAQDAARABIBABNqYXZhL2lvL0lucHV0U3RyZWFtAQAMcmVhZEFsbEJ5dGVzAQAEKClbQgcAFAEAEGphdmEvbGFuZy9TdHJpbmcJABYAFwcAGAwAGQAaAQAhamF2YS9uaW8vY2hhcnNldC9TdGFuZGFyZENoYXJzZXRzAQAFVVRGXzgBABpMamF2YS9uaW8vY2hhcnNldC9DaGFyc2V0OwoAEwAcDAAFAB0BAB8oW0JMamF2YS9uaW8vY2hhcnNldC9DaGFyc2V0OylWCgATAB8MACAAIQEABmxlbmd0aAEAAygpSQoAEwAjDAAkACUBAAhnZXRCeXRlcwEAHihMamF2YS9uaW8vY2hhcnNldC9DaGFyc2V0OylbQgkACAAnDAAoACkBAANlcnIBABVMamF2YS9pby9QcmludFN0cmVhbTsIACsBAA9wYXNzd29yZC1sZW5ndGgKAC0ALgcALwwAMAAxAQATamF2YS9pby9QcmludFN0cmVhbQEAB3ByaW50bG4BABUoTGphdmEvbGFuZy9TdHJpbmc7KVYKAAgAMwwANAA1AQAEZXhpdAEABChJKVYIADcBAAMkMmEKADkAOgcAOwwAPAA9AQAxb3JnL3NwcmluZ2ZyYW1ld29yay9zZWN1cml0eS9jcnlwdG8vYmNyeXB0L0JDcnlwdAEAB2dlbnNhbHQBACcoTGphdmEvbGFuZy9TdHJpbmc7SSlMamF2YS9sYW5nL1N0cmluZzsKADkAPwwAQABBAQAGaGFzaHB3AQA4KExqYXZhL2xhbmcvU3RyaW5nO0xqYXZhL2xhbmcvU3RyaW5nOylMamF2YS9sYW5nL1N0cmluZzsKADkAQwwARABFAQAHY2hlY2twdwEAJyhMamF2YS9sYW5nL1N0cmluZztMamF2YS9sYW5nL1N0cmluZzspWggARwEAGGJjcnlwdC1zZWxmLWNoZWNrLWZhaWxlZAkACABJDABKACkBAANvdXQJABYATAwATQAaAQAIVVNfQVNDSUkKAC0ATwwAUABRAQAFd3JpdGUBAAUoW0IpVgcAUwEAEUhhc2hPd25lclBhc3N3b3JkAQAEQ29kZQEAD0xpbmVOdW1iZXJUYWJsZQEABG1haW4BABYoW0xqYXZhL2xhbmcvU3RyaW5nOylWAQANU3RhY2tNYXBUYWJsZQcAWgEAE1tMamF2YS9sYW5nL1N0cmluZzsHAFwBAAJbQgEACkV4Y2VwdGlvbnMHAF8BABNqYXZhL2xhbmcvRXhjZXB0aW9uAQAKU291cmNlRmlsZQEAFkhhc2hPd25lclBhc3N3b3JkLmphdmEAIQBSAAIAAAAAAAIAAQAFAAYAAQBUAAAAHQABAAEAAAAFKrcAAbEAAAABAFUAAAAGAAEAAAAFAAkAVgBXAAIAVAAAANsABAAGAAAAcrIAB7YADUy7ABNZK7IAFbcAG00stgAePiyyABW2ACK+NgQdEAyhABAdEEijAAoVBBBIpAAPsgAmEiq2ACwFuAAyLBI2EAy4ADi4AD46BSwZBbgAQpoAD7IAJhJGtgAsBLgAMrIASBkFsgBLtgAitgBOsQAAAAIAVQAAADYADQAAAAgABwAJABMACgAYAAsAIgAMADUADQA9AA4AQQAQAE4AEQBXABIAXwATAGMAFQBxABYAWAAAABsAA/8ANQAFBwBZBwBbBwATAQEAAAv8ACEHABMAXQAAAAQAAQBeAAEAYAAAAAIAYQ==
"""))
PY

# La imagen de producción es un JRE: no hay javac, y el usuario app no puede
# leer ficheros de /tmp creados por el daemon. El hash usa el java de esa
# imagen, con el jar extraído de BOOT-INF/lib, en un contenedor nuevo.
hash_dir="$work_dir/hash"
mkdir -p "$hash_dir"
mv "$work_dir/HashOwnerPassword.class" "$hash_dir/HashOwnerPassword.class"
mv "$work_dir/spring-security-crypto.jar" "$hash_dir/spring-security-crypto.jar"
chmod 755 "$hash_dir"
chmod 644 "$hash_dir/HashOwnerPassword.class" "$hash_dir/spring-security-crypto.jar"

api_image="$(docker inspect --format '{{.Image}}' "$api_cid")"

set +e
password_hash="$(
  printf '%s' "$owner_password" \
    | docker run --rm -i \
        --entrypoint java \
        -v "$hash_dir:/hash:ro" \
        "$api_image" \
        -cp /hash:/hash/spring-security-crypto.jar \
        HashOwnerPassword \
      2>"$work_dir/hash.err"
)"
hash_status=$?
set -e

if [[ "$hash_status" -ne 0 ]]; then
  if grep -q 'password-length' "$work_dir/hash.err" 2>/dev/null; then
    echo "La contraseña tiene que tener entre 12 y 72 caracteres y no más de 72 bytes UTF-8." >&2
  else
    if [[ -s "$work_dir/hash.err" ]]; then
      printf '%s' "$owner_password" | python3 -c '
import pathlib, sys
secret = sys.stdin.buffer.read()
err = pathlib.Path(sys.argv[1]).read_bytes()
if secret:
    err = err.replace(secret, b"[redacted]")
sys.stdout.buffer.write(err)
if err and not err.endswith(b"\n"):
    sys.stdout.buffer.write(b"\n")
' "$work_dir/hash.err" >&2 || true
    else
      echo "java terminó con código ${hash_status} y sin mensaje." >&2
    fi
    echo "No se ha podido generar el hash." >&2
  fi
  unset owner_password
  exit 1
fi

unset owner_password

password_hash="${password_hash//$'\r'/}"
password_hash="${password_hash//$'\n'/}"

if [[ ! "$password_hash" =~ ^\$2a\$12\$[./A-Za-z0-9]{53}$ ]]; then
  echo "El hash generado no tiene el formato BCrypt de la API." >&2
  exit 1
fi

set +e
sql_err="$(
  docker compose exec -T postgres \
    psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -X -q -v ON_ERROR_STOP=1 \
    -v "owner_email=${owner_email}" \
    -v "password_hash=${password_hash}" \
    -v "business_slug=${business_slug}" \
    -v "first_name=${first_name}" \
    -v "last_name=${last_name}" \
    <<'SQL' 2>&1 >/dev/null
BEGIN;

CREATE TEMP TABLE owner_input (
  email text,
  password_hash text,
  business_slug text,
  first_name text,
  last_name text
) ON COMMIT DROP;

INSERT INTO owner_input (
  email,
  password_hash,
  business_slug,
  first_name,
  last_name
) VALUES (
  :'owner_email',
  :'password_hash',
  :'business_slug',
  :'first_name',
  :'last_name'
);

DO $body$
DECLARE
  v_email text;
  v_password_hash text;
  v_business_slug text;
  v_first_name text;
  v_last_name text;
  v_business_id bigint;
  v_business_active boolean;
  v_user_id bigint;
  v_other integer;
BEGIN
  SELECT
    email,
    password_hash,
    business_slug,
    first_name,
    last_name
  INTO
    v_email,
    v_password_hash,
    v_business_slug,
    v_first_name,
    v_last_name
  FROM owner_input;

  SELECT id, active
  INTO v_business_id, v_business_active
  FROM businesses
  WHERE lower(slug) = lower(v_business_slug);

  IF NOT FOUND THEN
    RAISE EXCEPTION 'business-missing';
  END IF;

  IF v_business_active IS NOT TRUE THEN
    RAISE EXCEPTION 'business-inactive';
  END IF;

  SELECT id
  INTO v_user_id
  FROM users
  WHERE lower(email) = lower(v_email)
  FOR UPDATE;

  IF FOUND THEN
    SELECT count(*)
    INTO v_other
    FROM business_memberships
    WHERE user_id = v_user_id
      AND business_id <> v_business_id;

    IF v_other > 0 THEN
      RAISE EXCEPTION 'email-other-business';
    END IF;

    UPDATE users
    SET password_hash = v_password_hash,
        active = TRUE,
        email_verified = TRUE,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = v_user_id;
  ELSE
    INSERT INTO users (
      email,
      password_hash,
      first_name,
      last_name,
      active,
      email_verified
    ) VALUES (
      v_email,
      v_password_hash,
      v_first_name,
      v_last_name,
      TRUE,
      TRUE
    )
    RETURNING id INTO v_user_id;
  END IF;

  INSERT INTO business_memberships (
    business_id,
    user_id,
    role,
    active
  ) VALUES (
    v_business_id,
    v_user_id,
    'OWNER',
    TRUE
  )
  ON CONFLICT (business_id, user_id) DO UPDATE
  SET role = 'OWNER',
      active = TRUE,
      updated_at = CURRENT_TIMESTAMP;

  UPDATE refresh_tokens
  SET revoked_at = CURRENT_TIMESTAMP
  WHERE user_id = v_user_id
    AND revoked_at IS NULL;
END
$body$;

COMMIT;
SQL
)"
sql_status=$?
set -e
unset password_hash

if [[ "$sql_status" -ne 0 ]]; then
  if [[ "$sql_err" == *email-other-business* ]]; then
    echo "Ese email ya pertenece a otro negocio. No se ha cambiado nada." >&2
  elif [[ "$sql_err" == *business-inactive* ]]; then
    echo "El negocio existe pero está desactivado. No se ha cambiado nada." >&2
  elif [[ "$sql_err" == *business-missing* ]]; then
    echo "No hay un negocio con ese slug. No se ha cambiado nada." >&2
  else
    if [[ -n "$sql_err" && "$sql_err" != *'$2a$'* ]]; then
      printf '%s\n' "$sql_err" >&2
    fi
    echo "No se ha podido guardar el usuario." >&2
  fi
  unset sql_err
  exit 1
fi

unset sql_err
echo "OWNER listo para ${owner_email} en ${business_slug}."
