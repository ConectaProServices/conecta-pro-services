#!/usr/bin/env bash
# Verificação automatizada do ambiente containerizado (API + banco em Docker Compose).
# Uso:  ./http-rest-client/containerizado/run-checks.sh [--durability]
#   --durability  reinicia SOMENTE a API e confere o registro no banco.
# Não remove volumes, não usa `down -v` e só grava via POST no recurso do caso de uso.
set -u
BASE="${BASE_URL:-http://localhost:3000}"
cd "$(dirname "$0")/../.." || exit 1

pass=0
fail=0
durability=0
if [ "${1:-}" = "--durability" ]; then
  durability=1
elif [ "$#" -gt 0 ]; then
  echo "Uso: $0 [--durability]"
  exit 2
fi

check() {
  local description="$1"
  local expected="$2"
  local obtained="$3"
  if [ "$expected" = "$obtained" ]; then
    printf 'ok: %s (%s)\n' "$description" "$obtained"
    pass=$((pass + 1))
  else
    printf 'FALHA: %s — esperado=%s obtido=%s\n' "$description" "$expected" "$obtained"
    fail=$((fail + 1))
  fi
}

status() {
  local code
  code="$(curl -sS --max-time 10 -o /dev/null -w '%{http_code}' "$@" 2>/dev/null)" || code=000
  printf '%s' "$code"
}

post_scheduling() {
  curl -sS --max-time 15 -H 'Content-Type: application/json' -d "$1" \
    -w '\n%{http_code}' "$BASE/schedulings" 2>/dev/null || printf '\n000'
}

sql() {
  docker compose exec -T postgres sh -c \
    'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tA -c "$1"' sh "$1" 2>/dev/null
}

service_rows="$(docker compose ps --format '{{.Service}}|{{.State}}|{{.Health}}' 2>/dev/null)" || service_rows=""
api_state="$(printf '%s\n' "$service_rows" | awk -F '|' '$1 == "api" {print $2; exit}')"
postgres_health="$(printf '%s\n' "$service_rows" | awk -F '|' '$1 == "postgres" {print $3; exit}')"
[ -n "$api_state" ] || api_state="indisponível"
[ -n "$postgres_health" ] || postgres_health="indisponível"
check "Compose: API em execução" "running" "$api_state"
check "Compose: PostgreSQL saudável" "healthy" "$postgres_health"

check "Smoke: GET /" "200" "$(status "$BASE/")"
check "Smoke: rota inexistente" "404" "$(status "$BASE/rota-inexistente-material-13")"

migration_output="$(docker compose exec -T api pnpm migration:show:prod 2>&1)"
migration_exit=$?
if [ "$migration_exit" -eq 0 ]; then
  pending="$(printf '%s\n' "$migration_output" | grep -c '^\[ \]' || true)"
  check "Migrations pendentes (listagem somente leitura)" "0" "$pending"
else
  check "Migrations pendentes (listagem somente leitura)" "0 pendentes; comando disponível" "indisponível"
fi

invalid_response="$(post_scheduling '{"serviceId":"33333333-3333-4333-8333-333333333333","professionalId":"44444444-4444-4444-8444-444444444444","startsAt":"2030-01-01T14:00:00.000Z"}')"
invalid_status="$(printf '%s\n' "$invalid_response" | tail -n 1)"
check "UC01: customerId obrigatório" "400" "$invalid_status"

invalid_uuid_response="$(post_scheduling '{"customerId":"uuid-invalido","serviceId":"33333333-3333-4333-8333-333333333333","professionalId":"44444444-4444-4444-8444-444444444444","startsAt":"2030-01-01T14:00:00.000Z"}')"
invalid_uuid_status="$(printf '%s\n' "$invalid_uuid_response" | tail -n 1)"
check "UC01: UUID inválido" "400" "$invalid_uuid_status"

unknown_service_id="$(cat /proc/sys/kernel/random/uuid 2>/dev/null || true)"
unknown_service_payload="$(printf '{"customerId":"%s","serviceId":"%s","professionalId":"%s","startsAt":"2030-01-01T14:00:00.000Z"}' \
  "$(cat /proc/sys/kernel/random/uuid 2>/dev/null || true)" "$unknown_service_id" \
  "$(cat /proc/sys/kernel/random/uuid 2>/dev/null || true)")"
unknown_service_response="$(post_scheduling "$unknown_service_payload")"
unknown_service_status="$(printf '%s\n' "$unknown_service_response" | tail -n 1)"
check "UC01: serviço ausente no catálogo" "404" "$unknown_service_status"

