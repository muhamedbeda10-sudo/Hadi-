#!/usr/bin/env bash
# The live names go to an image that is there already; nothing is built (docs/deploy.md).
#
#   scripts/tried-image.sh release        after a merge: the image that the pull request built and tested of these very files
#   scripts/tried-image.sh back <commit>  an image that was live before
#
# env: IMAGE (the live package), TRIAL (the package of tried images), GITHUB_OUTPUT; for release also GH_TOKEN,
# GITHUB_REPOSITORY, GITHUB_SHA. Writes build=<the commit the image says it is> once the live names are given.
# release: whatever is not certain writes nothing and ends well, and the caller builds the image itself.
set -euo pipefail
inspect() { docker buildx imagetools inspect "$1" --format "$2" 2> /dev/null; }
no() { echo "Not taken, so it is built here: $1"; exit 0; }

# by its digest: a name can be given to another image in between, a digest cannot. The same manifest under the live
# names (no index around it), so that the clean-up of old versions has no second part to delete
give() {
  local from=$1 digest=$2 name; shift 2
  docker buildx imagetools create --prefer-index=false "${@/#/--tag=}" "$from@$digest"
  for name in "$@"; do
    [[ "$(inspect "$name" '{{.Manifest.Digest}}')" == "$digest" ]] || { echo "::error::$name is not the image that was meant"; exit 1; }
  done
}

case "${1:-}" in
release)
  pulls=$(gh api "repos/$GITHUB_REPOSITORY/commits/$GITHUB_SHA/pulls") || no "GitHub does not say which pull request this was"
  pull=$(jq -c --arg sha "$GITHUB_SHA" '[.[] | select(.merge_commit_sha == $sha)] | if length == 1 then .[0] else empty end' <<< "$pulls")
  [[ -n "$pull" ]] || no "no pull request was merged as this commit"
  [[ "$(jq -r '.head.repo.full_name' <<< "$pull")" == "$GITHUB_REPOSITORY" ]] || no "the pull request came from another repository"
  head=$(jq -r '.head.sha' <<< "$pull")
  digest=$(inspect "$TRIAL:$head" '{{.Manifest.Digest}}') || no "no tried image of ${head::7} is kept"
  labels=$(inspect "$TRIAL@$digest" '{{json .Image}}' | jq -c '.config.Labels // {}') || no "the tried image cannot be read"
  tree=$(git rev-parse 'HEAD^{tree}')
  [[ "$(jq -r '."org.opencontainers.image.revision"' <<< "$labels")" == "$head" ]] || no "the tried image is of another commit"
  [[ "$(jq -r '."tried.tree"' <<< "$labels")" == "$tree" ]] || no "the tried image is of other files than what was merged"
  give "$TRIAL" "$digest" "$IMAGE:$GITHUB_SHA" "$IMAGE:latest"
  build=$head
  echo "::notice::Not built again: the image tried on the pull request, ${head::7}, is now latest and ${GITHUB_SHA::7}"
  ;;
back)
  to=${2:-}
  [[ "$to" =~ ^[0-9a-f]{40}$ ]] || { echo "::error::Give the whole commit of an earlier release, 40 characters"; exit 1; }
  digest=$(inspect "$IMAGE:$to" '{{.Manifest.Digest}}') || { echo "::error::No image of ${to::7} is kept"; exit 1; }
  build=$(inspect "$IMAGE@$digest" '{{json .Image}}' | jq -r '.config.Env[] | select(startswith("APP_BUILD=")) | ltrimstr("APP_BUILD=")')
  [[ -n "$build" ]] || { echo "::error::The image of ${to::7} does not say its build"; exit 1; }
  give "$IMAGE" "$digest" "$IMAGE:latest"
  echo "::notice::Back: latest is the image of ${to::7} again (build ${build::7})"
  ;;
*) echo "usage: tried-image.sh release | back <commit>"; exit 2 ;;
esac
echo "build=$build" >> "$GITHUB_OUTPUT"
