import Cocoa
import WebKit
import ServiceManagement
import UniformTypeIdentifiers
import Carbon

class Panel: NSPanel { override var canBecomeKey: Bool { true } }
// Darkens the glass a little in dark mode (like the other widgets), over the whole widget including the resize margin.
class Tint: NSView {
    override var wantsUpdateLayer: Bool { true }
    override func updateLayer() {
        let dark = effectiveAppearance.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua
        layer?.backgroundColor = NSColor.black.withAlphaComponent(dark ? 0.32 : 0).cgColor
    }
    override func viewDidChangeEffectiveAppearance() { needsDisplay = true }
}

class Grip: NSView {
    override func acceptsFirstMouse(for e: NSEvent?) -> Bool { true } // works on the first click, even when Arcade isn't the active app
    override func mouseDown(with e: NSEvent) { window?.performDrag(with: e) }
}

// Wide, invisible resize zones (the borderless window's own edge is only a few pixels): dx/dy say which edges move (-1 left/bottom, 1 right/top).
class EdgeHandle: NSView {
    let dx: CGFloat, dy: CGFloat
    var start = NSPoint.zero, startFrame = NSRect.zero
    init(dx: CGFloat, dy: CGFloat) { self.dx = dx; self.dy = dy; super.init(frame: .zero) }
    override func acceptsFirstMouse(for e: NSEvent?) -> Bool { true }
    required init?(coder: NSCoder) { fatalError() }
    var cursor: NSCursor {
        if #available(macOS 15.0, *) {
            let p: NSCursor.FrameResizePosition = dx < 0 ? (dy < 0 ? .bottomLeft : dy > 0 ? .topLeft : .left)
                : dx > 0 ? (dy < 0 ? .bottomRight : dy > 0 ? .topRight : .right) : (dy < 0 ? .bottom : .top)
            return .frameResize(position: p, directions: .all)
        }
        return dy == 0 ? .resizeLeftRight : dx == 0 ? .resizeUpDown : .crosshair
    }
    override func updateTrackingAreas() {
        trackingAreas.forEach(removeTrackingArea)
        addTrackingArea(NSTrackingArea(rect: bounds, options: [.mouseEnteredAndExited, .mouseMoved, .activeAlways], owner: self))
    }
    override func mouseEntered(with e: NSEvent) { cursor.set() }
    override func mouseMoved(with e: NSEvent) { cursor.set() }
    override func mouseExited(with e: NSEvent) { NSCursor.arrow.set() }
    override func mouseDown(with e: NSEvent) { start = NSEvent.mouseLocation; startFrame = window?.frame ?? .zero }
    override func mouseDragged(with e: NSEvent) {
        let p = NSEvent.mouseLocation, f = startFrame
        let w = dx != 0 ? snap(f.width + dx * (p.x - start.x)) : f.width   // sizes jump between widget sizes, like the native resize
        let h = dy != 0 ? snap(f.height + dy * (p.y - start.y)) : f.height
        window?.setFrame(NSRect(x: dx < 0 ? f.maxX - w : f.minX, y: dy < 0 ? f.maxY - h : f.minY, width: w, height: h), display: true)
        cursor.set()
    }
    override func mouseUp(with e: NSEvent) { delegate.snapToGrid() }
}

// macOS widget grid: 1 block = 164pt, 16pt gap → 164, 344, 524, 704…
func snap(_ v: CGFloat) -> CGFloat {
    let n = max(1, min(5, ((v + 16) / 180).rounded()))
    return n * 164 + (n - 1) * 16
}

class App: NSObject, NSApplicationDelegate, NSWindowDelegate, WKUIDelegate, WKNavigationDelegate {
    var win: Panel!
    var web: WKWebView!

