import SwiftUI

@main
struct GalleryApp: App {
  private let defaults = UserDefaults.standard

  var body: some Scene {
    WindowGroup {
      let tint = defaults.string(forKey: "tint").flatMap(GalleryTint.init) ?? .start
      if let page = defaults.string(forKey: "page").flatMap(GalleryPage.init) {
        // Keep the website's three fixed compositions for Scripts/screenshots.sh.
        SpecimenPages(page: page, tint: tint)
      } else {
        GalleryScreen(tint: tint)
      }
    }
  }
}
