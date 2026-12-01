#!/bin/zsh
# Builds Arcade.app, installs it to ~/Applications and launches it.
set -e
cd "$(dirname "$0")"
APP=build/Arcade.app
rm -rf build && mkdir -p $APP/Contents/{MacOS,Resources}
# universal binary: runs on Apple silicon and Intel Macs
swiftc -O -target arm64-apple-macos13 main.swift -o build/arcade-arm64
swiftc -O -target x86_64-apple-macos13 main.swift -o build/arcade-x86_64
lipo -create build/arcade-arm64 build/arcade-x86_64 -output $APP/Contents/MacOS/Arcade && rm build/arcade-*
cp index.html AppIcon.icns $APP/Contents/Resources/
cat > $APP/Contents/Info.plist <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleExecutable</key><string>Arcade</string>
<key>CFBundleIdentifier</key><string>local.arcade.widget</string>
<key>CFBundleName</key><string>Arcade</string>
<key>CFBundleIconFile</key><string>AppIcon</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>LSMinimumSystemVersion</key><string>13.0</string>
<key>LSUIElement</key><true/>
</dict></plist>
EOF
codesign -s - --force $APP
pkill -x Arcade || true
mkdir -p ~/Applications && rm -rf ~/Applications/Arcade.app && cp -R $APP ~/Applications/
open ~/Applications/Arcade.app
