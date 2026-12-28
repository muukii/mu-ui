import Foundation
import Testing

@testable import MuUIGallery

struct CatalogTests {
  @Test("Each card and example is searchable by title and Swift API", arguments: CatalogItem.allCases)
  func discoverable(_ item: CatalogItem) {
    #expect(item.matches(item.rawValue))
    #expect(item.matches(item.info.api))
    #expect(item.matches("   "))
    #expect(!item.matches("not-an-api"))
  }

  @Test("Search combines Japanese terms, Swift names and categories")
  func search() {
    #expect(CatalogItem.allCases.filter { $0.matches("  ボタン  secondary ") } == [.button])
    #expect(CatalogItem.allCases.filter { $0.matches("choices filterCHIPS") } == [.filters])
    #expect(CatalogItem.allCases.filter { $0.matches("検索") } == [.search])
    #expect(FoundationSection.allCases.filter { $0.matches("DS.Space.s16") } == [.sizes])
    #expect(FoundationSection.allCases.filter { $0.matches("DS.Meaning.textSecondary") } == [.roles])
    #expect(FoundationSection.allCases.filter { $0.matches("余白") } == [.sizes])
  }

  @Test("The SwiftUI examples each have a source file to copy in the app")
  func bundledSources() throws {
    let directory = try #require(Bundle.main.url(forResource: "Examples", withExtension: nil))
    let files = try FileManager.default.contentsOfDirectory(at: directory, includingPropertiesForKeys: nil)
      .filter { $0.pathExtension == "swift" }
    let examples = CatalogItem.allCases.filter { $0.info.group == .system }
    let names = try examples.map { try #require($0.info.example) }
    #expect(names.sorted() == files.map { $0.deletingPathExtension().lastPathComponent }.sorted())
    for file in files {
      let source = try String(contentsOf: file, encoding: .utf8)
      #expect(!source.isEmpty)
    }
  }
}
