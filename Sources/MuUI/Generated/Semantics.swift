import SwiftUI

// Made from the page MuDesignSystem (semantics.js). Do not edit here: change the meaning on the page.

/// What an action does for the person. How that looks is decided here and nowhere else.
public enum ActionMeaning: Sendable {
  /// What this screen is for. At most one on a screen.
  case primary
  /// Another way on, next to it or on its own.
  case secondary
  /// There when it is looked for, silent otherwise.
  case quiet
  /// Says yes to a question. Return does it too.
  case confirm
  /// Leaves everything as it was. Escape does it too.
  case cancel
  /// Removes something that does not come back. The label says what. In a dialog Return does not press it.
  case destructive

  public var kind: ActionButtonKind {
    switch self {
    case .primary, .confirm, .destructive: .filled
    case .secondary, .cancel: .soft
    case .quiet: .plain
    }
  }

  /// VoiceOver, menus and alerts use the role too.
  public var role: ButtonRole? {
    switch self {
    case .cancel: .cancel
    case .destructive: .destructive
    default: nil
    }
  }
}

/// Where a control stands: its size and its shape.
public enum ControlPlace: Sendable {
  /// On its own, with room around it.
  case page
  /// In a row with other things: a bar, a list of settings.
  case row
  /// Among other things in a box with corners of its own: a dialog, a form.
  case box
  /// Above content that moves under it.
  case over

  public var size: ControlSize {
    switch self {
    case .page: .large
    case .row: .regular
    case .box: .regular
    case .over: .small
    }
  }

  public var shape: ButtonBorderShape {
    switch self {
    case .page: .capsule
    case .row: .capsule
    case .box: .roundedRectangle
    case .over: .capsule
    }
  }
}

/// What something is on a `ColumnGrid`. That decides how many columns it takes.
public enum GridCell: Sendable {
  /// The one large thing. What it leaves free stays free.
  case title
  /// Text that is read from start to end, 45 to 80 letters to a line.
  case reading
  /// Something to look at.
  case picture
  /// A few lines of small text.
  case note
  /// A name, a date, a figure: a line or two.
  case label

  public var span: GridColumns {
    switch self {
    case .title: GridColumns(4, 8, 12)
    case .reading: GridColumns(4, 6, 6)
    case .picture: GridColumns(4, 4, 6)
    case .note: GridColumns(4, 4, 3)
    case .label: GridColumns(2, 2, 3)
    }
  }
}

extension DS {
  /// Colours by what they say. The ones that follow the tint are in `DS.Tint`, by the same meanings:
  /// emphasis is `\.tintColor`.
  /// onEmphasis is `on`.
  /// emphasisSoft is `fill`.
  /// emphasisText is `ink`.
  /// over is `float`.
  /// overRim is `rim`.
  /// overLine is `edge`.
  public enum Meaning {
    /// Read this. Words and icons.
    public static let text = Colors.ink
    /// Explains, labels, waits to be filled in.
    public static let textSecondary = Colors.soft
    /// Stands back around a highlight, in large text only.
    public static let textReceding = Colors.recede
    /// What everything lies on.
    public static let background = Colors.ground
    /// Holds things that belong together.
    public static let container = Colors.surface
    /// A container inside a container.
    public static let containerInner = Colors.fill
    /// Can be pressed, chosen or typed in.
    public static let control = Colors.fill
    /// The one chosen among its neighbours. Quiet: words and icons on it keep their colour.
    public static let selection = Colors.lift
    /// Two things, not one.
    public static let separator = Colors.line
    /// What an emphasised figure is measured against.
    public static let comparison = Colors.line
    /// The keyboard is here.
    public static let focus = Colors.ink
    /// Not now.
    public static let disabled = Colors.fill
    /// Words and icons on what is disabled.
    public static let onDisabled = Colors.soft
    /// Words and icons on what floats.
    public static let onOver = Colors.onFloat
  }
}
