#!/bin/sh
set -eu

if [ "$(git branch --show-current)" != "main" ]; then
  echo "请在 main 上发布" >&2
  exit 1
fi

status=$(git status --porcelain --untracked-files=normal)
if [ -n "$status" ]; then
  echo "工作区不干净" >&2
  exit 1
fi

git fetch github
tree=$(git rev-parse "main^{tree}")
parent=$(git rev-parse github/main)
previous=$(git rev-parse --verify --quiet refs/heads/github || true)

if [ -n "$previous" ] && ! git merge-base --is-ancestor "$previous" "$parent"; then
  echo "本地 github 分支存在未发布的提交，已停止" >&2
  exit 1
fi

if [ "$tree" = "$(git rev-parse "${parent}^{tree}")" ]; then
  echo "github/main 已是当前内容"
  exit 0
fi

commit=$(git commit-tree "$tree" -p "$parent" -m "发布站点当前内容")
git push github "$commit:refs/heads/main"
git update-ref refs/heads/github "$commit" "$previous"
git branch --set-upstream-to=github/main github >/dev/null
echo "已推送 ${commit}，请以 GitHub Actions 部署结果为准"
