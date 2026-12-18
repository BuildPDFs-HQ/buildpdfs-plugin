#!/bin/sh
# Copies the shared files into claude/, the Claude plugin folder.
# The claude.ai directory takes a plugin folder with Claude files only, so the
# Claude plugin lives in claude/ and not at the repo root. Edit the sources, then
# run this script: sh scripts/claude.sh. CI (scripts/check.ts) fails when a copy differs.
set -eu
mkdir -p claude/.claude-plugin claude/skills/buildpdfs
cp skills/buildpdfs/SKILL.md claude/skills/buildpdfs/SKILL.md
cp assets/icon.png claude/.claude-plugin/icon.png
cp .mcp.json claude/.mcp.json
cp LICENSE claude/LICENSE
