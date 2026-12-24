#!/usr/bin/env bash
# Tries tried-image.sh against a registry of this machine. HEAD_SHA was pushed as a tried image by the workflow.
set -uo pipefail
cd "$(dirname "$0")"; export PATH=$PWD/bin:$PATH GITHUB_REPOSITORY=team/store GITHUB_SHA
bad=0; ok() { if [ "$2" = "$3" ]; then echo "ok   $1"; else echo "BAD  $1: '$2' is not '$3'"; bad=1; fi; }
pull() { jq -nc --arg s "$GITHUB_SHA" --arg h "$1" --arg r "$2" '[{merge_commit_sha:$s,head:{sha:$h,repo:{full_name:$r}}}]'; }
digest() { docker buildx imagetools inspect "$1" --format '{{.Manifest.Digest}}' 2>/dev/null; }
go() { export GITHUB_OUTPUT=$(mktemp); ./tried-image.sh "$@" > /tmp/said 2>&1; code=$?; tail -1 /tmp/said; out=$(cat "$GITHUB_OUTPUT"); }
other=$(printf '1%.0s' {1..40})
echo "shape: $(docker buildx imagetools inspect "$TRIAL:$HEAD_SHA" --format '{{.Manifest.MediaType}}')"

PULLS= go release; ok "GitHub does not answer" "$code $out" "0 "
PULLS=$(pull "$HEAD_SHA" stranger/store) go release; ok "from another repository" "$code $out" "0 "
PULLS=$(pull "$other" team/store) go release; ok "no tried image" "$code $out" "0 "
docker buildx imagetools create --prefer-index=false -t "$TRIAL:$other" "$TRIAL:$HEAD_SHA" 2>/dev/null
PULLS=$(pull "$other" team/store) go release; ok "an image of another commit under this name" "$code $out" "0 "
echo x > ../slipped; git add ../slipped; git -c user.name=a -c user.email=a@example.com commit -qm slipped
PULLS=$(pull "$HEAD_SHA" team/store) go release; ok "the merge changed files" "$code $out" "0 "
git reset -q --hard HEAD~1
ok "nothing went live so far" "$(digest "$IMAGE:latest")" ""

PULLS=$(pull "$HEAD_SHA" team/store) go release; ok "the right one" "$code $out" "0 build=$HEAD_SHA"
ok "latest is the tried image" "$(digest "$IMAGE:latest")" "$(digest "$TRIAL:$HEAD_SHA")"
ok "so is the name of the commit" "$(digest "$IMAGE:$GITHUB_SHA")" "$(digest "$TRIAL:$HEAD_SHA")"
docker image prune -af > /dev/null; ok "it runs from the live name" "$(docker run --rm "$IMAGE:latest" 2>/dev/null | head -1)" "$HEAD_SHA"

# A newer release, then back
first=$(digest "$IMAGE:latest")
docker build -q --provenance=false --build-arg APP_BUILD=newer -t "$IMAGE:latest" . > /dev/null; docker push -q "$IMAGE:latest" > /dev/null
ok "a newer one is live" "$([ "$(digest "$IMAGE:latest")" != "$first" ] && echo yes)" yes
go back "$GITHUB_SHA"; ok "back" "$code $out $(digest "$IMAGE:latest")" "0 build=$HEAD_SHA $first"
go back "$other"; ok "back to one that is not kept" "$code $out $(digest "$IMAGE:latest")" "1  $first"
go back 'latest; echo hi'; ok "back to what is no commit" "$code $out" "1 "
exit $bad
