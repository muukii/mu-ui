import SwiftUI

@main
struct LabApp: App {
  var body: some Scene {
    WindowGroup { Root(page: UserDefaults.standard.string(forKey: "page") ?? "below") }
  }
}

/// The looks under test. Nothing but what SwiftUI ships.
enum Look: String, CaseIterable, Identifiable {
  case none, borderless, plain, bordered, highlight, automatic

  var id: String { rawValue }
  var name: String {
    switch self {
    case .none: "no style"
    case .borderless: ".borderless"
    case .plain: ".plain"
    case .bordered: ".bordered"
    case .highlight: ".borderless + .hoverEffect(.highlight)"
    case .automatic: ".borderless + .hoverEffect(.automatic)"
    }
  }
  static let four: [Look] = [.none, .borderless, .plain, .bordered]
}

final class Log: ObservableObject {
  @Published var frames: [String: CGRect] = [:]
  @Published var pressed: [String] = []
  @Published var hovered: [String] = []
  var text: String {
    frames.sorted { $0.key < $1.key }
      .map { String(format: "%@=%.1f,%.1f,%.1f,%.1f", $0.key, $0.value.minX, $0.value.minY, $0.value.width, $0.value.height) }
      .joined(separator: ";")
  }
}

struct Measured: ViewModifier {
  let key: String
  @EnvironmentObject var log: Log
  func body(content: Content) -> some View {
    content.onGeometryChange(for: CGRect.self, of: { $0.frame(in: .global) }) { log.frames[key] = $0 }
  }
}

extension View {
  func measured(_ key: String) -> some View { modifier(Measured(key: key)) }
}

/// A button in one look. `key.text` is its label's frame, `key.button` the frame it has in layout.
struct Sample: View {
  let look: Look
  let title: String
  let key: String
  @EnvironmentObject var log: Log

  var body: some View {
    styled
      .accessibilityIdentifier(key)
      .measured(key + ".button")
      .onHover { if $0 { log.hovered.append(key) } }
  }

  private var button: some View {
    Button { log.pressed.append(key) } label: { Text(title).measured(key + ".text") }
  }

  @ViewBuilder private var styled: some View {
    switch look {
    case .none: button
    case .borderless: button.buttonStyle(.borderless)
    case .plain: button.buttonStyle(.plain)
    case .bordered: button.buttonStyle(.bordered)
    case .highlight: button.buttonStyle(.borderless).hoverEffect(.highlight)
    case .automatic: button.buttonStyle(.borderless).hoverEffect(.automatic)
    }
  }
}

struct Root: View {
  let page: String
  @StateObject private var log = Log()

  var body: some View {
    content
      .environmentObject(log)
      .overlay(alignment: .bottom) {
        VStack(spacing: 0) {
          Text(log.text).accessibilityIdentifier("frames")
          Text(log.pressed.joined(separator: ",")).accessibilityIdentifier("pressed")
          Text(log.hovered.joined(separator: ",")).accessibilityIdentifier("hovered")
        }
        .font(.system(size: 1)).lineLimit(1).frame(width: 40, height: 4).opacity(0.02)
        .allowsHitTesting(false)
      }
  }

  @ViewBuilder private var content: some View {
    switch page {
    case "beside": Beside()
    case "list": InList()
    case "hover": Hover()
    case _ where page.hasPrefix("alone-"):
      Sample(look: Look(rawValue: String(page.dropFirst(6))) ?? Look.none, title: "Show details", key: "alone")
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    default: Below()
    }
  }
}

private struct Caption: View {
  let text: String
  init(_ text: String) { self.text = text }
  var body: some View { Text(text).font(.caption2.monospaced()).foregroundStyle(.secondary) }
}

/// Under a title and body text, at the same leading edge.
struct Below: View {
  var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: 22) {
        ForEach(Look.four) { look in
          VStack(alignment: .leading, spacing: 8) {
            Caption(look.name)
            Text("Weekly report").font(.headline).measured("below-\(look.rawValue).title")
            Text("Five people read it this week, two more than last week.").measured("below-\(look.rawValue).body")
            Sample(look: look, title: "Show details", key: "below-\(look.rawValue)")
          }
        }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      .padding(20)
    }
  }
}

/// Trailing beside a section title, and two side by side.
struct Beside: View {
  var body: some View {
    ScrollView {
      VStack(alignment: .leading, spacing: 22) {
        ForEach(Look.four) { look in
          VStack(alignment: .leading, spacing: 8) {
            Caption(look.name)
            HStack(alignment: .firstTextBaseline) {
              Text("Recent").font(.title2.bold()).measured("trailing-\(look.rawValue).title")
              Spacer()
              Sample(look: look, title: "See all", key: "trailing-\(look.rawValue)")
            }
            HStack {
              Sample(look: look, title: "Edit", key: "first-\(look.rawValue)")
              Sample(look: look, title: "Share", key: "second-\(look.rawValue)")
            }
          }
        }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      .padding(20)
    }
  }
}

/// In a row of a list: on its own, and after some text.
struct InList: View {
  var body: some View {
    List {
      ForEach(Look.four) { look in
        Section(look.name) {
          Sample(look: look, title: "Show details", key: "row-\(look.rawValue)")
          HStack {
            Text("Backup").measured("mixed-\(look.rawValue).title")
            Spacer()
            Sample(look: look, title: "Back up", key: "mixed-\(look.rawValue)")
          }
        }
      }
    }
    .textCase(nil)
  }
}

struct Hover: View {
  var body: some View {
    VStack(alignment: .leading, spacing: 44) {
      ForEach(Look.allCases) { look in
        VStack(alignment: .leading, spacing: 12) {
          Caption(look.name)
          Text("Five people read it this week.")
          Sample(look: look, title: "Show details", key: "hover-\(look.rawValue)")
        }
      }
    }
    .padding(60)
    // Something the system highlights by itself, to see whether a picture can show it at all.
    .safeAreaInset(edge: .top) {
      Picker("Known to highlight", selection: .constant(0)) { Text("One").tag(0); Text("Two").tag(1) }
        .pickerStyle(.segmented).frame(width: 300).accessibilityIdentifier("hover-known")
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
  }
}
