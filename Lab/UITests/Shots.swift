import XCTest

/// Pictures go to /tmp/shots on the Mac: in the simulator a test can write to its disk.
@MainActor
final class Shots: XCTestCase {
  private var family: String { UIDevice.current.userInterfaceIdiom == .pad ? "ipad" : "iphone" }

  override func setUp() async throws { continueAfterFailure = true }

  private func open(_ page: String, tint: String = "start", mode: String) -> XCUIApplication {
    ask("appearance-\(mode == "dark" ? "dark" : "light")")
    let app = XCUIApplication()
    app.launchArguments = ["-page", page, "-tint", tint]
    if mode == "large" { app.launchArguments += ["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityL"] }
    app.launch()
    sleep(2)
    return app
  }

  /// Leaves a note for the script outside and waits until it has done it.
  private func ask(_ note: String) {
    let path = "/tmp/shots/\(note)"
    XCTAssertNoThrow(try "".write(toFile: path, atomically: true, encoding: .utf8))
    for _ in 0..<60 where FileManager.default.fileExists(atPath: path) { usleep(250_000) }
    XCTAssertFalse(FileManager.default.fileExists(atPath: path), "nobody took the note \(note)")
  }

  private func save(_ name: String) {
    sleep(1)
    let shot = XCUIScreen.main.screenshot()
    XCTAssertNoThrow(try shot.pngRepresentation.write(to: URL(fileURLWithPath: "/tmp/shots/\(family)-\(name).png")))
  }

  func test1Chips() {
    for tint in ["blue", "yellow"] {
      for mode in ["light", "dark"] {
        _ = open("choices", tint: tint, mode: mode)
        save("choices-\(tint)-\(mode)")
      }
    }
  }

  /// The script outside waits for the note and takes the picture while the finger is down.
  func test2Reveal() throws {
    for mode in ["light", "dark"] {
      let app = open("reveal", mode: mode)
      save("reveal-closed-\(mode)")
      try "".write(toFile: "/tmp/shots/pressing-\(mode)", atomically: true, encoding: .utf8)
      app.buttons["Scroll to tab"].firstMatch.press(forDuration: 9)
    }
  }

  func test3Dialog() {
    let all = [("dialog", "start", "light"), ("dialog", "blue", "light"), ("dialog", "yellow", "light")]
      + ["start", "blue", "yellow"].flatMap { tint in ["light", "dark"].map { ("dialog-free", tint, $0) } }
      + [("dialog-free", "start", "large"), ("dialog-window", "yellow", "light"), ("dialog-window", "start", "light"), ("dialog-window", "start", "dark")]
    for (page, tint, mode) in all {
      let app = open(page, tint: tint, mode: mode)
      app.buttons["Ask"].firstMatch.tap()
      XCTAssert(app.alerts.firstMatch.waitForExistence(timeout: 5))
      save("\(page)-\(tint)-\(mode)")
    }
  }

  func test4Screens() {
    if UIDevice.current.userInterfaceIdiom == .pad { XCUIDevice.shared.orientation = .landscapeLeft }
    for mode in ["light", "dark", "large"] {
      for page in ["search", "tabs", "table", "sidebar"] {
        let app = open(page, mode: mode)
        // On iPhone the chosen place is on top. The list is one step back.
        if page == "sidebar", UIDevice.current.userInterfaceIdiom == .phone {
          let back = app.navigationBars.buttons.firstMatch
          if back.waitForExistence(timeout: 3) { back.tap(); sleep(1) }
        }
        save("\(page)-\(mode)")
      }
    }
  }
}
