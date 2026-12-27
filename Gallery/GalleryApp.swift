import MuUI
import SwiftUI

/// Every part of MuUI in an app of its own, to look at and to picture (`Scripts/screenshots.sh`).
/// Started with `-page buttons -tint blue`, it opens on one page in one tint.
@main
struct GalleryApp: App {
  var body: some Scene {
    WindowGroup {
      if UserDefaults.standard.string(forKey: "page") == "row-sizes" {
        ScrollView { VStack(alignment: .leading, spacing: 20) { RowSizesPage() }.frame(maxWidth: .infinity, alignment: .leading).padding(DS.Space.s16) }
          .background(DS.Colors.ground).tintColor(DS.Colors.tintColor)
      } else if let at = UserDefaults.standard.string(forKey: "page").flatMap(Int.init), RowSize.allCases.indices.contains(at) {
        #if os(iOS)
        RowSizesInPlace(row: RowSize.allCases[at]).tintColor(DS.Colors.tintColor)
        #endif
      } else {
      GalleryScreen(
        page: UserDefaults.standard.string(forKey: "page").flatMap(GalleryPage.init) ?? .buttons,
        tint: UserDefaults.standard.string(forKey: "tint").flatMap(GalleryTint.init) ?? .start
      )
      }
    }
  }
}

enum GalleryPage: String, CaseIterable {
  case buttons, choices, containers

  var title: LocalizedStringKey {
    switch self {
    case .buttons: "Buttons"
    case .choices: "Choices"
    case .containers: "Containers"
    }
  }
}

enum GalleryTint: String {
  /// Black and white, where the system starts.
  case start
  case blue
  /// Pale, so that the text on it turns black.
  case yellow

  var color: Color {
    switch self {
    case .start: DS.Colors.tintColor
    case .blue: .blue
    case .yellow: Color(red: 0.82, green: 0.73, blue: 0.45)
    }
  }
}

struct GalleryScreen: View {
  @State var page: GalleryPage
  let tint: GalleryTint

  var body: some View {
    NavigationStack {
      ScrollView {
        VStack(alignment: .leading, spacing: DS.Space.s24) {
          switch page {
          case .buttons: ButtonsPage()
          case .choices: ChoicesPage()
          case .containers: ContainersPage()
          }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(DS.Space.s16)
      }
      .background(DS.Colors.ground)
      .navigationTitle(page.title)
      .toolbar {
        Menu("Pages", systemImage: "list.bullet") {
          Picker("Page", selection: $page) {
            ForEach(GalleryPage.allCases, id: \.self) { Text($0.title).tag($0) }
          }
        }
      }
    }
    .tintColor(tint.color)
  }
}

#Preview("Buttons") { GalleryScreen(page: .buttons, tint: .start) }
#Preview("Choices") { GalleryScreen(page: .choices, tint: .blue) }
#Preview("Containers") { GalleryScreen(page: .containers, tint: .start) }
