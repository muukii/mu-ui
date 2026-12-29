import MuUI
import SwiftUI

@Observable
final class GalleryAppearance {
  var tint: Color
  var scheme: ColorScheme?
  var textSize: DynamicTypeSize?

  init(tint: Color = DS.Colors.tintColor) {
    self.tint = tint
  }
}

struct AppearanceButton: View {
  @Environment(GalleryAppearance.self) private var appearance
  @State private var showing = false

  var body: some View {
    Button("Appearance", systemImage: "paintpalette") { showing = true }
      .sheet(isPresented: $showing) {
        AppearanceSheet(appearance: appearance)
          .preferredColorScheme(appearance.scheme)
      }
  }
}

private struct AppearanceSheet: View {
  @Bindable var appearance: GalleryAppearance
  @Environment(\.dynamicTypeSize) private var textSize
  @Environment(\.dismiss) private var dismiss

  var body: some View {
    NavigationStack {
      Form {
        Section {
          TintPicker(selection: $appearance.tint)
        }
        Section {
          Picker("Appearance", selection: $appearance.scheme) {
            Text("System").tag(ColorScheme?.none)
            Text("Light").tag(ColorScheme?.some(.light))
            Text("Dark").tag(ColorScheme?.some(.dark))
          }
          .segments()
          .labelsHidden()

          if textSize.isAccessibilitySize {
            VStack(alignment: .leading, spacing: DS.Space.s4) {
              Text("Text size")
              sizePicker.labelsHidden()
            }
          } else {
            sizePicker
          }
        }
      }
      .navigationTitle("Appearance")
      .navigationBarTitleDisplayMode(.inline)
      .toolbar {
        ToolbarItem(placement: .cancellationAction) {
          Button("Reset") {
            appearance.tint = DS.Colors.tintColor
            appearance.scheme = nil
            appearance.textSize = nil
          }
        }
        ToolbarItem(placement: .confirmationAction) {
          Button("Done", systemImage: "checkmark") { dismiss() }
        }
      }
    }
    .presentationDetents(textSize.isAccessibilitySize ? [.large] : [.medium, .large])
  }

  private var sizePicker: some View {
    Picker("Text size", selection: $appearance.textSize) {
      Text("System").tag(DynamicTypeSize?.none)
      Text("Small").tag(DynamicTypeSize?.some(.small))
      Text("Extra large").tag(DynamicTypeSize?.some(.xxxLarge))
      Text("Accessibility 1").tag(DynamicTypeSize?.some(.accessibility1))
      Text("Accessibility 5").tag(DynamicTypeSize?.some(.accessibility5))
    }
    .pickerStyle(.menu)
  }
}

struct TintPicker: View {
  @Binding var selection: Color
  @Environment(\.self) private var environment

  // The catalogue's sample paints, from the same palette as the web gallery.
  static let paints: [(name: String, color: Color)] = [
    ("Ink", DS.Colors.tintColor),
    ("Blue", .blue),
    ("Petrol", Color(red: 0x20 / 255, green: 0x63 / 255, blue: 0x65 / 255)),
    ("Yellow", GalleryTint.yellow.color),
    ("Blush", Color(red: 0xcf / 255, green: 0xb5 / 255, blue: 0xa8 / 255)),
    ("Lavender", Color(red: 0xc6 / 255, green: 0xc5 / 255, blue: 0xdc / 255)),
  ]

  var body: some View {
    VStack(alignment: .leading, spacing: DS.Space.s8) {
      let name = Self.paints.first { $0.color == selection }?.name ?? selection.hex(in: environment)
      if environment.dynamicTypeSize.isAccessibilitySize {
        Text("Tint").foregroundStyle(DS.Meaning.textSecondary)
        Text(name)
      } else {
        LabeledContent("Tint", value: name)
      }
      ColorCapsules("Tint", selection: $selection, choices: Self.paints.map {
        .init(LocalizedStringKey($0.name), value: $0.color, paint: $0.color)
      }, custom: $selection)
    }
  }
}

extension Color {
  func hex(in environment: EnvironmentValues) -> String {
    let rgb = resolve(in: environment)
    let bytes = [rgb.red, rgb.green, rgb.blue].map { Int((min(1, max(0, $0)) * 255).rounded()) }
    return String(format: "#%02X%02X%02X", bytes[0], bytes[1], bytes[2])
  }
}
