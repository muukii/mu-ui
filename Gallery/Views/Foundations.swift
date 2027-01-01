import MuUI
import SwiftUI

struct Foundations: View {
  @State var section: FoundationSection = .colour
  @State private var sample = ""
  @State private var forward = false
  @Environment(GalleryAppearance.self) private var appearance
  @Environment(\.self) private var environment

  var body: some View {
    List {
      Picker("Foundation", selection: $section) {
        ForEach(FoundationSection.allCases, id: \.self) { Text($0.rawValue) }
      }
      .segments()
      .labelsHidden()
      .listRowBackground(Color.clear)
      .listRowInsets(EdgeInsets())

      switch section {
      case .colour: colours
      case .roles: roles
      case .type: typography
      case .sizes: sizes
      case .motion: motion
      }
    }
    .scrollContentBackground(.hidden)
    .background(DS.Meaning.background)
    .navigationTitle("Foundations")
    .toolbar { AppearanceButton() }
  }

  @ViewBuilder private var colours: some View {
    @Bindable var appearance = appearance
    let tint = DS.Tint(environment)
    Section {
      TintPicker(selection: $appearance.tint)
    }
    Section("From the tint") {
      swatch("color", tint.color, use: "Emphasis")
      swatch("on", tint.on, use: "Text on the tint")
      swatch("fill", tint.fill, use: "Quiet fill")
      swatch("ink", tint.ink, use: "Tinted text")
      swatch("float", tint.float, use: "Floating control")
      swatch("rim", tint.rim, use: "Inner highlight")
      swatch("edge", tint.edge, use: "Outer line")
    }
    Section("Neutrals") {
      swatch("ground", DS.Colors.ground, base: "DS.Colors")
      swatch("surface", DS.Colors.surface, base: "DS.Colors")
      swatch("fill", DS.Colors.fill, base: "DS.Colors")
      swatch("lift", DS.Colors.lift, base: "DS.Colors")
      swatch("line", DS.Colors.line, base: "DS.Colors")
      swatch("ink", DS.Colors.ink, base: "DS.Colors")
      swatch("soft", DS.Colors.soft, base: "DS.Colors")
      swatch("recede", DS.Colors.recede, base: "DS.Colors")
      swatch("onFloat", DS.Colors.onFloat, base: "DS.Colors")
    }
    CodeBlock("Reading the tint", code: """
    @Environment(\\.self) private var environment

    var body: some View {
      let tint = DS.Tint(environment)
      Text("MuUI").foregroundStyle(tint.ink)
    }
    """)
    .listRowBackground(Color.clear)
    .listRowInsets(EdgeInsets())
  }

  @ViewBuilder private var roles: some View {
    Section("DS.Meaning · Text") {
      role("text", DS.Meaning.text, "Words and icons")
      role("textSecondary", DS.Meaning.textSecondary, "Hints and labels")
      role("textReceding", DS.Meaning.textReceding, "Large text beside a highlight")
      role("onOver", DS.Meaning.onOver, "On floating controls")
    }
    Section("Surfaces") {
      role("background", DS.Meaning.background, "Screen")
      role("container", DS.Meaning.container, "Group of items")
      role("containerInner", DS.Meaning.containerInner, "Nested group")
      role("separator", DS.Meaning.separator, "Between items")
      role("comparison", DS.Meaning.comparison, "Reference line")
    }
    Section("Controls") {
      role("control", DS.Meaning.control, "Input")
      role("selection", DS.Meaning.selection, "Selected option")
      role("focus", DS.Meaning.focus, "Keyboard focus")
      role("disabled", DS.Meaning.disabled, "Unavailable action")
      role("onDisabled", DS.Meaning.onDisabled, "On disabled controls")
    }
  }

  private func role(_ name: String, _ color: Color, _ use: String) -> some View {
    swatch(name, color, base: "DS.Meaning", use: use)
  }

  private func swatch(_ name: String, _ color: Color, base: String = "tint", use: String? = nil) -> some View {
    let hex = color.hex(in: environment)
    return Menu {
      Button("Copy \(hex)", systemImage: "doc.on.doc") { UIPasteboard.general.string = hex }
      let token = "\(base).\(name)"
      Button("Copy \(token)", systemImage: "chevron.left.forwardslash.chevron.right") {
        UIPasteboard.general.string = token
      }
    } label: {
      let stacked = environment.dynamicTypeSize >= .xxLarge
      let layout = stacked
        ? AnyLayout(VStackLayout(alignment: .leading, spacing: DS.Space.s4))
        : AnyLayout(HStackLayout(spacing: DS.Space.s12))
      layout {
        RoundedRectangle(cornerRadius: DS.Corner.small, style: .continuous)
          .fill(color)
          .strokeBorder(DS.Meaning.separator)
          .frame(width: DS.Space.s48, height: DS.Space.s32)
        VStack(alignment: .leading, spacing: DS.Space.s4) {
          Text(name)
          if let use {
            Text(use)
              .font(DS.Fonts.small)
              .foregroundStyle(DS.Meaning.textSecondary)
          }
        }
        if !stacked { Spacer(minLength: 0) }
        Text(hex)
          .monospaced()
          .font(DS.Fonts.small)
          .fixedSize(horizontal: true, vertical: false)
          .foregroundStyle(DS.Meaning.textSecondary)
      }
      .frame(maxWidth: .infinity, minHeight: DS.Height.large, alignment: .leading)
      .multilineTextAlignment(.leading)
      .contentShape(.rect)
    }
    .tint(DS.Meaning.text)
    .accessibilityHint("Copy the hex value or the Swift name.")
  }

