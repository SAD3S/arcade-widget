#!/bin/zsh
# Builds the Mac app and the Windows app, then puts both in ~/Desktop/Arcade.zip with install notes.
set -e
cd "$(dirname "$0")"
./build.sh
./windows/build-win.sh
P=build/package && rm -rf $P && mkdir -p $P/Mac $P/Windows
cp -R build/Arcade.app $P/Mac/ && cp -R windows/dist/Arcade-Windows $P/Windows/Arcade && cp LISEZMOI.txt $P/
rm -f ~/Desktop/Arcade.zip && (cd $P && ditto -c -k --norsrc --noextattr . ~/Desktop/Arcade.zip)
ls -lh ~/Desktop/Arcade.zip
