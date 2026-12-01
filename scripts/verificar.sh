#!/usr/bin/env bash
set -euo pipefail

API="${API_URL:-http://localhost:8081/catalogo-microservicio/api/v1/productos}"

echo "1) Esperando al microservicio..."
for intento in $(seq 1 60); do
    if curl -fsS "$API" >/dev/null 2>&1; then
        echo "   Backend listo (intento $intento)"
        break
    fi
    sleep 2
done

echo "2) GET inicial (catálogo semilla)"
curl -fsS "$API" | python3 -m json.tool

echo "3) OPTIONS (preflight CORS)"
curl -s -o /dev/null -D - -X OPTIONS "$API" \
    -H 'Origin: http://localhost:5173' \
    -H 'Access-Control-Request-Method: POST' | grep -i '^access-control'

echo "4) POST (crear producto de prueba)"
CREADO=$(curl -fsS -X POST "$API" -H 'Content-Type: application/json' \
    -d '{"nombre":"Producto de prueba","precio":12.34,"stock":7}')
echo "$CREADO" | python3 -m json.tool
ID=$(printf '%s' "$CREADO" | python3 -c 'import json,sys; print(json.load(sys.stdin)["id"])')

echo "5) GET después de crear"
curl -fsS "$API" | python3 -m json.tool

echo "6) DELETE del producto $ID"
curl -s -o /dev/null -w '   HTTP %{http_code}\n' -X DELETE "$API/$ID"

echo "7) GET final (sin el producto de prueba)"
curl -fsS "$API" | python3 -m json.tool