    func applicationDidFinishLaunching(_ n: Notification) {
        let r = NSRect(x: 0, y: 0, width: 164, height: 164)
        win = Panel(contentRect: r, styleMask: [.borderless, .resizable], backing: .buffered, defer: false)
        // Just below normal windows, on all Spaces, never auto-hidden.
        win.level = deskLevel
        win.collectionBehavior = [.canJoinAllSpaces, .stationary, .ignoresCycle]
        win.hidesOnDeactivate = false
        win.isOpaque = false
        win.backgroundColor = .clear
        win.hasShadow = true
        win.minSize = r.size
        win.delegate = self

        // Native glass, follows system light/dark. Stretchable mask = any size keeps round corners.
        let fx = NSVisualEffectView(frame: r)
        fx.material = .popover
        fx.blendingMode = .behindWindow
        fx.state = .active
        let m = NSImage(size: NSSize(width: 49, height: 49), flipped: false) {
            NSBezierPath(roundedRect: $0, xRadius: 22, yRadius: 22).fill(); return true
        }
        m.capInsets = NSEdgeInsets(top: 24, left: 24, bottom: 24, right: 24)
        m.resizingMode = .stretch
        fx.maskImage = m
        win.contentView = fx

        // the page sits inside a 10pt margin (left, right, bottom) kept free for the resize zones, so WebKit never sees the cursor there
        let T: CGFloat = 10
        web = WKWebView(frame: NSRect(x: T, y: T, width: r.width - 2 * T, height: r.height - T), configuration: WKWebViewConfiguration())
        web.setValue(false, forKey: "drawsBackground")
        web.autoresizingMask = [.width, .height]
        web.uiDelegate = self // lets <input type=file> open the native picker
        web.navigationDelegate = self
        let tint = Tint(frame: r); tint.wantsLayer = true; tint.autoresizingMask = [.width, .height]; fx.addSubview(tint)
        fx.addSubview(web)
        if let url = Bundle.main.url(forResource: "index", withExtension: "html") {
            web.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        }

        // Top strip: drag to move, right-click to quit. Resize: drag any edge/corner.
        let grip = Grip(frame: NSRect(x: 0, y: r.height - 14, width: r.width, height: 14))
        grip.autoresizingMask = [.width, .minYMargin]
        let menu = NSMenu()
        menu.addItem(withTitle: "Quitter Arcade", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "")
        grip.menu = menu
        fx.addSubview(grip)

        // resize zones: 10pt edges (left, right, bottom; the top strip moves the widget), 18pt bottom corners, small top corners (they stay in the grip strip)
        let C: CGFloat = 18, K: CGFloat = 14, w = r.width, h = r.height
        for (dx, dy, fr, mask) in [(-1, 0, NSRect(x: 0, y: C, width: T, height: h - 2 * C), NSView.AutoresizingMask([.height, .maxXMargin])),
                                   (1, 0, NSRect(x: w - T, y: C, width: T, height: h - 2 * C), [.height, .minXMargin]),
                                   (0, -1, NSRect(x: C, y: 0, width: w - 2 * C, height: T), [.width, .maxYMargin]),
                                   (-1, -1, NSRect(x: 0, y: 0, width: C, height: C), [.maxXMargin, .maxYMargin]),
                                   (1, -1, NSRect(x: w - C, y: 0, width: C, height: C), [.minXMargin, .maxYMargin]),
                                   (-1, 1, NSRect(x: 0, y: h - K, width: K, height: K), [.maxXMargin, .minYMargin]),
                                   (1, 1, NSRect(x: w - K, y: h - K, width: K, height: K), [.minXMargin, .minYMargin])] as [(CGFloat, CGFloat, NSRect, NSView.AutoresizingMask)] {
            let e = EdgeHandle(dx: dx, dy: dy); e.frame = fr; e.autoresizingMask = mask; fx.addSubview(e)
        }

        if win.setFrameUsingName("ArcadeWidget") {
            var f = win.frame
            let s = NSSize(width: snap(f.width), height: snap(f.height))
            f.origin.y += f.height - s.height; f.size = s
            win.setFrame(f, display: true)
        } else if let s = NSScreen.main?.visibleFrame {
            win.setFrameOrigin(NSPoint(x: s.maxX - 188, y: s.maxY - 188))
        }
        win.setFrameAutosaveName("ArcadeWidget")
        snapToGrid(animate: false)
        win.orderFrontRegardless()

        try? SMAppService.mainApp.register() // launch at login

        // battery: pause the game when the Mac sleeps, the screen turns off or the session is locked/switched
        let ws = NSWorkspace.shared.notificationCenter
        for n in [NSWorkspace.willSleepNotification, NSWorkspace.screensDidSleepNotification, NSWorkspace.sessionDidResignActiveNotification] {
            ws.addObserver(forName: n, object: nil, queue: .main) { [weak self] _ in self?.js("arcadeHidden()") }
        }
        // Low Power Mode → reduced effects (fewer particles and glows)
        NotificationCenter.default.addObserver(forName: .NSProcessInfoPowerStateDidChange, object: nil, queue: .main) { [weak self] _ in self?.sendPower() }

        // Global hotkey ⌥⇧A: bring the widget in front of everything to play, press again (or click away) to send it back.
        var spec = EventTypeSpec(eventClass: OSType(kEventClassKeyboard), eventKind: UInt32(kEventHotKeyPressed))
        InstallEventHandler(GetApplicationEventTarget(), { _, _, _ in
            DispatchQueue.main.async { delegate.toggleFront() }; return noErr
        }, 1, &spec, nil, nil)
        var ref: EventHotKeyRef?
        RegisterEventHotKey(UInt32(kVK_ANSI_A), UInt32(optionKey | shiftKey), EventHotKeyID(signature: 0x41524344, id: 1),
                            GetApplicationEventTarget(), 0, &ref)
    }

