import MuUI
import SwiftUI

struct SegmentsExample: View {
  @State private var period = "Week"
  @State private var showsYear = false

  var body: some View {
    let periods = showsYear ? ["Day", "Week", "Month", "Year"] : ["Day", "Week", "Month"]
    Example(item: .segments, state: "period = \(period.debugDescription)", code: """
    Picker("Period", selection: $period) {
      ForEach(\(periods), id: \\.self) {
        Text($0)
      }
    }
    .segments()
    """) {
      Picker("Period", selection: $period) {
        ForEach(periods, id: \.self) { Text($0) }
      }
      .segments()
    } controls: {
      Toggle("Include year", isOn: $showsYear)
        .onChange(of: showsYear) { _, included in
          if !included && period == "Year" { period = "Month" }
        }
    }
  }
}

struct FiltersExample: View {
  @State private var selection = "Actions"
  @State private var counts = true

  private var code: String {
    let lines = CatalogGroup.filters.map { _, title, count in
      let number = counts ? ", count: \(count)" : ""
      return "  .init(\"\(title)\", value: \"\(title)\"\(number)),"
    }
    return """
    FilterChips([
    \(lines.joined(separator: "\n"))
    ], selection: $filter)
    """
  }

  var body: some View {
    Example(item: .filters, state: "filter = \(selection.debugDescription)", code: code) {
      FilterChips(CatalogGroup.filters.map {
        .init(LocalizedStringKey($0.title), value: $0.title, count: counts ? $0.count : nil)
      }, selection: $selection)
      .centredWhenItFits()
    } controls: {
      Toggle("Show counts", isOn: $counts)
    }
  }
}

struct ColoursExample: View {
  @State private var colour = Color.blue
  @State private var custom = true
  @Environment(\.self) private var environment

  private let paints: [(String, Color)] = [
    ("Blue", .blue), ("Green", .green), ("Orange", .orange), ("White", .white),
  ]

  private var selected: String? {
    paints.first { $0.1 == colour }?.0
  }

  private var code: String {
    let lines = paints.map { name, _ in
      let value = name.lowercased()
      return "  .init(\"\(name)\", value: .\(value), paint: .\(value)),"
    }
    return """
    ColorCapsules("Colour", selection: $colour, choices: [
    \(lines.joined(separator: "\n"))
    ]\(custom ? ", custom: $colour" : ""))
    """
  }

  var body: some View {
    let start = selected.map { "Color.\($0.lowercased())" } ?? colour.expression(in: environment)
    Example(item: .colours, state: "colour = \(start)", code: code) {
      VStack(spacing: DS.Space.s12) {
        Text(selected ?? colour.hex(in: environment))
          .font(DS.Fonts.strong)
          .accessibilityHidden(true)
        ColorCapsules("Colour", selection: $colour, choices: paints.map {
          .init(LocalizedStringKey($0.0), value: $0.1, paint: $0.1)
        }, custom: custom ? $colour : nil)
        .centredWhenItFits()
      }
    } controls: {
      Toggle("Allow custom colours", isOn: $custom)
        .onChange(of: custom) { _, allowed in
          if !allowed && selected == nil { colour = .blue }
        }
    }
  }
}

extension Color {
  func expression(in environment: EnvironmentValues) -> String {
    let rgb = resolve(in: environment)
    return String(format: """
    Color(
      red: %.4f,
      green: %.4f,
      blue: %.4f
    )
    """, rgb.red, rgb.green, rgb.blue)
  }
}

private extension View {
  @ViewBuilder func centredWhenItFits() -> some View {
    if #available(iOS 18, *) {
      defaultScrollAnchor(.center, for: .alignment)
    } else {
      self
    }
  }
}
