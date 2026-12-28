import MuUI
import SwiftUI

@main
struct ShotsApp: App {
  private let page = UserDefaults.standard.string(forKey: "page") ?? "choices"
  private let tint = UserDefaults.standard.string(forKey: "tint").flatMap(GalleryTint.init) ?? .start

  var body: some Scene {
    WindowGroup {
      switch page {
      case "reveal": RevealPage()
      case "dialog": DialogPage().tintColor(tint.color)
      case "search": SearchExample().tintColor(tint.color)
      case "sidebar": AppSidebar().tintColor(tint.color)
      case "tabs": AppTabs().tintColor(tint.color)
      case "table": TablePage().tintColor(tint.color)
      default: GalleryScreen(page: GalleryPage(rawValue: page) ?? .choices, tint: tint)
      }
    }
  }
}

/// Alone in the middle, with room for its shadow.
private struct RevealPage: View {
  var body: some View {
    ZStack {
      DS.Colors.ground.ignoresSafeArea()
      RevealCapsule("Scroll to tab", action: {}) {
        Image(systemName: "globe").font(.system(size: 10)).foregroundStyle(.black)
      }
    }
  }
}

private struct DialogPage: View {
  @State private var asks = false
  @State private var always = false

  var body: some View {
    ZStack {
      DS.Colors.ground.ignoresSafeArea()
      Button("Quit") { asks = true }
        .actionButton()
        .quitQuestion(isPresented: $asks, always: $always) {}
    }
  }
}

private struct TablePage: View {
  var body: some View {
    NavigationStack {
      FactTable(facts: [
        Fact(name: "Height", value: "44 pt", basis: "Foundations"),
        Fact(name: "Side padding", value: "24 pt", basis: "Foundations"),
        Fact(name: "Pressed", value: "97%", basis: "Chosen"),
      ])
      .navigationTitle("Values")
    }
  }
}