customer_id="$(cat /proc/sys/kernel/random/uuid 2>/dev/null || true)"
professional_id="$(cat /proc/sys/kernel/random/uuid 2>/dev/null || true)"
starts_at="$(date -u -d '+48 hours' '+%Y-%m-%dT%H:%M:%S.000Z' 2>/dev/null || true)"
if [ -z "$customer_id" ] || [ -z "$professional_id" ] || [ -z "$starts_at" ]; then
  check "UC01: dados aleatórios para a solicitação" "UUIDs e data futura gerados" "indisponível"
  scheduling_id=""
else
  valid_payload="$(printf '{"customerId":"%s","serviceId":"33333333-3333-4333-8333-333333333333","professionalId":"%s","startsAt":"%s"}' "$customer_id" "$professional_id" "$starts_at")"
  valid_response="$(post_scheduling "$valid_payload")"
  valid_status="$(printf '%s\n' "$valid_response" | tail -n 1)"
  valid_body="$(printf '%s\n' "$valid_response" | sed '$d')"
  check "UC01: solicitação válida" "201" "$valid_status"
  scheduling_id="$(printf '%s\n' "$valid_body" | sed -n 's/.*"schedulingId":"\([^"]*\)".*/\1/p')"
  if [ -n "$scheduling_id" ]; then
    check "UC01: identificador retornado" "presente" "presente"
  else
    check "UC01: identificador retornado" "presente" "ausente"
  fi

  extra_customer="$(cat /proc/sys/kernel/random/uuid 2>/dev/null || true)"
  extra_professional="$(cat /proc/sys/kernel/random/uuid 2>/dev/null || true)"
  extra_payload="$(printf '{"customerId":"%s","serviceId":"33333333-3333-4333-8333-333333333333","professionalId":"%s","startsAt":"%s","campoExtra":"remover"}' "$extra_customer" "$extra_professional" "$starts_at")"
  extra_response="$(post_scheduling "$extra_payload")"
  extra_status="$(printf '%s\n' "$extra_response" | tail -n 1)"
  extra_body="$(printf '%s\n' "$extra_response" | sed '$d')"
  if [ "$extra_status" = "201" ] && ! printf '%s' "$extra_body" | grep -q '"campoExtra"'; then
    extra_result="201 e sem campoExtra"
  else
    extra_result="$extra_status ou campoExtra presente"
  fi
  check "UC01: propriedade extra descartada" "201 e sem campoExtra" "$extra_result"
fi

if [ -n "${scheduling_id:-}" ]; then
  persisted="$(sql "SELECT count(*) FROM scheduling.schedulings WHERE \"schedulingId\" = '$scheduling_id' AND \"customerId\" = '$customer_id' AND \"serviceId\" = '33333333-3333-4333-8333-333333333333' AND \"professionalId\" = '$professional_id' AND \"startsAt\" = '$starts_at'::timestamptz")" || persisted=""
  check "Banco: registro criado com os dados enviados" "1" "$persisted"
else
  check "Banco: registro criado com os dados enviados" "1" "FALHA: sem identificador para consulta"
fi

if [ "$durability" -eq 1 ] && [ -n "${scheduling_id:-}" ]; then
  if docker compose restart api >/dev/null 2>&1; then
    check "Durabilidade: reiniciar somente API" "reiniciada" "reiniciada"
    ready=000
    attempt=1
    while [ "$attempt" -le 30 ]; do
      ready="$(status "$BASE/")"
      [ "$ready" = "200" ] && break
      sleep 1
      attempt=$((attempt + 1))
    done
    check "Durabilidade: API pronta após restart" "200" "$ready"
    persisted_after="$(sql "SELECT count(*) FROM scheduling.schedulings WHERE \"schedulingId\" = '$scheduling_id' AND \"customerId\" = '$customer_id' AND \"serviceId\" = '33333333-3333-4333-8333-333333333333' AND \"professionalId\" = '$professional_id' AND \"startsAt\" = '$starts_at'::timestamptz")" || persisted_after=""
    check "Durabilidade: mesmo registro persiste" "1" "$persisted_after"
  else
    check "Durabilidade: reiniciar somente API" "reiniciada" "falhou"
  fi
elif [ "$durability" -eq 1 ]; then
  check "Durabilidade: registro disponível para restart" "identificador presente" "ausente; restart não executado"
fi

echo
echo "Resultado: $pass ok, $fail falha(s)"
[ "$fail" -eq 0 ]
