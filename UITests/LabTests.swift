import XCTest

/// Prints what it finds as lines that start with LAB, and marks the times of each press and hover, so that
/// the script outside can pick the screenshots it took meanwhile.
final class LabTests: XCTestCase {
  override func setUp() { continueAfterFailure = true }

  private func open(_ page: String) -> XCUIApplication {
    let app = XCUIApplication()
    app.launchArguments = ["-page", page]
    app.launch()
    _ = app.staticTexts["frames"].waitForExistence(timeout: 20)
    sleep(1)
    return app
  }

  private func say(_ line: String) { print("LAB \(line)") }
  private func now() -> String { String(format: "%.3f", Date().timeIntervalSince1970) }

  private func frames(_ app: XCUIApplication, _ page: String) {
    say("frames \(page) \(app.staticTexts["frames"].label)")
  }

  private func accessibility(_ app: XCUIApplication, _ key: String) {
    let button = app.buttons[key].firstMatch
    guard button.exists else { return say("accessibility \(key) missing") }
    let f = button.frame
    say(String(format: "accessibility %@=%.1f,%.1f,%.1f,%.1f", key, f.minX, f.minY, f.width, f.height))
  }

  /// The test's own screenshot. In the simulator the test can write to the Mac's disk.
  private func save(_ name: String) {
    try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "/tmp/\(name).png"))
  }

  private func hold(_ name: String, seconds: TimeInterval, _ act: () -> Void) {
    let start = now()
    act()
    say("window \(name) \(start) \(now())")
  }

  func test1Rest() {
    for page in ["below", "beside", "list"] {
      let app = open(page)
      hold("rest-\(page)", seconds: 2) { sleep(3) }
      frames(app, page)
      for look in ["none", "borderless", "plain", "bordered"] {
        let keys = page == "below" ? ["below"] : page == "beside" ? ["trailing", "first", "second"] : ["row", "mixed"]
        for key in keys { accessibility(app, "\(key)-\(look)") }
      }
    }
  }

  func test2Pressed() {
    for (page, key) in [("below", "below"), ("list", "row"), ("list", "mixed")] {
      let app = open(page)
      for look in ["none", "borderless", "plain", "bordered"] {
        let button = app.buttons["\(key)-\(look)"].firstMatch
        guard button.exists else { say("press \(key)-\(look) missing"); continue }
        hold("press-\(key)-\(look)", seconds: 3) { button.press(forDuration: 3.5) }
        sleep(1)
      }
    }
  }

  /// Taps further and further from the edge of the button's own frame, until three in a row do nothing.
  func test3Reach() {
    for look in ["none", "borderless", "plain", "bordered"] {
      let app = open("alone-\(look)")
      frames(app, "alone-\(look)")
      accessibility(app, "alone")
      let f = app.buttons["alone"].firstMatch.frame
      let origin = app.coordinate(withNormalizedOffset: .zero)
      let pressed = app.staticTexts["pressed"]
      func count() -> Int { pressed.exists ? pressed.label.split(separator: ",").count : 0 }
      for (side, dx, dy) in [("up", 0.0, -1.0), ("down", 0.0, 1.0), ("left", -1.0, 0.0), ("right", 1.0, 0.0)] {
        var hits: [Int] = [], misses = 0, out = 1
        while misses < 3 && out <= 45 {
          let before = count()
          let x = f.midX + CGFloat(dx) * (f.width / 2 + CGFloat(out)), y = f.midY + CGFloat(dy) * (f.height / 2 + CGFloat(out))
          origin.withOffset(CGVector(dx: x, dy: y)).tap()
          usleep(150_000)
          if count() > before { hits.append(out); misses = 0 } else { misses += 1 }
          out += 3
        }
        say("reach \(look) \(side) hits=\(hits.map(String.init).joined(separator: ","))")
      }
    }
  }

  /// In a list: does a tap on the row, away from the words, press the button?
  func test4Row() {
    let app = open("list")
    let origin = app.coordinate(withNormalizedOffset: .zero)
    for look in ["none", "borderless", "plain", "bordered"] {
      for key in ["row-\(look)", "mixed-\(look)"] {
        let button = app.buttons[key].firstMatch
        guard button.exists else { say("row \(key) missing"); continue }
        let f = button.frame, before = app.staticTexts["pressed"].exists ? app.staticTexts["pressed"].label : ""
        // The middle of the row: right of the words of the first, left of the button of the second.
        origin.withOffset(CGVector(dx: app.frame.width * 0.62, dy: f.midY)).tap()
        usleep(400_000)
        let after = app.staticTexts["pressed"].exists ? app.staticTexts["pressed"].label : ""
        say("row \(key) button=\(Int(f.minX))...\(Int(f.maxX)) tapped=\(Int(app.frame.width * 0.62)) fires=\(after != before)")
      }
    }
  }

  func test5Hover() {
    say("pointer \(XCUIDevice.shared.supportsPointerInteraction)")
    guard XCUIDevice.shared.supportsPointerInteraction else { return }
    let app = open("hover")
    frames(app, "hover")
    app.coordinate(withNormalizedOffset: CGVector(dx: 0.9, dy: 0.95)).hover()
    hold("hover-nothing", seconds: 3) { sleep(4) }
    let known = app.buttons["Two"].firstMatch
    if known.exists { known.hover(); hold("hover-known", seconds: 3) { sleep(6) }; save("xcui-hover-known") }
    for look in ["none", "borderless", "plain", "bordered", "highlight", "automatic"] {
      let button = app.buttons["hover-\(look)"].firstMatch
      guard button.exists else { say("hover \(look) missing"); continue }
      button.hover()
      hold("hover-\(look)", seconds: 3) { sleep(6) }
      let seen = app.staticTexts["hovered"]
      say("hover \(look) noticed=\(seen.exists ? seen.label : "nothing")")
      save("xcui-hover-\(look)")
    }
  }
}