    func webView(_ w: WKWebView, runOpenPanelWith p: WKOpenPanelParameters, initiatedByFrame f: WKFrameInfo,
                 completionHandler done: @escaping ([URL]?) -> Void) {
        let o = NSOpenPanel()
        o.allowedContentTypes = [.image]
        NSApp.activate(ignoringOtherApps: true)
        o.begin { done($0 == .OK ? o.urls : nil) }
    }

    func js(_ code: String) { web?.evaluateJavaScript("window.arcadeHidden&&(" + code + ")", completionHandler: nil) }
    func sendPower() { web?.evaluateJavaScript("window.arcadePower&&arcadePower(\(ProcessInfo.processInfo.isLowPowerModeEnabled))", completionHandler: nil) }
    func webView(_ w: WKWebView, didFinish n: WKNavigation!) { sendPower() }
    // widget fully covered by other windows (or on a hidden Space): pause and stop drawing
    func windowDidChangeOcclusionState(_ n: Notification) { if !win.occlusionState.contains(.visible) { js("arcadeHidden()") } }

    let deskLevel = NSWindow.Level(rawValue: NSWindow.Level.normal.rawValue - 1)
    func toggleFront() {
        if win.level == .floating && win.isKeyWindow { sendBack(); return }
        win.level = .floating
        NSApp.activate(ignoringOtherApps: true)
        win.makeKeyAndOrderFront(nil)
    }
    func sendBack() { win.level = deskLevel; if win.isKeyWindow { NSApp.deactivate() } }
    func windowDidResignKey(_ n: Notification) { if win.level == .floating { win.level = deskLevel } }

    // Same placement grid as the Apple desktop widgets: 180pt steps (164 + 16 gap), columns from the left or the right edge,
    // rows starting 11pt under the menu bar. Applied when a move or resize ends.
    func snapToGrid(animate: Bool = true) {
        guard let sc = win.screen ?? NSScreen.main else { return }
        let F = sc.frame, f = win.frame, top0 = F.maxY - sc.visibleFrame.maxY + 11
        let xs = (0...12).flatMap { k -> [CGFloat] in [16 + CGFloat(k) * 180, F.width - 16 - f.width - CGFloat(k) * 180] }
            .filter { $0 >= 0 && $0 + f.width <= F.width }
        let ys = (0...12).map { top0 + CGFloat($0) * 180 }.filter { $0 + f.height <= F.height }
        let cx = f.minX - F.minX, cy = F.maxY - f.maxY
        guard let x = xs.min(by: { abs($0 - cx) < abs($1 - cx) }), let y = ys.min(by: { abs($0 - cy) < abs($1 - cy) }) else { return }
        let nf = NSRect(x: F.minX + x, y: F.maxY - y - f.height, width: f.width, height: f.height)
        if abs(nf.minX - f.minX) < 0.5 && abs(nf.minY - f.minY) < 0.5 { return }
        win.setFrame(nf, display: true, animate: animate)
    }
    var snapTimer: Timer?
    func windowDidMove(_ n: Notification) { // the drag is run by the window server: wait until the mouse is released, then snap
        snapTimer?.invalidate()
        snapTimer = Timer.scheduledTimer(withTimeInterval: 0.15, repeats: true) { [weak self] t in
            if NSEvent.pressedMouseButtons == 0 { t.invalidate(); self?.snapToGrid() }
        }
    }
    func windowDidEndLiveResize(_ n: Notification) { snapToGrid() }

    func windowWillResize(_ w: NSWindow, to s: NSSize) -> NSSize {
        NSSize(width: snap(s.width), height: snap(s.height))
    }
}

let app = NSApplication.shared
let delegate = App()
app.delegate = delegate
app.setActivationPolicy(.accessory)
app.run()
