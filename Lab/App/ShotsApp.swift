import MuUI
import SwiftUI
import UIKit

@main
struct ShotsApp: App {
  private let page = UserDefaults.standard.string(forKey: "page") ?? "choices"
  private let tint = UserDefaults.standard.string(forKey: "tint").flatMap(GalleryTint.init) ?? .start

  var body: some Scene {
    WindowGroup {
      switch page {
      case "reveal": RevealPage()
      case "dialog": DialogPage(way: .asItWas).tintColor(tint.color)
      case "dialog-free": DialogPage(way: .untinted).tintColor(tint.color)
      case "dialog-window": DialogPage(way: .windowTint(UIColor(tint.color))).tintColor(tint.color)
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

/// Three ways to ask, to see where an alert takes its colours from.
private struct DialogPage: View {
  enum Way { case asItWas, untinted, windowTint(UIColor) }

  let way: Way
  @State private var asks = false
  @State private var always = false

  var body: some View {
    ZStack(alignment: .bottom) {
      DS.Colors.ground.ignoresSafeArea()
      switch way {
      case .asItWas:
        Button("Ask") { asks = true }
          .actionButton()
          .quitQuestion(isPresented: $asks, always: $always) {}
      case .untinted:
        ask
      case .windowTint(let color):
        ask.onAppear {
          for case let scene as UIWindowScene in UIApplication.shared.connectedScenes {
            for window in scene.windows { window.tintColor = color }
          }
        }
      }
    }
  }

  /// The alert hangs on a view of its own, outside the tint.
  private var ask: some View {
    Button("Ask") { asks = true }
      .actionButton()
      .background {
        Color.clear
          .quitQuestion(isPresented: $asks, always: $always) {}
          .tint(nil as Color?)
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
