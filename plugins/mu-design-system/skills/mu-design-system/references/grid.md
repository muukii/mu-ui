<!-- Made from the page. Do not edit here. -->

# Grid

The columns a page stands on. It is not a part: parts, words and pictures lie on it, and that is why they belong together.

## Columns

Four fields at every width. What changes is how finely they are divided. The gutter is half the margin, and 32 pt lie between one row of things and the next.

| Step | From | Columns | One field | Margin | Gutter | Usually |
| --- | --- | --- | --- | --- | --- | --- |
| single | 0 | 1 | The whole width | 16 pt | 8 pt | A phone with very large text |
| compact | 288 pt | 4 | 1 column | 16 pt | 8 pt | A phone |
| medium | 600 pt | 8 | 2 columns | 24 pt | 12 pt | A tablet, half a window |
| expanded | 840 pt | 12 | 3 columns | 32 pt | 16 pt | A desktop, a wide tablet |

## What takes how much

Say what a thing is, and it knows its columns. Set another number where the page needs one. A title that begins at the second field takes nine.

| Meaning | What it is | compact, of 4 | medium, of 8 | expanded, of 12 |
| --- | --- | --- | --- | --- |
| title | The one large thing. What it leaves free stays free | 4 | 8 | 12 |
| reading | Text that is read from start to end, 45 to 80 letters to a line | 4 | 6 | 6 |
| picture | Something to look at | 4 | 4 | 6 |
| note | A few lines of small text | 4 | 4 | 3 |
| label | A name, a date, a figure: a line or two | 2 | 2 | 3 |

## Placing things

- **Begin at a field:** There are always 4 fields. What begins at one of them keeps its place when the columns change from 12 to 8 to 4. Only a label may begin between two fields.
- **Line up what is seen:** Words line up by their words, a button with a face by its face, a picture by its edge. The first letter of a large title is moved onto the line, because its own room would hold it back.
- **Capitals meet in a row:** Large and small words begin at the height of their capitals, level with the top of a picture. On a sheet the last line can stand on the same line as a picture's lower edge.
- **Two sizes, far apart:** One thing is large, everything else is small. On a sheet the large one is cover, at least four times the small text. A size in between makes both look like a mistake.
- **Leave a field free:** At least one of the four stays empty beside or under the large thing. Room is part of the arrangement, not what is left of it.
- **One thing in tintColor:** A face or a picture. Words stay ink.
- **From the left, never justified:** Lines end where the words end. Stretched words tear holes into narrow columns.
- **The order is the order of reading:** First the label, then what it names. Each thing takes the next free columns, and what should begin a new row begins at column 1. A phone shows the same order, one under the other.
- **Inside a part, the part decides:** A button, a card or a dialog takes columns as a whole. What is in it follows its own rules, and its corners stay concentric.

## When the room changes

- **Less room:** 12 columns become 8, then 4. The fields stay. A note of one field takes two, then all four; labels stand in pairs on a phone.
- **Larger text:** The room is counted in the reader's text size. At 150% a window of 1200 pt has room for 800: it takes 8 columns, and nothing gets narrower than it can be read.
- **Very large text on a phone:** One column. Everything takes the whole width, in the order it is read. The cover stops growing before a word breaks, other long words are hyphenated where the browser can. The room between rows grows with the text.
- **A sheet with too many words:** It grows taller. Nothing is cut off, and nothing gets smaller to fit.
- **More room than it needs:** From 1184 pt on the columns stop growing and the margins take the rest. A sheet fills the room it is given.
- **Part of a page:** The columns follow the room the grid itself has, not the window. Beside a sidebar it takes the step that fits there.

## When to use it

### For

Pages that present or tell something, covers and sheets, a dashboard, and any screen where things of different widths stand beside each other.

### Not for

A list, a form, settings, one column of text. There the system's margin is enough. Equal things in rows are a plain grid of cards.

### Rows

Only for a sheet: a cover, a slide, a picture to share. On a page that scrolls, distances come from Spacing.

## On each platform

