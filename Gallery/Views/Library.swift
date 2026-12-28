import MuUI
import SwiftUI

struct Library: View {
  @State private var group: CatalogGroup?
  @Environment(\.tintColor) private var tint
  @Namespace private var cards
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.horizontalSizeClass) private var width
  @ScaledMetric(relativeTo: .headline) private var scale = 1.0

  private var column: GridItem {
    let minimum: CGFloat = width == .regular ? 220 : 156
    return GridItem(.adaptive(minimum: minimum * scale), spacing: DS.Space.s16, alignment: .top)
  }

  private var components: [CatalogItem] {
    CatalogItem.allCases.filter { item in
      item.info.group != .system && (group == nil || item.info.group == group)
    }
  }

  private var filters: [FilterChips<CatalogGroup?>.Filter] {
    CatalogGroup.filters.map {
      .init(LocalizedStringKey($0.title), value: $0.group, count: $0.count)
    }
  }

  var body: some View {
    NavigationStack {
      ScrollView {
        VStack(alignment: .leading, spacing: DS.Space.s24) {
          FilterChips(filters, selection: $group)
            .contentMargins(.horizontal, DS.Space.s16, for: .scrollContent)
            .padding(.horizontal, -DS.Space.s16)
            .accessibilityLabel("Filter components")

          if group != .system {
            LazyVGrid(columns: [column], spacing: DS.Space.s24) {
              ForEach(components, id: \.self) { item in
                card(for: item)
              }
            }
          }

          if group == .system || group == nil {
            VStack(alignment: .leading, spacing: DS.Space.s8) {
              Text("SwiftUI examples")
                .font(DS.Fonts.heading)
                .accessibilityAddTraits(.isHeader)
              ForEach(CatalogItem.allCases.filter { $0.info.group == .system }, id: \.self) { item in
                Divider()
                NavigationLink(value: item) {
                  HStack(spacing: DS.Space.s12) {
                    CatalogLabel(item: item)
                    Image(systemName: "chevron.forward")
                      .font(DS.Fonts.small)
                      .foregroundStyle(DS.Meaning.textSecondary)
                  }
                  .frame(minHeight: DS.Height.large)
                  .contentShape(.rect)
                }
                .buttonStyle(.plain)
              }
            }
          }
        }
        .padding(DS.Space.s16)
      }
      .background(DS.Meaning.background)
      .navigationTitle("MuUI")
      .toolbar { AppearanceButton() }
      .navigationDestination(for: CatalogItem.self) { item in
        if #available(iOS 18, *), !reduceMotion, item.info.group != .system {
          ComponentDetail(item: item)
            .navigationTransition(.zoom(sourceID: item, in: cards))
        } else {
          ComponentDetail(item: item)
        }
      }
    }
  }

  @ViewBuilder private func card(for item: CatalogItem) -> some View {
    let link = NavigationLink(value: item) {
      ZStack {
        Thumbnail(item: item)
          .tintColor(tint)
          .fixedSize(horizontal: false, vertical: true)
          .allowsHitTesting(false)
          .accessibilityHidden(true)
      }
      .contentShape(.rect)
      .accessibilityElement(children: .ignore)
      .accessibilityLabel(item.rawValue)
    }
    .buttonStyle(.plain)

    if #available(iOS 18, *) {
      link.matchedTransitionSource(id: item, in: cards)
    } else {
      link
    }
  }
}

private struct Thumbnail: View {
  let item: CatalogItem
  @ScaledMetric(relativeTo: .subheadline) private var scale = 1.0

  var body: some View {
    let title = LocalizedStringKey(item.rawValue)
    switch item {
    case .button:
      Card(title, detail: "", extent: .init(width: 112, height: 52)) {
        ActionButton("Save") {}
      }
    case .colours:
      Card(title, detail: "", extent: .init(width: 192, height: 44)) {
        let paints = Array(TintPicker.paints.suffix(4))
        ColorCapsules("Colour", selection: .constant(paints[1].color), choices: paints.map {
          .init(LocalizedStringKey($0.name), value: $0.color, paint: $0.color)
        })
        .frame(width: 192 * scale)
      }
    case .segments:
      Card(title, detail: "", extent: .init(width: 192, height: 36)) {
        Picker("Period", selection: .constant("Week")) {
          ForEach(["Day", "Week", "Month"], id: \.self) { Text($0) }
        }
        .segments()
        .frame(width: 192 * scale)
      }
    case .filters:
      Card(title, detail: "", extent: .init(width: 192, height: 44)) {
        FilterChips(CatalogGroup.filters.prefix(2).map {
          .init(LocalizedStringKey($0.title), value: $0.group, count: $0.count)
        }, selection: .constant(.actions))
        .frame(width: 192 * scale)
      }
    case .style:
      Card(title, detail: "", extent: .init(width: 112, height: 44)) {
        Button("Add", systemImage: "plus") {}.actionButton(.floating, size: .regular)
      }
    case .reveal:
      Card(title, detail: "", extent: .init(width: 136, height: 28)) {
        RevealCapsule("Info", action: {}) { RevealMark() }
      }
    case .card:
      Card(title, detail: "", extent: .init(width: 156, height: 156)) {
        Card("Type", detail: "", extent: .init(width: 64, height: 44), tone: .surface) {
          Text("Aa").font(DS.Fonts.display)
        }
        .frame(width: 156 * scale)
      }
    case .code:
      Card(title, detail: "", extent: .init(width: 216, height: 136)) {
        CodeBlock("SwiftUI", code: "import MuUI", tone: .surface)
          .frame(width: 216 * scale)
      }
    case .search, .dialog, .table, .tabs, .sidebar:
      EmptyView()
    }
  }
}

struct RevealMark: View {
  var body: some View {
    Image(systemName: "globe")
      .resizable()
      .scaledToFit()
      .padding(DS.Space.s4)
      .foregroundStyle(.black)
  }
}

private struct CatalogLabel: View {
  let item: CatalogItem

  var body: some View {
    ViewThatFits(in: .horizontal) {
      HStack(alignment: .firstTextBaseline, spacing: DS.Space.s16) { words }
      VStack(alignment: .leading, spacing: DS.Space.s4) { words }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
  }

  @ViewBuilder private var words: some View {
    Text(item.rawValue).foregroundStyle(DS.Meaning.text)
    Spacer(minLength: 0)
    Text(item.info.api).font(DS.Fonts.small).foregroundStyle(DS.Meaning.textSecondary)
  }
}

struct CatalogSearch: View {
  @State private var query = ""

  var body: some View {
    let items = CatalogItem.allCases.filter { $0.matches(query) }
    let sections = FoundationSection.allCases.filter { $0.matches(query) }
    NavigationStack {
      List {
        if !items.isEmpty {
          Section("Library") {
            ForEach(items, id: \.self) { item in
              NavigationLink { ComponentDetail(item: item) } label: { CatalogLabel(item: item) }
            }
          }
        }
        if !sections.isEmpty {
          Section("Foundations") {
            ForEach(sections, id: \.self) { section in
              NavigationLink(section.rawValue) { Foundations(section: section) }
            }
          }
        }
      }
      .overlay {
        if items.isEmpty && sections.isEmpty { ContentUnavailableView.search(text: query) }
      }
      .scrollContentBackground(.hidden)
      .background(DS.Meaning.background)
      .navigationTitle("Search")
      .searchable(text: $query, placement: .navigationBarDrawer(displayMode: .always), prompt: "Name, API or token")
      .autocorrectionDisabled()
      .textInputAutocapitalization(.never)
    }
  }
}
