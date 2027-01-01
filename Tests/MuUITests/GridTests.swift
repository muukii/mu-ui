import SwiftUI
import Testing

@testable import MuUI

struct GridTests {
  @Test("The room decides the columns, and larger text takes some of it", arguments: [
    (370, 1, 4), // an iPhone
    (370, 1.35, 4),
    (370, 1.65, 1), // the same with an accessibility text size
    (560, 1, 8),
    (790, 1, 12), // an iPad upright
    (790, 1.5, 4),
    (1150, 1, 12),
    (1150, 1.65, 8),
  ] as [(CGFloat, CGFloat, Int)])
  func steps(width: CGFloat, scale: CGFloat, columns: Int) {
    #expect(DS.Grid.fitting(width, scale: scale).columns == columns)
  }

  @Test("Fields begin at the same place on every step")
  func fields() {
    for step in DS.Grid.allCases.dropFirst() {
      #expect(step.columns.isMultiple(of: 4))
      #expect(step.gutter * 2 == step.margin)
    }
  }

  @Test("Things lie in the order they are given, and begin a new row when there is no room")
  func slots() {
    let places = [
      ColumnPlace(span: GridCell.label.span, start: nil),
      ColumnPlace(span: GridColumns(4, 8, 9), start: GridColumns(1, 1, 4)),
      ColumnPlace(span: GridCell.note.span, start: 1),
      ColumnPlace(span: GridCell.reading.span, start: GridColumns(1, 1, 4)),
      ColumnPlace(span: GridCell.label.span, start: nil),
      ColumnPlace(span: GridCell.label.span, start: nil),
    ]
    #expect(ColumnLayout.slots(for: places, on: .expanded) == [
      .init(row: 0, column: 0, span: 3), .init(row: 0, column: 3, span: 9),
      .init(row: 1, column: 0, span: 3), .init(row: 1, column: 3, span: 6),
      .init(row: 1, column: 9, span: 3), .init(row: 2, column: 0, span: 3),
    ])
    #expect(ColumnLayout.slots(for: places, on: .compact) == [
      .init(row: 0, column: 0, span: 2), .init(row: 1, column: 0, span: 4),
      .init(row: 2, column: 0, span: 4), .init(row: 3, column: 0, span: 4),
      .init(row: 4, column: 0, span: 2), .init(row: 4, column: 2, span: 2),
    ])
    #expect(ColumnLayout.slots(for: places, on: .single).map(\.row) == Array(0..<6))
  }
}
