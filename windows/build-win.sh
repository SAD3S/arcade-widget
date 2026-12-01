#!/bin/zsh
# Builds Arcade for Windows (x64) from the same index.html as the Mac app → windows/dist/Arcade-Windows
# (done by hand: @electron/packager's unzip step hangs under recent Node versions)
set -e
cd "$(dirname "$0")"
V=$(node -p "require('./node_modules/electron/package.json').version")
Z=$(ls ~/Library/Caches/electron/*/electron-v$V-win32-x64.zip 2>/dev/null | head -1)
if [ -z "$Z" ]; then node -e "require('@electron/get').downloadArtifact({version:'$V',platform:'win32',arch:'x64',artifactName:'electron'}).then(p=>console.log(p))"; Z=$(ls ~/Library/Caches/electron/*/electron-v$V-win32-x64.zip | head -1); fi
OUT=dist/Arcade-Windows
rm -rf dist && mkdir -p $OUT && unzip -q "$Z" -d $OUT
mv $OUT/electron.exe $OUT/Arcade.exe && rm -f $OUT/resources/default_app.asar
mkdir -p $OUT/resources/app && cp package.json main.js preload.js icon.png ../index.html $OUT/resources/app/
node seticon.js $OUT/Arcade.exe icon.ico
