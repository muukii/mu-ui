import SwiftUI

/// The system's own buttons, by the names of this system's four kinds:
///
///     Button("Save", action: save).actionButton()
///     Button("Draft", action: keep).actionButton(.soft, size: .regular)
///     Button("Add", systemImage: "plus", action: add).actionButton(.floating)
///     Button("Quit", action: quit).actionButton(size: .regular, shape: .roundedRectangle)
///
/// One that stays on is the system's toggle, in its button style:
///
///     Toggle("Motion", isOn: $motion).toggleStyle(.button).buttonBorderShape(.capsule)
///
/// Nothing is drawn here. Shape, press, hover, focus and Dynamic Type are the system's, so its next look
/// arrives by itself. What is set is the tint, and a label that can be read on it.
/// Colour comes from `.tintColor(_:)`, set on the button or anywhere above it.
public enum ActionButtonKind: Sendable {
  /// By how much the button asks for attention. One `filled` per screen.
  case filled, soft, plain
  /// For one that lies above content: Liquid Glass from iOS 26.
  case floating
}

/// A button that is told what it means:
///
///     ActionButton("Save", action: save)
///     ActionButton("Cancel", .cancel, in: .box, action: close)
///
/// It is the system's button with the properties of `actionButton(_:size:shape:)`.
public struct ActionButton: View {
  private let title: LocalizedStringKey
  private let meaning: ActionMeaning
  private let place: ControlPlace
  private let action: () -> Void

  public init(
    _ title: LocalizedStringKey, _ meaning: ActionMeaning = .primary, in place: ControlPlace = .page,
    action: @escaping () -> Void
  ) {
    self.title = title
    self.meaning = meaning
    self.place = place
    self.action = action
  }

  public var body: some View {
    let button = Button(title, role: meaning.role, action: action)
      .actionButton(place == .over ? .floating : meaning.kind, size: place.size, shape: place.shape)
    switch meaning {
    case .confirm: button.keyboardShortcut(.defaultAction)
    case .cancel: button.keyboardShortcut(.cancelAction)
    default: button
    }
  }
}

extension View {
  /// The look alone, for a button with a meaning of its own.
  /// `shape` is the system's own type: `.capsule`, `.roundedRectangle` with the corner the system gives
  /// it at that size, or `.circle` for an icon alone, together with `.labelStyle(.iconOnly)`.
  public func actionButton(
    _ kind: ActionButtonKind = .filled, size: ControlSize = .large, shape: ButtonBorderShape = .capsule
  ) -> some View {
    modifier(ActionButtonLook(kind: kind))
      .buttonBorderShape(shape)
      .controlSize(size)
  }
}

private struct ActionButtonLook: ViewModifier {
  let kind: ActionButtonKind
  @Environment(\.self) private var environment

  func body(content: Content) -> some View {
    let tint = DS.Tint(environment)

    switch kind {
    case .filled:
      // The system writes white on every tint. On a pale one black is seen better.
      if environment.isEnabled {
        content.buttonStyle(.borderedProminent).foregroundStyle(tint.on)
      } else {
        content.buttonStyle(.borderedProminent)
      }
    case .soft:
      content.buttonStyle(.bordered).tint(tint.ink)
    case .plain:
      content.buttonStyle(.borderless).tint(tint.ink)
    case .floating:
      // A deep shade of the tint, so that white reads on it whatever the tint is.
      if #available(iOS 26, macOS 26, *) {
        content.buttonStyle(.glassProminent).tint(tint.float)
      } else {
        content.buttonStyle(.borderedProminent).tint(tint.float)
      }
    }
  }
}

#Preview {
  VStack(spacing: DS.Space.s12) {
    Button("Save") {}.actionButton()
    Button("Draft") {}.actionButton(.soft)
    Button("Close") {}.actionButton(.plain)
    Button("Add", systemImage: "plus") {}.actionButton(.floating, size: .regular)
    Button("Quit") {}.actionButton(size: .regular, shape: .roundedRectangle)
    Button("Disabled") {}.actionButton().disabled(true)
  }
  .padding(60)
  .tintColor(.blue)
}
