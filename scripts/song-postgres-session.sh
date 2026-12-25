name=${1:?Missing disposable container name}
[[ $name =~ ^songkeyfinder-review-[0-9]+-[0-9]+$ ]] || { echo 'Invalid container name'; exit 1; }
[[ $(docker inspect -f '{{.HostConfig.NetworkMode}}' "$name") == none ]]
[[ $(docker inspect -f '{{if index .HostConfig.Tmpfs "/var/lib/postgresql/data"}}yes{{end}}' "$name") == yes ]]
tmp=$(mktemp -d)
cleanup_session() { local status=$?
  if (( status != 0 )); then cat "$tmp"/*.log >&2 2>/dev/null || true; fi
  rm -rf "$tmp"
}
trap cleanup_session EXIT
sql() { docker exec -i "$name" psql -U postgres -d postgres -X -q -v ON_ERROR_STOP=1 "$@"; }
session() { local app=$1; shift; docker exec -i -e "PGAPPNAME=$app" "$name" psql -U postgres -d postgres -X -q -v ON_ERROR_STOP=1 "$@"; }
wait_event() {
  local app=$1 event=$2 i
  for ((i=0; i<100; i++)); do
    if [[ $(sql -Atc "select count(*) from pg_stat_activity where application_name='$app' \
      and (wait_event='$event' or wait_event_type='$event')") == 1 ]]; then return 0; fi
    sleep .1
  done
  echo "Timed out waiting for $app $event"; return 1
}
