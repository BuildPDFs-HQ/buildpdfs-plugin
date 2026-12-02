#!/bin/sh
# Builds the release files into dist/:
#   dist/buildpdfs-openai.zip  plugin.json, mcp.json, skills/ and assets/ for the OpenAI plugin portal
#   dist/buildpdfs.skill       the skill folder, as buildpdfs/SKILL.md at the top of the archive
# Only files that git tracks go in. Run it from the repo root: sh scripts/build.sh
set -eu
rm -rf dist
mkdir dist
git ls-files plugin.json mcp.json skills assets | zip -X -q dist/buildpdfs-openai.zip -@
(cd skills && git ls-files buildpdfs | zip -X -q ../dist/buildpdfs.skill -@)
unzip -l dist/buildpdfs-openai.zip
unzip -l dist/buildpdfs.skill
