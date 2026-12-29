import MuUI
import SwiftUI

struct CardExample: View {
  @State private var compact = false
  @State private var saved = false

  var body: some View {
    let width: CGFloat = compact ? 192 : 320
    Example(item: .card, state: "saved = \(saved)", code: """
    Card("Button", detail: "Press",
         extent: CGSize(width: 112, height: 52)) {
      ActionButton(saved ? "Saved" : "Save") {
        saved.toggle()
      }
    }
    .frame(maxWidth: \(Int(width)))
    """) {
      Card("Button", detail: "Press", extent: CGSize(width: 112, height: 52)) {
        ActionButton(saved ? "Saved" : "Save") { saved.toggle() }
      }
      .frame(maxWidth: width)
      .frame(maxWidth: .infinity)
    } controls: {
      Toggle("Compact card", isOn: $compact)
    }
  }
}

struct CodeExample: View {
  @State private var multiline = false

  var body: some View {
    let sample = multiline
      ? "Button(\"Add\", systemImage: \"plus\") {}\n  .actionButton(.floating)"
      : "ActionButton(\"Save\") {}"
    Example(item: .code, code: """
    CodeBlock("Example", code: \(sample.debugDescription))
    """) {
      CodeBlock("Example", code: sample)
    } controls: {
      Toggle("Multiple lines", isOn: $multiline)
    }
  }
}
