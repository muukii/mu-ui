import SwiftUI

// Made from the page MuDesignSystem (tokens.js). Do not edit here: change the value on the page.

/// The design system's values.
public enum DS {
  public enum Colors {
    /// Where tintColor starts. Change it for part of an app, or all of it, with `.tintColor(_:)`.
    public static let tintColor = Color(light: 0x141413, dark: 0xF2F2F0)
    public static let ground = Color(light: 0xF4F4F3, dark: 0x111110)
    public static let surface = Color(light: 0xFFFFFF, dark: 0x232322)
    public static let fill = Color(light: 0xE8E8E6, dark: 0x30302E)
    public static let lift = Color(light: 0xFFFFFF, dark: 0x474744)
    public static let line = Color(light: 0xE0E0DD, dark: 0x353533, moreLight: 0x767673, moreDark: 0x9A9A96)
    public static let ink = Color(light: 0x141413, dark: 0xF2F2F0)
    public static let soft = Color(light: 0x666663, dark: 0xA3A39F, moreLight: 0x3F3F3C, moreDark: 0xD2D2CE)
    public static let recede = Color(light: 0x868682, dark: 0x7C7C78, moreLight: 0x666663, moreDark: 0xA3A39F)
    public static let onFloat = Color(light: 0xFFFFFF, dark: 0xFFFFFF)
  }

  /// The system's own text styles in this system's weights, so every size follows Dynamic Type.
  public enum Fonts {
    public static let display = Font.system(.largeTitle, weight: .bold)
    public static let title = Font.system(.title, weight: .bold)
    public static let heading = Font.system(.title2, weight: .semibold)
    public static let strong = Font.system(.headline, weight: .semibold)
    public static let body = Font.system(.body, weight: .regular)
    public static let small = Font.system(.subheadline, weight: .regular)
    public static let control = Font.system(.subheadline, weight: .medium)
    public static let label = Font.system(.footnote, weight: .medium)
  }

  public enum Space {
    public static let s4: CGFloat = 4
    public static let s8: CGFloat = 8
    public static let s12: CGFloat = 12
    public static let s16: CGFloat = 16
    public static let s24: CGFloat = 24
    public static let s32: CGFloat = 32
    public static let s48: CGFloat = 48
    public static let s64: CGFloat = 64
  }

  /// Use with `.rect(cornerRadius:style: .continuous)`; for a capsule, `Capsule(style: .continuous)`.
  public enum Corner {
    public static let mark: CGFloat = 4
    public static let small: CGFloat = 8
    public static let medium: CGFloat = 14
    public static let card: CGFloat = 22
    /// The corner of a shape `gap` points inside another's corner: both turn around one centre.
    /// From iOS 26, `.containerShape(_:)` on the outer view and `ConcentricRectangle` inside do this.
    public static func concentric(in outer: CGFloat, gap: CGFloat, least: CGFloat = mark) -> CGFloat {
      max(outer - gap, least)
    }
  }

  /// The columns a page stands on: four fields, each divided further when there is more room.
  /// `ColumnGrid` uses them. Larger text leads to the step below, as a smaller window does.
  public enum Grid: Int, CaseIterable, Sendable {
    case single, compact, medium, expanded

    /// The room it begins at, margins included, at the normal text size.
    public var from: CGFloat {
      switch self {
      case .single: 0
      case .compact: 288
      case .medium: 600
      case .expanded: 840
      }
    }
    public var columns: Int {
      switch self {
      case .single: 1
      case .compact: 4
      case .medium: 8
      case .expanded: 12
      }
    }
    /// Where the system gives no margin of its own.
    public var margin: CGFloat {
      switch self {
      case .single: 16
      case .compact: 16
      case .medium: 24
      case .expanded: 32
      }
    }
    /// Between two columns.
    public var gutter: CGFloat {
      switch self {
      case .single: 8
      case .compact: 8
      case .medium: 12
      case .expanded: 16
      }
    }

    /// From one row of things to the next.
    public static let between: CGFloat = 32

    /// The step for this much room between the margins. `scale` is the reader's text size, 1 when it is normal.
    public static func fitting(_ width: CGFloat, scale: CGFloat = 1) -> Grid {
      allCases.last { width + 2 * $0.margin >= $0.from * scale } ?? .single
    }
  }

  /// At the normal text size. A view multiplies them by its own
  /// `@ScaledMetric(relativeTo: .subheadline) private var scale: CGFloat = 1`, so that they grow with its text.
  public enum Height {
    public static let compact: CGFloat = 28
    public static let regular: CGFloat = 36
    public static let large: CGFloat = 44
  }

  public enum Motion {
    public static let open = Animation.interpolatingSpring(duration: 0.28, bounce: 0.16, initialVelocity: 21)
    public static let close = Animation.interpolatingSpring(duration: 0.36, bounce: 0.08, initialVelocity: 9)
    public static let press = Animation.interpolatingSpring(duration: 0.2, bounce: 0, initialVelocity: 0)
    public static let openDelay = Duration.milliseconds(250)
    public static let touchLinger = Duration.milliseconds(1200)
  }
}

extension EnvironmentValues {
  @Entry public var tintColor: Color = DS.Colors.tintColor
}

extension View {
  /// Recolours everything emphasised inside: this system's components, and the system's own controls.
  /// SwiftUI has no way to read `.tint` back, and the text on a tint depends on it, so set it here.
  public func tintColor(_ color: Color) -> some View {
    environment(\.tintColor, color).tint(color)
  }
}

extension DS {
  /// The colours worked out from the tint, so that any tint stays readable.
  /// In a view: `@Environment(\.self) private var environment`, then `DS.Tint(environment)`.
  public struct Tint: Sendable {
    /// The tint as it was picked, text on it, a quiet face, and text in the tint.
    public let color, on, fill, ink: Color
    /// What lies above content: its face, the light on its edge, and the line around it.
    public let float, rim, edge: Color

