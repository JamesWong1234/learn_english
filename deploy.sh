#!/usr/bin/env bash
# 构建并部署到 GitHub Pages 的 gh-pages 分支
# 用法：bash deploy.sh
set -e

REMOTE=$(git config --get remote.origin.url)
echo "→ 构建生产版本..."
npm run build

echo "→ 发布 dist 到 gh-pages 分支..."
cd dist
rm -rf .git
git init -q -b gh-pages
git add -A
git commit -q -m "deploy $(date '+%Y-%m-%d %H:%M:%S')"
git push -q -f "$REMOTE" gh-pages
cd ..

echo "✓ 已部署。几十秒后刷新 GitHub Pages 网址即可看到更新。"
