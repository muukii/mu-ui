import SwiftUI
import Testing

@testable import MuUI

/// One tint on the page, and the six colours the page works out from it.
struct PageValue: Sendable {
  let tint: UInt32
  let dark: Bool
  let more: Bool
  let expected: [UInt32]
}

/// On the main actor, one after the other: AppKit works out the colours that follow light and dark.
@MainActor
struct TintTests {
  @Test("The package works out the same colours as the page", arguments: pageValues)
  func matchesPage(_ page: PageValue) {
    var environment = EnvironmentValues()
    environment.colorScheme = page.dark ? .dark : .light
    let color = Color(hex: page.tint)
    let tint = DS.Tint(
      color,
      resolved: color.resolve(in: environment),
      ground: DS.Colors.ground.resolve(in: environment),
      dark: page.dark,
      more: page.more
    )

    for (made, expected) in zip([tint.on, tint.fill, tint.ink, tint.float, tint.rim, tint.edge], page.expected) {
      let made = made.resolve(in: environment)
      let wanted = Color(hex: expected).resolve(in: environment)
      // The page rounds to whole steps of 255, so the two may lie half a step apart, and a little for the sums.
      #expect(abs(encoded(made.linearRed) - encoded(wanted.linearRed)) < 0.75 / 255)
      #expect(abs(encoded(made.linearGreen) - encoded(wanted.linearGreen)) < 0.75 / 255)
      #expect(abs(encoded(made.linearBlue) - encoded(wanted.linearBlue)) < 0.75 / 255)
    }
  }

  @Test("The tint set on a view decides the text on it")
  func followsEnvironment() {
    var environment = EnvironmentValues()
    environment.tintColor = Color(hex: 0x1C3F7C)
    #expect(DS.Tint(environment).on == .white)
    environment.tintColor = Color(hex: 0xF2E6A0)
    #expect(DS.Tint(environment).on == .black)
  }

  private func encoded(_ value: Float) -> Double {
    let value = Double(value)
    return value <= 0.0031308 ? value * 12.92 : 1.055 * pow(value, 1 / 2.4) - 0.055
  }
}
