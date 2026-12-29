import MuUI
import SwiftUI

struct ComponentDetail: View {
  let item: CatalogItem

  var body: some View {
    ScrollView {
      example
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(DS.Space.s16)
    }
    .background(DS.Meaning.background)
    .scrollDismissesKeyboard(.interactively)
    .navigationTitle(item.rawValue)
    .navigationBarTitleDisplayMode(.inline)
    .toolbar { AppearanceButton() }
  }

  @ViewBuilder private var example: some View {
    switch item {
    case .button: ButtonExample()
    case .style: StyleExample()
    case .reveal: RevealExample()
    case .segments: SegmentsExample()
    case .filters: FiltersExample()
    case .colours: ColoursExample()
    case .card: CardExample()
    case .code: CodeExample()
    case .search, .dialog, .table, .tabs, .sidebar: SystemExample(item: item)
    }
  }
}

/// Keep the settings with the specimen when the code moves alongside it on iPad.
struct Example<Sample: View, Controls: View>: View {
  let item: CatalogItem
  var guidance: String? = nil
  var state: String? = nil
  let code: String
  @ViewBuilder var sample: Sample
  @ViewBuilder var controls: Controls

  @Environment(\.horizontalSizeClass) private var width
  @Environment(\.self) private var environment
  @State private var comparing = false

  private var snippet: String {
    var expression = code
    let tint = environment.tintColor
    if tint == DS.Colors.tintColor {
      // Filled buttons inherit the host app's accent unless the snippet sets it.
      if item == .button || item == .style || item == .card {
        expression += "\n.tintColor(DS.Colors.tintColor)"
      }
    } else {
      let value = tint == .blue ? ".blue" : tint.expression(in: environment)
      expression += "\n.tintColor(\(value))"
    }
    guard let state else { return expression }
    let body = expression.replacingOccurrences(of: "\n", with: "\n  ")
    return """
    @State private var \(state)

    var body: some View {
      \(body)
    }
    """
  }

  @ViewBuilder private var preview: some View {
    if item == .card || item == .code {
      sample
        .padding(comparing ? DS.Space.s8 : 0)
        .background(DS.Meaning.background, in: .rect(cornerRadius: DS.Corner.card, style: .continuous))
    } else {
      sample
        .padding(DS.Space.s16)
        .frame(maxWidth: .infinity, minHeight: comparing ? 144 : 192)
        .background(DS.Meaning.container, in: .rect(cornerRadius: DS.Corner.card, style: .continuous))
    }
  }

  var body: some View {
    let sideBySide = width == .regular && !environment.dynamicTypeSize.isAccessibilitySize
    let layout = sideBySide
      ? AnyLayout(HStackLayout(alignment: .top, spacing: DS.Space.s24))
      : AnyLayout(VStackLayout(alignment: .leading, spacing: DS.Space.s24))

    layout {
      VStack(alignment: .leading, spacing: DS.Space.s16) {
        preview
          .tintColor(environment.tintColor)
        if comparing {
          preview
            .tintColor(environment.tintColor)
            .environment(\.colorScheme, environment.colorScheme == .dark ? .light : .dark)
        }

        Text(guidance ?? item.info.guidance)
          .font(DS.Fonts.small)
          .foregroundStyle(DS.Meaning.textSecondary)
          .fixedSize(horizontal: false, vertical: true)

        controls
      }
      .frame(maxWidth: .infinity, alignment: .leading)

      CodeBlock("SwiftUI", code: snippet)
        .frame(maxWidth: .infinity)
    }
    .toolbar {
      Toggle("Compare light and dark", systemImage: "circle.lefthalf.filled", isOn: $comparing)
        .toggleStyle(.button)
        .help("Compare light and dark")
    }
  }
}

struct ButtonExample: View {
  @State private var meaning = ActionMeaning.primary
  @State private var place = ControlPlace.page
  @State private var disabled = false
  @State private var title = ""
  @Environment(\.dynamicTypeSize) private var textSize

  private var suggestedTitle: String {
    switch meaning {
    case .primary: "Save"
    case .secondary: "Keep draft"
    case .quiet: "Close"
    case .cancel: "Cancel"
    case .confirm: "Confirm"
    case .destructive: "Delete"
    @unknown default: "Save"
    }
  }

  private var guidance: String {
    if place == .over {
      return "Over moving content, the button floats above it and keeps its role."
    }
    switch meaning {
    case .primary: return "Use one primary button for the main action on a screen."
    case .secondary: return "Offer another way forward without competing with the main action."
    case .quiet: return "Keep a less frequent action available without a filled background."
    case .confirm: return "Accept a choice. A hardware keyboard’s Return key also activates this button."
    case .cancel: return "Leave things as they were. Escape also activates this button."
    case .destructive: return "Name what will be removed. Keep this action separate from the default."
    @unknown default: return CatalogItem.button.info.guidance
    }
  }

