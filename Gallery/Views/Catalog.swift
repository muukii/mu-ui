import Foundation

enum CatalogGroup: String, CaseIterable {
  case actions = "Actions"
  case choices = "Choices"
  case containers = "Containers"
  case system = "SwiftUI"

  static let filters: [(group: CatalogGroup?, title: String, count: Int)] = {
    let items = CatalogItem.allCases
    return [(nil, "All", items.count)] + allCases.map { group in
      (group, group.rawValue, items.filter { $0.info.group == group }.count)
    }
  }()
}

enum CatalogItem: String, CaseIterable {
  case button = "Button"
  case colours = "Colour capsules"
  case segments = "Segments"
  case filters = "Filter chips"
  case style = "Button style"
  case reveal = "Reveal capsule"
  case card = "Card"
  case code = "Code block"
  case search = "Search field"
  case dialog = "Dialog"
  case table = "Table"
  case tabs = "Tabs"
  case sidebar = "Sidebar"

  struct Info {
    let group: CatalogGroup
    let api: String
    let guidance: String
    let keywords: String
    let example: String?

    init(_ group: CatalogGroup, _ api: String, _ guidance: String, _ keywords: String, example: String? = nil) {
      self.group = group
      self.api = api
      self.guidance = guidance
      self.keywords = keywords
      self.example = example
    }
  }

  var info: Info {
    switch self {
    case .button:
      .init(.actions, "ActionButton",
        "Give the action a meaning. Where you put it sets its size and shape.",
        "primary secondary quiet cancel confirm destructive disabled save ボタン 保存 削除")
    case .colours:
      .init(.choices, "ColorCapsules",
        "Offer a few colours. The selected one stretches into a capsule.",
        "color picker tint palette swatch 色 カラー 選択")
    case .segments:
      .init(.choices, ".segments()",
        "Use short names for a fixed set of choices. At accessibility sizes the picker becomes a menu.",
        "segmented control picker menu セグメント 選択")
    case .filters:
      .init(.choices, "FilterChips",
        "Narrow a collection to one group. Counts show how many items each filter will leave.",
        "toggle count selection フィルター 絞り込み チップ")
    case .style:
      .init(.actions, ".actionButton()",
        "Set the style directly when a button needs a custom label, shape or size.",
        "icon filled soft plain floating glass capsule circle rounded ボタン アイコン")
    case .reveal:
      .init(.actions, "RevealCapsule",
        "Hover, focus or press to reveal the label. For touch alone, keep the label visible with a regular button.",
        "pointer hover motion arrow ボタン ホバー ポインター")
    case .card:
      .init(.containers, "Card",
        "Show a component on a 4∶3 surface. Set its extent to the largest size it needs at the default text size.",
        "preview thumbnail scale extent カード サムネイル")
    case .code:
      .init(.containers, "CodeBlock",
        "Keep code selectable. Copy takes the whole example, including lines outside the frame.",
        "copy snippet swift source コード コピー")
    case .search:
      .init(.system, ".searchable",
        "Search by name and show an empty state when nothing matches.",
        "query find 検索", example: "SearchField")
    case .dialog:
      .init(.system, ".alert",
        "Ask a question when a choice has to be made before continuing.",
        "confirm cancel quit ダイアログ アラート 確認", example: "Dialog")
    case .table:
      .init(.system, "Table · List",
        "Compare facts in columns on iPad. On narrow screens each fact gets its own row.",
        "data columns rows テーブル 表 リスト", example: "DataTable")
    case .tabs:
      .init(.system, "TabView",
        "Keep the main destinations in reach. Give search its own tab on iOS 18 and later.",
        "top bar navigation タブ ナビゲーション", example: "TopBar")
    case .sidebar:
      .init(.system, "NavigationSplitView",
        "Keep the selection beside its detail on a wide screen. On iPhone each selection opens a new screen.",
        "navigation list columns サイドバー ナビゲーション", example: "SideBar")
    }
  }

  func matches(_ query: String) -> Bool {
    let entry = info
    let text = [rawValue, entry.group.rawValue, entry.api, entry.keywords, entry.guidance].joined(separator: " ")
    return text.matchesTerms(in: query)
  }
}

enum FoundationSection: String, CaseIterable {
  case colour = "Colour"
  case roles = "Roles"
  case type = "Type"
  case sizes = "Sizes"
  case motion = "Motion"

  func matches(_ query: String) -> Bool {
    let keywords = switch self {
    case .colour: "DS.Colors DS.Tint tintColor color colours colors fill ink soft onFloat float rim edge ground surface lift line recede palette hex 色 配色"
    case .roles: "DS.Meaning semantic color textSecondary textReceding background containerInner control selection separator comparison focus disabled onDisabled onOver 色 意味 用途 背景 区切り"
    case .type: "DS.Fonts typography display title heading strong body small control label text フォント 文字 書体"
    case .sizes: "DS.Space spacing s4 s8 s12 s16 s24 s32 s48 s64 DS.Corner radius mark medium card DS.Height compact regular large DS.Grid columns gutter グリッド 余白 角丸 サイズ 高さ"
    case .motion: "DS.Motion animation spring open close press アニメーション 動き"
    }
    return (rawValue + " " + keywords).matchesTerms(in: query)
  }
}

private extension String {
  func matchesTerms(in query: String) -> Bool {
    // A qualified Swift name such as DS.Space.s16 can also be typed as separate words.
    query.split { $0.isWhitespace || $0 == "." }.allSatisfy {
      localizedStandardContains(String($0))
    }
  }
}