  @ViewBuilder private var typography: some View {
    Section {
      TextField("Try your own text", text: $sample, axis: .vertical)
    }
    Section("DS.Fonts") {
      type("display", DS.Fonts.display)
      type("title", DS.Fonts.title)
      type("heading", DS.Fonts.heading)
      type("strong", DS.Fonts.strong)
      type("body", DS.Fonts.body)
      type("small", DS.Fonts.small)
      type("control", DS.Fonts.control)
      type("label", DS.Fonts.label)
    }
  }

  private func type(_ name: String, _ font: Font) -> some View {
    VStack(alignment: .leading, spacing: DS.Space.s4) {
      Text(sample.isEmpty ? "Mu Design System" : sample)
        .font(font)
      Text("DS.Fonts.\(name)")
        .font(DS.Fonts.small)
        .foregroundStyle(DS.Meaning.textSecondary)
        .textSelection(.enabled)
    }
    .padding(.vertical, DS.Space.s4)
  }

  @ViewBuilder private var sizes: some View {
    Section("DS.Space") {
      ForEach([DS.Space.s4, DS.Space.s8, DS.Space.s12, DS.Space.s16, DS.Space.s24, DS.Space.s32, DS.Space.s48, DS.Space.s64], id: \.self) { size in
        LabeledContent("s\(Int(size))") {
          Rectangle()
            .fill(DS.Tint(environment).ink)
            .frame(width: size, height: DS.Space.s12)
        }
      }
    }
    Section("DS.Grid") {
      ForEach(DS.Grid.allCases, id: \.self) { step in
        LabeledContent {
          Text("\(step.columns)")
        } label: {
          Text("\(step)")
          Text("From \(Int(step.from)) pt, gutter \(Int(step.gutter)) pt")
        }
      }
    }
    Section("DS.Corner") {
      corner("mark", DS.Corner.mark)
      corner("small", DS.Corner.small)
      corner("medium", DS.Corner.medium)
      corner("card", DS.Corner.card)
    }
    Section("DS.Height") {
      height("compact", DS.Height.compact)
      height("regular", DS.Height.regular)
      height("large", DS.Height.large)
    }
  }

  private func corner(_ name: String, _ radius: CGFloat) -> some View {
    LabeledContent {
      RoundedRectangle(cornerRadius: radius, style: .continuous)
        .fill(DS.Tint(environment).ink)
        .frame(width: DS.Space.s64, height: DS.Space.s48)
    } label: {
      Text(name)
      Text("\(Int(radius)) pt")
    }
  }

  private func height(_ name: String, _ value: CGFloat) -> some View {
    LabeledContent {
      Capsule(style: .continuous)
        .fill(DS.Tint(environment).ink)
        .frame(width: DS.Space.s64, height: value)
    } label: {
      Text(name)
      Text("\(Int(value)) pt")
    }
  }

  @ViewBuilder private var motion: some View {
    Section("DS.Motion") {
      track("open", DS.Motion.open)
      track("close", DS.Motion.close)
      track("press", DS.Motion.press)
    }
    Section {
      ActionButton("Play springs") { forward.toggle() }
        .tintColor(environment.tintColor)
        .frame(maxWidth: .infinity)
    } footer: {
      if environment.accessibilityReduceMotion {
        Text("Reduce Motion is on. The markers move without animation.")
      }
    }
    .listRowBackground(Color.clear)
    CodeBlock("SwiftUI", code: """
    @Environment(\\.accessibilityReduceMotion)
    private var reduceMotion

    @State private var forward = false

    var body: some View {
      VStack {
        Circle()
          .frame(width: DS.Space.s24)
          .frame(maxWidth: .infinity,
                 alignment: forward ? .trailing : .leading)
          .animation(reduceMotion ? nil : DS.Motion.open,
                     value: forward)
        ActionButton("Play") { forward.toggle() }
      }
    }
    """)
    .listRowBackground(Color.clear)
    .listRowInsets(EdgeInsets())
  }

  private func track(_ name: String, _ spring: Animation) -> some View {
    VStack(alignment: .leading, spacing: DS.Space.s8) {
      Text(name)
      Circle()
        .fill(DS.Tint(environment).ink)
        .frame(width: DS.Space.s24, height: DS.Space.s24)
        .frame(maxWidth: .infinity, alignment: forward ? .trailing : .leading)
        .background(DS.Meaning.containerInner, in: Capsule(style: .continuous))
        .animation(environment.accessibilityReduceMotion ? nil : spring, value: forward)
        .accessibilityHidden(true)
    }
    .padding(.vertical, DS.Space.s8)
  }
}

#Preview {
  NavigationStack { Foundations() }
    .environment(GalleryAppearance())
}
