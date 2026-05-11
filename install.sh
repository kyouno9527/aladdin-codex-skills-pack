#!/usr/bin/env bash
set -euo pipefail

package_root="$(cd "$(dirname "$0")" && pwd)"
codex_home="${CODEX_HOME:-"$HOME/.codex"}"
target_skills="$codex_home/skills"

mkdir -p "$target_skills"

for skill_dir in "$package_root"/skills/*; do
  [ -d "$skill_dir" ] || continue
  name="$(basename "$skill_dir")"
  target="$target_skills/$name"
  if [ -e "$target" ]; then
    echo "Skip existing skill: $name"
  else
    cp -R "$skill_dir" "$target"
    echo "Installed skill: $name"
  fi
done

echo
echo "Done. Restart Codex to pick up the new skills."
echo "Optional: copy AGENTS.md into your project root to use the Aladdin persona."
