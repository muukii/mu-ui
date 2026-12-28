import MuUI
import SwiftUI

/// One part at a time, started with `-part button`. The same names, words and answers as in web and android.
@main
struct PartsApp: App {
  var body: some Scene {
    WindowGroup { PartScreen(name: UserDefaults.standard.string(forKey: "part") ?? "") }
  }
}

private struct PartScreen: View {
  let name: String

  var body: some View {
    switch name {
    case "button": ButtonPart()
    case "segmented": SegmentedPart()
    case "filter-chips": FilterChipsPart()
    case "color-capsules": ColorCapsulesPart()
    case "card": CardPart()
    case "code-block": CodeBlock("On iOS", code: "let one = 1\nlet two = 2").padding(DS.Space.s16)
    case "search-field": SearchExample()
    case "dialog": DialogPart()
    case "table": FactTable(facts: [
      Fact(name: "Height", value: "44 pt", basis: "Foundations"),
      Fact(name: "Side padding", value: "24 pt", basis: "Foundations"),
      Fact(name: "Pressed", value: "97%", basis: "Chosen"),
    ])
    case "top-bar": AppTabs()
    case "side-bar": AppSidebar()
    case "reveal-capsule": RevealCapsulePart()
    default: Text(verbatim: "No part is called \"\(name)\"")
    }
  }
}

/// A part, and under it what it told the app last. The tests read it there.
private struct Stage<Content: View>: View {
  let answer: String
  @ViewBuilder let content: Content

  var body: some View {
    ScrollView {
      VStack(spacing: DS.Space.s24) {
        content
        Text(verbatim: answer).accessibilityIdentifier("answer")
      }
      .frame(maxWidth: .infinity)
      .padding(DS.Space.s16)
    }
    .background(DS.Colors.ground)
  }
}

private let start = "Nothing yet"

private struct ButtonPart: View {
  @State private var answer = start
  @State private var presses = 0

  var body: some View {
    Stage(answer: answer) {
      ActionButton("Save") { press("Save") }
      ActionButton("Draft", .secondary) { press("Draft") }
      ActionButton("Close", .quiet) { press("Close") }
      Button("Add", systemImage: "plus") { press("Add") }.actionButton(.floating)
      ActionButton("Not now") { press("Not now") }.disabled(true)
    }
  }

  private func press(_ label: String) {
    presses += 1
    answer = "\(label) \(presses)"
  }
}

private struct SegmentedPart: View {
  @State private var span = "Week"
  @State private var answer = start

  var body: some View {
    Stage(answer: answer) {
      Picker("Span", selection: $span) {
        Text("Day").tag("Day")
        Text("Week").tag("Week")
        Text("Month").tag("Month")
      }
      .segments()
    }
    .onChange(of: span) { answer = span }
  }
}

private struct FilterChipsPart: View {
  @State private var filter = "All"
  @State private var answer = start

  var body: some View {
    Stage(answer: answer) {
      FilterChips(
        [
          .init("All", value: "All", count: 12),
          .init("Motion", value: "Motion", count: 5),
          .init("Input", value: "Input", count: 3),
        ],
        selection: $filter
      )
    }
    .onChange(of: filter) { answer = filter }
  }
}

private struct ColorCapsulesPart: View {
  @State private var colour = "Navy"
  @State private var own = Color.blue
  @State private var answer = start

  var body: some View {
    Stage(answer: answer) {
      ColorCapsules(
        "Colour",
        selection: $colour,
        choices: [
          .init("Navy", value: "Navy", paint: .blue),
          .init("Rose", value: "Rose", paint: .pink),
          .init("Steel", value: "Steel", paint: .gray),
        ],
        custom: $own
      )
    }
    .onChange(of: colour) { answer = colour }
  }
}

private struct CardPart: View {
  @State private var answer = start

  var body: some View {
    NavigationStack {
      Stage(answer: answer) {
        NavigationLink {
          Text("Pancakes, step by step")
        } label: {
          Card("Pancakes", detail: "20 min", extent: CGSize(width: 90, height: 50)) {
            ActionButton("Like") { answer = "Like" }
          }
        }
        .buttonStyle(.plain)
        .frame(width: 300)
      }
    }
  }
}

private struct DialogPart: View {
  @State private var answer = start
  @State private var asks = false
  @State private var always = false

  var body: some View {
    Stage(answer: answer) {
      ActionButton("Ask", .secondary) {
        answer = "Asked"
        asks = true
      }
      .quitQuestion(isPresented: $asks, always: $always) { answer = "Quit" }
    }
    .onChange(of: asks) {
      if !asks, answer == "Asked" { answer = "Cancel" }
    }
  }
}

private struct RevealCapsulePart: View {
  @State private var answer = start

  var body: some View {
    Stage(answer: answer) {
      RevealCapsule("Scroll to tab", action: { answer = "Scroll to tab" }) { Image(systemName: "globe") }
    }
  }
}
