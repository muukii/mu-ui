import MuUI
import SwiftUI

/// The same files in Examples are compiled into the app and bundled for the reader.
struct SystemExample: View {
  let item: CatalogItem
  @Environment(\.tintColor) private var tint
  @Environment(\.horizontalSizeClass) private var width
  @State private var source: String?
  @State private var showing = false
  @State private var always = false
  @State private var didQuit = false

  var body: some View {
    VStack(alignment: .leading, spacing: DS.Space.s24) {
      Text(item.info.guidance).font(DS.Fonts.body)
      if item == .dialog {
        ActionButton("Show alert") {
          didQuit = false
          showing = true
        }
        .tintColor(tint)
        .quitQuestion(isPresented: $showing, always: $always) { didQuit = true }
        if didQuit { Text("You chose Quit.").foregroundStyle(DS.Meaning.textSecondary) }
      } else if #available(iOS 18, *) {
        open
      } else if item == .tabs {
        Text("This example requires iOS 18 or later.").foregroundStyle(DS.Meaning.textSecondary)
      } else {
        open
      }

      if let source {
        CodeBlock("\(item.info.example ?? "Example").swift", code: source)
      } else {
        ContentUnavailableView("Source unavailable", systemImage: "doc")
      }
    }
    .task(id: item) {
      guard let file = item.info.example,
            let url = Bundle.main.url(forResource: file, withExtension: "swift", subdirectory: "Examples") else { return }
      source = try? String(contentsOf: url, encoding: .utf8)
    }
  }

  @ViewBuilder private var open: some View {
    let button = ActionButton("Open example") { showing = true }.tintColor(tint)
    // A sheet can give Table and NavigationSplitView a compact width even on iPad.
    if width == .regular {
      button.fullScreenCover(isPresented: $showing) { presentation }
    } else {
      button.sheet(isPresented: $showing) { presentation.presentationDragIndicator(.visible) }
    }
  }

  private var presentation: some View {
    VStack(alignment: .trailing, spacing: 0) {
      ActionButton("Done", .quiet, in: .row) { showing = false }
        .keyboardShortcut(.cancelAction)
        .padding(DS.Space.s16)
      demo
    }
  }

  @ViewBuilder private var demo: some View {
    switch item {
    case .search: SearchExample()
    case .sidebar: AppSidebar()
    case .tabs:
      if #available(iOS 18, *) { AppTabs() }
    case .table:
      FactTable(facts: [
        Fact(name: "Compact", value: "\(Int(DS.Height.compact)) pt", basis: "DS.Height.compact"),
        Fact(name: "Regular", value: "\(Int(DS.Height.regular)) pt", basis: "DS.Height.regular"),
        Fact(name: "Large", value: "\(Int(DS.Height.large)) pt", basis: "DS.Height.large"),
      ])
    default: EmptyView()
    }
  }
}
