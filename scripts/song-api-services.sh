start_database() {
  docker run -d --rm --pull=never --name "$db" --network "$net" --network-alias db \
    --tmpfs /var/lib/postgresql/data:rw,size=1073741824 -e POSTGRES_PASSWORD="$password" "$pg_image" >/dev/null
  db_started=true
  for ((i=0; i<60; i++)); do
    if docker exec "$db" pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1; then return; fi
    sleep 1
  done
  echo 'PostgreSQL did not become ready'; return 1
}
wait_http() {
  local url=$1 i
  for ((i=0; i<60; i++)); do
    if curl --noproxy '*' --max-time 2 -fsS "$url" >/dev/null 2>&1; then return; fi
    sleep 1
  done
  echo 'Local service did not become ready'; return 1
}
start_auth() {
  docker run -d --rm --pull=never --name "$auth" --network "$net" -p 127.0.0.1::9999 \
    -e GOTRUE_API_HOST=0.0.0.0 -e GOTRUE_API_PORT=9999 -e API_EXTERNAL_URL=http://127.0.0.1 \
    -e GOTRUE_SITE_URL=http://127.0.0.1 -e GOTRUE_DB_DRIVER=postgres \
    -e "GOTRUE_DB_DATABASE_URL=postgres://supabase_auth_admin:$password@db:5432/postgres" \
    -e GOTRUE_JWT_SECRET="$jwt" -e GOTRUE_JWT_AUD=authenticated -e GOTRUE_DISABLE_SIGNUP=true \
    -e GOTRUE_EXTERNAL_EMAIL_ENABLED=false "$auth_image" >/dev/null
  auth_started=true
  local binding
  binding=$(docker port "$auth" 9999/tcp)
  export SONG_AUTH_URL="http://$binding"
  wait_http "$SONG_AUTH_URL/health"
}
start_rest() {
  docker run -d --rm --pull=never --name "$rest" --network "$net" -p 127.0.0.1::3000 \
    -e "PGRST_DB_URI=postgres://authenticator:$password@db:5432/postgres" \
    -e PGRST_DB_SCHEMAS=public -e PGRST_DB_ANON_ROLE=anon -e PGRST_DB_EXTRA_SEARCH_PATH=public,extensions \
    -e PGRST_JWT_SECRET="$jwt" "$rest_image" >/dev/null
  rest_started=true
  local binding
  binding=$(docker port "$rest" 3000/tcp)
  export SONG_REST_URL="http://$binding"
  wait_http "$SONG_REST_URL/"
}
