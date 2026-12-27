import SwiftUI

/// A row of filters, one on at a time. Each is the system's toggle in its button style:
///
///     FilterChips([.init("All", value: .all, count: 12), .init("Motion", value: .motion, count: 5)], selection: $filter)
///
/// Colour comes from `.tintColor(_:)`, set on it or anywhere above it. On a phone the row scrolls sideways.
public struct FilterChips<Value: Hashable & Sendable>: View {
  public struct Filter: Identifiable {
    let title: LocalizedStringKey
    let value: Value
    let count: Int?
    public var id: Value { value }

    public init(_ title: LocalizedStringKey, value: Value, count: Int? = nil) {
      self.title = title
      self.value = value
      self.count = count
    }
  }

  private let filters: [Filter]
  @Binding private var selection: Value
  @Environment(\.self) private var environment

  public init(_ filters: [Filter], selection: Binding<Value>) {
    self.filters = filters
    self._selection = selection
  }

  public var body: some View {
    ScrollView(.horizontal) {
      HStack(spacing: DS.Space.s4) {
        ForEach(filters) { filter in
          Toggle(isOn: $selection.is(filter.value)) {
            HStack(spacing: DS.Space.s8) {
              Text(filter.title)
              if let count = filter.count {
                Text(count, format: .number).fontWeight(.regular).monospacedDigit()
              }
            }
          }
        }
      }
      .toggleStyle(.button)
      .buttonBorderShape(.capsule)
      // The system writes the words in the tint itself, and a pale one cannot be read.
      .tint(DS.Tint(environment).ink)
    }
    .scrollIndicators(.hidden)
  }
}

extension Binding where Value: Equatable & Sendable {
  /// On while the value is `other`. Turning it off does nothing, so one is always on.
  func `is`(_ other: Value) -> Binding<Bool> {
    Binding<Bool>(get: { wrappedValue == other }, set: { if $0 { wrappedValue = other } })
  }
}

#Preview {
  @Previewable @State var filter = "All"

  FilterChips([.init("All", value: "All", count: 12), .init("Motion", value: "Motion", count: 5)], selection: $filter)
    .padding(40)
    .tintColor(.blue)
}
