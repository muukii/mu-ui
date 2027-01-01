import SwiftUI

/// Columns that things of different widths share. Say what each one is, and it knows how many it takes:
///
///     ScrollView {
///       ColumnGrid {
///         Text("Essay").onGrid(.label)
///         Text("Time is the fifth ingredient").font(DS.Fonts.display)
///           .onGrid(span: GridColumns(4, 8, 9), from: GridColumns(1, 1, 4))
///         Text(story).onGrid(.reading, from: GridColumns(1, 1, 4))
///       }
///       .scenePadding(.horizontal)
///     }
///
/// It has 4, 8 or 12 columns by the room it is given, and one when the text is very large on a phone. The
/// margin is the system's, so the grid adds none. Give the views in the order they are read.
///
/// For equal things in rows use the system's `LazyVGrid`, and for plain rows of text its `List`.
public struct ColumnGrid<Content: View>: View {
  private let spacing: CGFloat
  private let showsColumns: Bool
  private let content: Content
  @ScaledMetric(relativeTo: .body) private var scale: CGFloat = 1

  /// `spacing` lies between one row of things and the next. `showsColumns` draws the columns behind them, to check.
  public init(spacing: CGFloat = DS.Grid.between, showsColumns: Bool = false, @ViewBuilder content: () -> Content) {
    self.spacing = spacing
    self.showsColumns = showsColumns
    self.content = content()
  }

  public var body: some View {
    ColumnLayout(spacing: spacing, scale: scale) { content }
      .background {
        if showsColumns { ColumnLines(scale: scale) }
      }
  }
}

/// A number of columns, or the column something begins at, for each step of the grid.
public struct GridColumns: Equatable, Sendable, ExpressibleByIntegerLiteral {
  let compact, medium, expanded: Int

  public init(_ compact: Int, _ medium: Int, _ expanded: Int) {
    self.compact = compact
    self.medium = medium
    self.expanded = expanded
  }

  /// The same for all three.
  public init(integerLiteral value: Int) {
    self.init(value, value, value)
  }

  subscript(step: DS.Grid) -> Int {
    switch step {
    case .single: 1
    case .compact: compact
    case .medium: medium
    case .expanded: expanded
    }
  }
}

extension View {
  /// What this is, on the `ColumnGrid` around it. `start` is the column it begins at, the next free one by itself.
  public func onGrid(_ cell: GridCell, from start: GridColumns? = nil) -> some View {
    onGrid(span: cell.span, from: start)
  }

  /// How many columns this takes on the `ColumnGrid` around it. Without either it takes the whole width.
  public func onGrid(span: GridColumns, from start: GridColumns? = nil) -> some View {
    layoutValue(key: ColumnPlace.self, value: ColumnPlace(span: span, start: start))
  }
}

/// What a view asks for.
struct ColumnPlace: LayoutValueKey, Equatable, Sendable {
  static let defaultValue = ColumnPlace(span: GridCell.title.span, start: nil)

  var span: GridColumns
  var start: GridColumns?
}

struct ColumnLayout: Layout {
  var spacing: CGFloat
  var scale: CGFloat

  /// Where something lies: its row, its first column counted from 0, and how many it takes.
  struct Slot: Equatable {
    var row, column, span: Int
  }

  /// One after the other, in a new row whenever the next one does not fit beside the last.
  static func slots(for places: [ColumnPlace], on step: DS.Grid) -> [Slot] {
    var row = 0
    var next = 0
    return places.map { place in
      let span = min(max(place.span[step], 1), step.columns)
      var column = next
      if let start = place.start {
        column = min(max(start[step] - 1, 0), step.columns - span)
        if column < next { row += 1 }
      } else if next + span > step.columns {
        column = 0
        row += 1
      }
      next = column + span
      return Slot(row: row, column: column, span: span)
    }
  }

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    let width = width(for: proposal)
    return CGSize(width: width, height: frames(of: subviews, in: width).map(\.maxY).max() ?? 0)
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    for (subview, frame) in zip(subviews, frames(of: subviews, in: bounds.width)) {
      subview.place(
        at: CGPoint(x: bounds.minX + frame.minX, y: bounds.minY + frame.minY),
        proposal: ProposedViewSize(width: frame.width, height: nil)
      )
    }
  }

  /// All the width there is. Without a limit, as much as a phone has.
  private func width(for proposal: ProposedViewSize) -> CGFloat {
    guard let width = proposal.width, width.isFinite else { return DS.Grid.compact.from }
    return width
  }

  private func frames(of subviews: Subviews, in width: CGFloat) -> [CGRect] {
    let step = DS.Grid.fitting(width, scale: scale)
    let gaps = CGFloat(step.columns - 1) * step.gutter
    let column = max(0, (width - gaps) / CGFloat(step.columns))
    let slots = Self.slots(for: subviews.map { $0[ColumnPlace.self] }, on: step)

    var frames: [CGRect] = []
    var row = 0
    var top: CGFloat = 0
    var bottom: CGFloat = 0
    for (subview, slot) in zip(subviews, slots) {
      if slot.row != row, !frames.isEmpty { top = bottom + spacing }
      row = slot.row
      let width = CGFloat(slot.span) * column + CGFloat(slot.span - 1) * step.gutter
      let height = subview.sizeThatFits(ProposedViewSize(width: width, height: nil)).height
      frames.append(CGRect(x: CGFloat(slot.column) * (column + step.gutter), y: top, width: width, height: height))
      bottom = max(bottom, top + height)
    }
    return frames
  }
}

/// The columns themselves.
private struct ColumnLines: View {
  let scale: CGFloat
  @Environment(\.tintColor) private var tint

  var body: some View {
    GeometryReader { geometry in
      let step = DS.Grid.fitting(geometry.size.width, scale: scale)
      HStack(spacing: step.gutter) {
        ForEach(0..<step.columns, id: \.self) { _ in
          Rectangle().fill(tint.opacity(0.12))
        }
      }
    }
    .accessibilityHidden(true)
  }
}

#Preview {
  @Previewable @State var showsColumns = true

  ScrollView {
    ColumnGrid(showsColumns: showsColumns) {
      Text("Essay").font(DS.Fonts.label).onGrid(.label)
      Text("Time is the fifth ingredient").font(DS.Fonts.display)
        .onGrid(span: GridColumns(4, 8, 9), from: GridColumns(1, 1, 4))
      Text("Written in a cold kitchen, with a dough that took all night.").font(DS.Fonts.small)
        .onGrid(.note, from: 1)
      Text("A dough that is hurried tastes of flour. Left alone in a cool place, the same dough tastes of something.")
        .onGrid(.reading, from: GridColumns(1, 1, 4))
      Text("Flour").font(DS.Fonts.heading).onGrid(.label, from: 1)
      ForEach(["Water", "Starter", "Salt"], id: \.self) { name in
        Text(name).font(DS.Fonts.heading).onGrid(.label)
      }
      Toggle("Columns", isOn: $showsColumns)
    }
    .scenePadding(.horizontal)
  }
  .background(DS.Colors.ground)
  .tintColor(.blue)
}