  private var code: String {
    let role = meaning == .primary ? "" : ", .\(meaning)"
    let context = place == .page ? "" : ", in: .\(place)"
    return """
    ActionButton(\(label.debugDescription)\(role)\(context)) {
      // Handle the action
    }
    """ + (disabled ? "\n.disabled(true)" : "")
  }

  private var label: String {
    title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ? suggestedTitle : title
  }

  var body: some View {
    Example(item: .button, guidance: guidance, code: code) {
      let kind = place == .over ? ActionButtonKind.floating : meaning.kind
      PressCounter(hint: "\(String(describing: kind).capitalized), \(place.size)") { press in
        ActionButton(LocalizedStringKey(label), meaning, in: place, action: press)
      }
      .disabled(disabled)
    } controls: {
      let row = textSize.isAccessibilitySize
        ? AnyLayout(VStackLayout(alignment: .leading, spacing: DS.Space.s4))
        : AnyLayout(HStackLayout(spacing: DS.Space.s12))

      row {
        Text("Label")
        TextField(suggestedTitle, text: $title)
          .accessibilityLabel("Button label")
          .multilineTextAlignment(textSize.isAccessibilitySize ? .leading : .trailing)
          .frame(minHeight: DS.Height.large)
          .submitLabel(.done)
      }
      Divider()
      row {
        Text("Meaning")
        if !textSize.isAccessibilitySize { Spacer() }
        Picker("Meaning", selection: $meaning) {
          ForEach([ActionMeaning.primary, .secondary, .quiet, .confirm, .cancel, .destructive], id: \.self) {
            Text(String(describing: $0).capitalized)
          }
        }
        .labelsHidden()
      }
      Picker("Place", selection: $place) {
        Text("Page").tag(ControlPlace.page)
        Text("Row").tag(ControlPlace.row)
        Text("Box").tag(ControlPlace.box)
        Text("Over").tag(ControlPlace.over)
      }
      .segments()
      Toggle("Disabled", isOn: $disabled)
    }
  }
}

struct StyleExample: View {
  @State private var kind = ActionButtonKind.floating
  @State private var size = ControlSize.regular
  @State private var iconOnly = false

  private var code: String {
    let icon = iconOnly ? "\n.labelStyle(.iconOnly)" : ""
    let shape = iconOnly ? ", shape: .circle" : ""
    return """
    Button("Add", systemImage: "plus") {
      // Add an item
    }\(icon)
    .actionButton(.\(kind), size: .\(size)\(shape))
    """
  }

  var body: some View {
    Example(item: .style, code: code) {
      PressCounter(hint: iconOnly ? "Circle" : "Capsule") { press in
        let add = Button("Add", systemImage: "plus", action: press)
        if iconOnly {
          add.labelStyle(.iconOnly).actionButton(kind, size: size, shape: .circle)
        } else {
          add.actionButton(kind, size: size)
        }
      }
    } controls: {
      Picker("Kind", selection: $kind) {
        ForEach([ActionButtonKind.filled, .soft, .plain, .floating], id: \.self) {
          Text(String(describing: $0).capitalized)
        }
      }
      .segments()
      Picker("Size", selection: $size) {
        Text("Small").tag(ControlSize.small)
        Text("Regular").tag(ControlSize.regular)
        Text("Large").tag(ControlSize.large)
      }
      .segments()
      Toggle("Icon only", isOn: $iconOnly)
    }
  }
}

struct RevealExample: View {
  @State private var label = "Info"

  var body: some View {
    Example(item: .reveal, code: """
    RevealCapsule("\(label)", action: {
      // Show the destination
    }) {
      Image(systemName: "globe")
        .resizable()
        .scaledToFit()
        .padding(DS.Space.s4)
        .foregroundStyle(.black)
    }
    """) {
      PressCounter(hint: "Press and hold") { press in
        RevealCapsule(LocalizedStringKey(label), action: press) { RevealMark() }
      }
    } controls: {
      Picker("Label", selection: $label) {
        ForEach(["Info", "Next", "More"], id: \.self) { Text($0) }
      }
      .segments()
    }
  }
}

private struct PressCounter<Content: View>: View {
  let hint: String
  @ViewBuilder var content: (@escaping () -> Void) -> Content
  @State private var count = 0
  @Environment(\.isEnabled) private var enabled

  private var caption: String {
    if !enabled { return "Disabled" }
    if count == 0 { return hint }
    return count == 1 ? "1 tap" : "\(count) taps"
  }

  var body: some View {
    VStack(spacing: DS.Space.s12) {
      content { count += 1 }
      Text(caption)
        .font(DS.Fonts.small)
        .monospacedDigit()
        .foregroundStyle(DS.Meaning.textSecondary)
    }
    .onChange(of: hint) { count = 0 }
    .onChange(of: enabled) { count = 0 }
  }
}

#Preview("Button") {
  NavigationStack { ComponentDetail(item: .button) }
    .environment(GalleryAppearance())
}
