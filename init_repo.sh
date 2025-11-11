#!/usr/bin/env bash
# Minimal repo init helper. Run from project root.

set -e

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT_DIR"

echo "Initializing git repository in $ROOT_DIR"
if [ -d .git ]; then
  echo "Git already initialized."
else
  git init
fi

git add .
git commit -m "Initial project import" || echo "Nothing to commit or already committed."

if command -v gh >/dev/null 2>&1; then
  read -p "Create GitHub repo using gh? (y/N): " create_remote
  if [[ "$create_remote" =~ ^[Yy]$ ]]; then
    read -p "Repo name (default: FaceDetectSite): " repo_name
    repo_name=${repo_name:-FaceDetectSite}
    read -p "Public or private? (public/private, default public): " visibility
    visibility=${visibility:-public}
    echo "Creating repo $repo_name ($visibility) on GitHub..."
    gh repo create "$repo_name" --"$visibility" --source=. --remote=origin --push
    echo "Remote created and pushed."
  else
    echo "Skipping remote creation. You can add a remote later with:"
    echo "  git remote add origin https://github.com/<user>/<repo>.git"
    echo "  git branch -M main"
    echo "  git push -u origin main"
  fi
else
  echo "GitHub CLI (gh) not found. To create a remote, either install gh or create a repo on GitHub and run:"
  echo "  git remote add origin https://github.com/<user>/<repo>.git"
  echo "  git branch -M main"
  echo "  git push -u origin main"
fi
