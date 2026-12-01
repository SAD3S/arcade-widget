// Generates AppIcon.icns (pixel joystick on an LCD tile). Run once: swift make_icon.swift && iconutil -c icns AppIcon.iconset
import Cocoa
let JOY=["..........KKK...........",".........KDDDK..........",".........KDMDK..........","..........KDK...........","..........KDLK..........","..........KDLK..........","..........KDLK..........","..........KDLK..........","......KKKKKDLKKKK.......","....KKLLLKDDDDKLLKK.....","..KKLLLLLLKKKKLLLLLKK...",".KLLLLLLLLLLLLLLLLLLLK..","KMLLLLLLLLLLLLLLLLLLMMK.","KMMMLLLLLLLLLLLLLLMMMMK.",".KKMMMMLLLLLLLLMMMMMKK..","...KKKMMMMLLMMMMMKKK....","......KKKKMMKKKK.....K..","..........KK.......KK.K.","..KK..............K...K.",".K..K...........KK...K..","K....KKKKKKKKKKK....KK..","........................"]
let pal:[Character:NSColor]=["K":NSColor(srgbRed:0.15,green:0.15,blue:0.12,alpha:1),"D":NSColor(srgbRed:0.24,green:0.24,blue:0.2,alpha:1),"M":NSColor(srgbRed:0.49,green:0.48,blue:0.41,alpha:1),"L":NSColor(srgbRed:0.84,green:0.84,blue:0.76,alpha:1)]
try? FileManager.default.createDirectory(atPath:"AppIcon.iconset",withIntermediateDirectories:true)
for (sz,name) in [(16,"16x16"),(32,"16x16@2x"),(32,"32x32"),(64,"32x32@2x"),(128,"128x128"),(256,"128x128@2x"),(256,"256x256"),(512,"256x256@2x"),(512,"512x512"),(1024,"512x512@2x")]{
 let s=CGFloat(sz),img=NSImage(size:NSSize(width:s,height:s),flipped:true){r in
  let inset=s*0.1,tile=r.insetBy(dx:inset,dy:inset)
  NSColor(srgbRed:0.71,green:0.71,blue:0.62,alpha:1).setFill();NSBezierPath(roundedRect:tile,xRadius:tile.width*0.22,yRadius:tile.width*0.22).fill()
  let p=floor(tile.width*0.72/24),ox=tile.midX-p*12,oy=tile.midY-p*11
  for(j,row) in JOY.enumerated(){for(i,ch) in row.enumerated() where ch != "."{pal[ch]!.setFill();NSRect(x:ox+CGFloat(i)*p,y:oy+CGFloat(j)*p,width:p,height:p).fill()}}
  return true}
 let rep=NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:sz,pixelsHigh:sz,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0)!
 NSGraphicsContext.saveGraphicsState();NSGraphicsContext.current=NSGraphicsContext(bitmapImageRep:rep);img.draw(in:NSRect(x:0,y:0,width:s,height:s));NSGraphicsContext.restoreGraphicsState()
 try! rep.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:"AppIcon.iconset/icon_\(name).png"))}