    public init(_ environment: EnvironmentValues) {
      self.init(
        environment.tintColor,
        resolved: environment.tintColor.resolve(in: environment),
        ground: DS.Colors.ground.resolve(in: environment),
        dark: environment.colorScheme == .dark,
        more: environment.colorSchemeContrast == .increased
      )
    }

    init(_ color: Color, resolved: Color.Resolved, ground: Color.Resolved, dark: Bool, more: Bool) {
      let tint = Lab(resolved), ground = Lab(ground)
      let chroma = hypot(tint.a, tint.b)
      // Darkened yellow looks olive, so yellows turn towards orange on the way down.
      let angle = atan2(tint.b, tint.a) * 180 / .pi
      let hue = angle < 0 ? angle + 360 : angle
      // In steps with a type each: as one sum it takes some compilers too long.
      let yellow: Double = max(0, 1 - abs(hue - 100) / 25)
      let turned: Double = (hue - 22 * yellow) * Double.pi / 180
      /// A deep shade: from a grey, for a tint without colour, to a full one.
      func floating(from grey: Double, to full: Double) -> Color {
        let lightness = grey + min(chroma / 0.12, 1) * (full - grey)
        let kept = chroma * min(1, lightness / max(tint.l, 0.01))
        return Lab(l: lightness, a: kept * cos(turned), b: kept * sin(turned)).color
      }
      self.color = color
      // White as long as it is seen better than black. With Increase Contrast on, whichever has the higher ratio.
      on = tint.luminance < (more ? 0.179 : 0.36) ? .white : .black
      let share = dark ? 0.2 : 0.12
      fill = Lab(
        l: ground.l + (tint.l - ground.l) * share,
        a: ground.a + (tint.a - ground.a) * share,
        b: ground.b + (tint.b - ground.b) * share
      ).color
      ink = Lab(l: dark ? max(tint.l, more ? 0.92 : 0.8) : min(tint.l, more ? 0.38 : 0.46), a: tint.a, b: tint.b).color
      float = floating(from: dark ? 0.359 : 0.226, to: 0.545)
      rim = floating(from: dark ? 0.467 : 0.336, to: 0.605)
      edge = floating(from: dark ? 0.195 : 0.154, to: 0.4)
    }
  }

  /// Oklab, for the sums above.
  private struct Lab {
    var l, a, b: Double

    init(l: Double, a: Double, b: Double) {
      (self.l, self.a, self.b) = (l, a, b)
    }

    init(_ color: Color.Resolved) {
      let (red, green, blue) = (Double(color.linearRed), Double(color.linearGreen), Double(color.linearBlue))
      let x = cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue)
      let y = cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue)
      let z = cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue)
      l = 0.2104542553 * x + 0.7936177850 * y - 0.0040720468 * z
      a = 1.9779984951 * x - 2.4285922050 * y + 0.4505937099 * z
      b = 0.0259040371 * x + 0.7827717662 * y - 0.8086757660 * z
    }

    private var linear: (red: Double, green: Double, blue: Double) {
      let x = pow(l + 0.3963377774 * a + 0.2158037573 * b, 3)
      let y = pow(l - 0.1055613458 * a - 0.0638541728 * b, 3)
      let z = pow(l - 0.0894841775 * a - 1.2914855480 * b, 3)
      return (
        4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
        -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
        -0.0041960863 * x - 0.7034186147 * y + 1.7076147010 * z
      )
    }

    var luminance: Double {
      0.2126 * linear.red + 0.7152 * linear.green + 0.0722 * linear.blue
    }

    var color: Color {
      let (red, green, blue) = linear
      return Color(.sRGBLinear, red: min(max(red, 0), 1), green: min(max(green, 0), 1), blue: min(max(blue, 0), 1))
    }
  }
}

extension View {
  /// An outline for a quiet face, only while Increase Contrast is on.
  public func contrastOutline(_ isOn: Bool = true) -> some View { modifier(ContrastOutline(isOn: isOn)) }
}

private struct ContrastOutline: ViewModifier {
  let isOn: Bool
  @Environment(\.colorSchemeContrast) private var contrast

  func body(content: Content) -> some View {
    content.overlay {
      if isOn, contrast == .increased { Capsule(style: .continuous).strokeBorder(DS.Colors.line) }
    }
  }
}

extension Color {
  /// Follows light and dark, and Increase Contrast where there is a stronger pair.
  init(light: UInt32, dark: UInt32, moreLight: UInt32? = nil, moreDark: UInt32? = nil) {
    @Sendable func pick(isDark: Bool, isRaised: Bool) -> Color {
      Color(hex: isDark ? (isRaised ? moreDark ?? dark : dark) : (isRaised ? moreLight ?? light : light))
    }
    #if canImport(UIKit)
    self.init(uiColor: UIColor {
      UIColor(pick(isDark: $0.userInterfaceStyle == .dark, isRaised: $0.accessibilityContrast == .high))
    })
    #else
    self.init(nsColor: NSColor(name: nil) {
      let match = $0.bestMatch(from: [.aqua, .darkAqua, .accessibilityHighContrastAqua, .accessibilityHighContrastDarkAqua])
      return NSColor(pick(
        isDark: match == .darkAqua || match == .accessibilityHighContrastDarkAqua,
        isRaised: match == .accessibilityHighContrastAqua || match == .accessibilityHighContrastDarkAqua
      ))
    })
    #endif
  }

  init(hex: UInt32) {
    self.init(
      red: Double(hex >> 16 & 0xFF) / 255,
      green: Double(hex >> 8 & 0xFF) / 255,
      blue: Double(hex & 0xFF) / 255
    )
  }
}
