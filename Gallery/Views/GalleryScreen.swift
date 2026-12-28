import MuUI
import SwiftUI

struct GalleryScreen: View {
  @State private var appearance: GalleryAppearance
  @Environment(\.dynamicTypeSize) private var systemSize

  init(tint: GalleryTint = .start) {
    _appearance = State(initialValue: GalleryAppearance(tint: tint.color))
  }

  var body: some View {
    tabs
      .environment(appearance)
      .modifier(ReadableTint())
      .environment(\.tintColor, appearance.tint)
      .preferredColorScheme(appearance.scheme)
      .dynamicTypeSize(appearance.textSize ?? systemSize)
  }

  @ViewBuilder private var tabs: some View {
    if #available(iOS 18, *) {
      TabView {
        Tab("Library", systemImage: "square.grid.2x2") { Library() }
        Tab("Foundations", systemImage: "ruler") { foundations }
        Tab(role: .search) { CatalogSearch() }
      }
      .tabViewStyle(.sidebarAdaptable)
    } else {
      TabView {
        Library().tabItem { Label("Library", systemImage: "square.grid.2x2") }
        foundations.tabItem { Label("Foundations", systemImage: "ruler") }
        CatalogSearch().tabItem { Label("Search", systemImage: "magnifyingglass") }
      }
    }
  }

  private var foundations: some View {
    NavigationStack { Foundations() }
  }
}

/// System navigation and menus print the tint as text. Keep the picked colour for the specimens.
private struct ReadableTint: ViewModifier {
  @Environment(\.self) private var environment

  func body(content: Content) -> some View {
    content.tint(DS.Tint(environment).ink)
  }
}

#Preview("Library") { GalleryScreen() }
#Preview("Dark") { GalleryScreen(tint: .blue).preferredColorScheme(.dark) }
#Preview("Large text") { GalleryScreen().dynamicTypeSize(.accessibility2) }
