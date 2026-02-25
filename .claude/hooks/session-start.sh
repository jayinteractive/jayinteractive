#!/bin/bash
set -euo pipefail

# Only run in remote (Claude Code on the web) environments
if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR}"

# Use Ruby 3.1.6 (compatible with project dependencies)
export RBENV_VERSION=3.1.6

# Install Ruby gems via Bundler
/opt/rbenv/versions/3.1.6/bin/bundle install
