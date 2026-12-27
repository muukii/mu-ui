import MuUI
import SwiftUI

/// Buttons in a row in several sizes, side by side, to choose one by eye. Not for main.
enum RowSize: CaseIterable, Identifiable {
  case now, wider, smallerText, large

  var id: Self { self }
  var name: LocalizedStringKey {
    switch self {
    case .now: "1. As now: .regular"
    case .wider: "2. .regular, 16 pt at the sides"
    case .smallerText: "3. .regular, 15 pt text, 16 pt at the sides"
    case .large: "4. .large"
    }
  }
  var size: ControlSize { self == .large ? .large : .regular }
  var side: CGFloat { self == .wider || self == .smallerText ? 4 : 0 }
  var font: Font? { self == .smallerText ? DS.Fonts.control : nil }
  /// HIG, Accessibility: about 12 points around what has a face of its own.
  var gap: CGFloat { self == .now ? DS.Space.s8 : DS.Space.s12 }
}

struct SizedButton: View {
  let title: LocalizedStringKey
  let kind: ActionButtonKind
  let row: RowSize
  var shape: ButtonBorderShape = .capsule
  var measures = true
  @State private var measured = CGSize.zero

  var body: some View {
    VStack(spacing: 2) {
      Button {} label: { Text(title).font(row.font).padding(.horizontal, kind == .plain ? 0 : row.side) }
        .actionButton(kind, size: row.size, shape: shape)
        .onGeometryChange(for: CGSize.self, of: \.size) { measured = $0 }
      if measures {
        Text(verbatim: "\(Int(measured.width.rounded())) x \(Int(measured.height.rounded()))")
          .font(.system(size: 9)).foregroundStyle(DS.Colors.soft)
      }
    }
  }
}

struct RowSizesPage: View {
  var body: some View {
    ForEach(RowSize.allCases) { row in
      VStack(alignment: .leading, spacing: DS.Space.s8) {
        Text(row.name).font(DS.Fonts.label).foregroundStyle(DS.Colors.soft)
        HStack(alignment: .top, spacing: row.gap) {
          SizedButton(title: "Primary", kind: .filled, row: row)
          SizedButton(title: "Secondary", kind: .soft, row: row)
          SizedButton(title: "Quiet", kind: .plain, row: row)
          SizedButton(title: "Save", kind: .filled, row: row)
        }
        HStack(alignment: .top, spacing: row.gap) {
          SizedButton(title: "Cancel", kind: .soft, row: row, shape: .roundedRectangle)
          SizedButton(title: "Save", kind: .filled, row: row, shape: .roundedRectangle)
        }
      }
    }
  }
}

#if os(iOS)
/// The same sizes where they would really stand: a list of settings, under the system's own bar.
struct RowSizesInPlace: View {
  let row: RowSize

  var body: some View {
    NavigationStack {
      List {
        Section {
          line("Weekly report", "Every Monday", "Change")
          line("Backup", "Yesterday, 21:40", "Back up")
          line("Shared with", "Three people", "Add")
        }
        Section {
          VStack(alignment: .leading, spacing: DS.Space.s12) {
            Text("Update ready").font(DS.Fonts.strong)
            HStack(spacing: row.gap) {
              SizedButton(title: "Install", kind: .filled, row: row, measures: false)
              SizedButton(title: "Later", kind: .soft, row: row, measures: false)
            }
          }
          .padding(.vertical, DS.Space.s4)
        }
      }
      .navigationTitle("Settings")
      .navigationBarTitleDisplayMode(.inline)
      .toolbar {
        ToolbarItem(placement: .cancellationAction) { Button("Cancel", role: .cancel) {} }
        ToolbarItem(placement: .confirmationAction) { Button("Save") {} }
      }
    }
  }

  private func line(_ title: LocalizedStringKey, _ detail: LocalizedStringKey, _ action: LocalizedStringKey) -> some View {
    HStack {
      VStack(alignment: .leading) {
        Text(title)
        Text(detail).font(DS.Fonts.small).foregroundStyle(DS.Colors.soft)
      }
      Spacer()
      SizedButton(title: action, kind: .soft, row: row, measures: false)
    }
  }
}
#endif