The columns are the same everywhere. The margin belongs to the platform.

| – | iOS | Android | Web |
| --- | --- | --- | --- |
| Margin | The system's: scenePadding, or the margins of the list or scroll view. The grid adds none | The screen's own, from Scaffold's padding and Material's margins for the window | Ours, in the table above |
| Steps | By the room the grid has, as Apple asks: not by device or orientation. compact is an iPhone, expanded a full iPad | Material's window size classes: compact, medium from 600 dp, expanded from 840 dp. The same numbers | The same, as container queries in rem |
| Columns and gutter | ColumnGrid, ours. For equal things in rows the system's LazyVGrid, for one row of them containerRelativeFrame | Compose's Grid with these columns and gaps, still experimental in 1.12. For equal things LazyVerticalGrid | Grid, ours, on CSS grid |
| Larger text | Dynamic Type, through ScaledMetric. At the accessibility sizes an iPhone has one column | sp. Divide the width by the font scale before choosing the step | rem |
| Right to left | Leading and trailing | start and end | The columns begin at the right. The first letter is not moved |
| Height of capitals | Not done: a row lines up by the top of its views | Not done | text-box. A browser without it lines up by the top of the lines |
| Rows | Not in the package. A sheet is a picture or a page | Rows of the same Grid | For a sheet only |

## Properties

Of the grid, and of each thing on it. A value per step is written [compact, medium, expanded]; one value alone holds for all three.

| Property | Controls | What it decides | Values | Starts as |
| --- | --- | --- | --- | --- |
| rows | Look | Equal rows for a sheet whose height is set, usually 8. None on a page that scrolls | A number | None |
| ratio | Look | The shape of a sheet. It grows taller when its words need it | Width / height, per step | None |
| lines | State | The columns can be seen, to check what stands on them | true, false | false |
| cells | Content | What lies on it, in the order it is read | [{ content, span, start, ... }, ...] | Needed |

| Of a cell | Controls | What it decides | Values | Starts as |
| --- | --- | --- | --- | --- |
| span | Look | How wide it is. Semantics.cell gives it from a meaning | Columns, per step | The whole width |
| start | Look | The column it begins at. None: the next free one | A column, per step | None |
| row | Look | On a sheet: the row it begins at | A row, per step | None |
| rows | Look | On a sheet: how many it takes | Rows, per step | 1 |
| align | Look | On a sheet: at the top of its rows or at the bottom | start or end, per step | start |
| hang | Look | For large words: the first letter itself meets the column, not the room beside it | true, false | false |
| content | Content | Words, an element, or several of them one under the other | An element | Needed |

## As read, and here

Measured on a sheet in the Swiss manner, 576 points wide. Its words, name and picture are not used.

| Part | As read | Here | Basis |
| --- | --- | --- | --- |
| Columns | 12, seen as four groups of three: words and the block begin at 1, 4, 7 and 10, one date at 5 | 12 in four fields | Measured |
| Margin | 2.3% of the width, 13 of 576 | 32 pt on a sheet of 1120, 2.9% | Near it, from Spacing |
| Gutter | 1.1%, about 6: half the margin | 16 pt: half the margin, at every step | Measured |
| Rows | The block takes two of eight, with the gutter between | 8 | Fits one block, so it is a guess |
| Sizes | Two, about twelve to one | Two: cover and small, up to nine to one | Chosen, so that small text can be read |
| Colour | One, for all words and the block | ink for words, tintColor for the picture | One thing in tintColor |
| Large title | Its first letter stands 5 in from the column | On the column | Chosen |
| Small text | Justified | From the left | Chosen |
| Block | Sharp corners | 14 pt, continuous | Corners |
| Medium, compact, one column | Not shown there | 8, 4 and 1 | Chosen. Where they begin is Material's |

## Code

- iOS, in the package: `assets/ios/ColumnGrid.swift`
- Web: `assets/web/grid/Grid.js`
- Web, how it is written: `assets/web/snippets/Grid.html`
- On the web it also needs the files every page needs, listed in `SKILL.md`, before its own
