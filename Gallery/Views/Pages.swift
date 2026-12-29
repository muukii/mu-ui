import MuUI
import SwiftUI

/// One part with its name above it.
private struct Specimen<Content: View>: View {
  let name: LocalizedStringKey
  @ViewBuilder let content: Content

  init(_ name: LocalizedStringKey, @ViewBuilder content: () -> Content) {
    self.name = name
    self.content = content()
  }

  var body: some View {
    VStack(alignment: .leading, spacing: DS.Space.s8) {
      Text(name).font(DS.Fonts.label).foregroundStyle(DS.Colors.soft)
      content
    }
  }
}

struct ButtonsPage: View {
  var body: some View {
    Specimen("On a page") {
      ActionButton("Primary") {}
      ActionButton("Secondary", .secondary) {}
      ActionButton("Quiet", .quiet) {}
      ActionButton("Not now") {}.disabled(true)
    }
    Specimen("In a row") {
      ViewThatFits(in: .horizontal) {
        HStack(spacing: DS.Space.s8) { row }
        VStack(alignment: .leading, spacing: DS.Space.s8) { row }
      }
    }
    Specimen("In a box") {
      HStack(spacing: DS.Space.s8) {
        ActionButton("Cancel", .cancel, in: .box) {}
        ActionButton("Save", .confirm, in: .box) {}
      }
    }
    Specimen("Over content") {
      Button("Add", systemImage: "plus") {}.actionButton(.floating, size: .regular)
    }
    Specimen("RevealCapsule, closed") {
      RevealCapsule("Scroll to tab", action: {}) {
        Image(systemName: "globe").font(.system(size: 10)).foregroundStyle(.black)
      }
      // It keeps room for its open width, so in the middle it does not look out of line.
      .frame(maxWidth: .infinity)
    }
  }

  @ViewBuilder private var row: some View {
    ActionButton("Primary", in: .row) {}
    ActionButton("Secondary", .secondary, in: .row) {}
    ActionButton("Quiet", .quiet, in: .row) {}
  }
}

struct ChoicesPage: View {
  private enum Span: Hashable { case day, week, month }

  @State private var span = Span.week
  @State private var filter = "Motion"
  @State private var paint = Color.blue

  var body: some View {
    Specimen("Segments") {
      Picker("Span", selection: $span) {
        Text("Day").tag(Span.day)
        Text("Week").tag(Span.week)
        Text("Month").tag(Span.month)
      }
      .segments()
    }
    Specimen("FilterChips") {
      FilterChips(
        [
          .init("All", value: "All", count: 12),
          .init("Motion", value: "Motion", count: 5),
          .init("Input", value: "Input", count: 3),
        ],
        selection: $filter
      )
    }
    Specimen("ColorCapsules") {
      ColorCapsules(
        "Colour",
        selection: $paint,
        choices: [
          .init("Blue", value: .blue, paint: .blue),
          .init("Green", value: .green, paint: .green),
          .init("Orange", value: .orange, paint: .orange),
          .init("White", value: .white, paint: .white),
        ],
        custom: $paint
      )
    }
  }
}

struct ContainersPage: View {
  var body: some View {
    Specimen("Card") {
      Card("Button", detail: "Press", extent: CGSize(width: 79, height: 50)) {
        ActionButton("Save") {}
      }
    }
    Specimen("CodeBlock") {
      CodeBlock("On iOS", code: "ActionButton(\"Save\", action: save)\nActionButton(\"Cancel\", .cancel, in: .box, action: close)")
    }
  }
}
