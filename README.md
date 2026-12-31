# Jurnal Meditații — Math Tutoring Journal

*English · [Română](README.ro.md)*

AI written with Claude-Code

A journal for math tutors: keep track of students and sessions, write notes with LaTeX formulas, build geometric constructions, explore trigonometry, and insert any math symbol in one click.

It runs in the browser and as a desktop app for Windows and Linux (built with [Tauri](https://tauri.app)). All data stays on your device.

> The interface is in **Romanian** (it was built for tutoring Romanian high-school math: Evaluare Națională, Bacalaureat). The math itself is universal.

## Download

Get the installer for your system from the [latest release](https://github.com/CristianVita/math-journal/releases/latest):

| System | File |
|---|---|
| Windows | `…_x64-setup.exe` (or the `.msi`) |
| Windows, no install | `…_x64-portable.exe` — just run it (needs WebView2, built into Windows 11 and updated Windows 10) |
| Linux, any distro | `….AppImage` (make it executable, then run it) |
| Ubuntu / Debian / Mint | `….deb` |
| Fedora / openSUSE | `….rpm` |

The Windows installer is not code-signed yet. If SmartScreen shows "Windows protected your PC", click **More info → Run anyway**.

## Features

**Journal**
- Students with grade, goal (national exams, olympiad…), contact and notes
- Dated sessions: duration, topics, a 1–5 rating, notes, homework (tick it off when done), attached drawings
- Payments: a price per session on the student, a sum and a "Paid" tick on each session, and the total still to be collected; "Încasări pe lună" shows each month's sessions, sums and who still has to pay
- Google Calendar: booking a session opens a new event already filled in; press Save there (no account is linked to the app)
- Homework photos: added from a file or pasted with Ctrl+V, kept in the backup; "Text din poză" helps have the text typed out by the free claude.ai chat and put into the homework box
- Worksheets used in a session are kept on the student (saved automatically when exported to PDF or Word); "Deschide" puts one back on the Worksheets page
- A new session shows the homework of the time before, to tick as done, partly done or not done; the message for the parent says how it turned out
- Worksheets: tick "✗ Greșit" on what the student got wrong, then "Fișă din greșeli" makes a new sheet with the same kinds of exercises and other numbers; "↩ Fișa de dinainte" goes back to the sheet it was made from
- Worksheets: at the end, on separate pages, either the full solutions, only the answers (built from the exercises on the sheet) or nothing
- Worksheets: "✍️ În Caiet" puts an exercise, with its formulas and figure, on an empty notebook page, to be solved there with the student; with the Cursor, drag the handle in its corner to make it larger or smaller
- Worksheets: a search box over the exercise types, and the types used lately at the top of the list
- A student can have several goals
- Message for the parent: ready to send after the last session (its day, topics, how it went, homework) or for a month, with the phrases you tick; copy and paste it
- Appointments: "Programează" sets a date and time; the next ones are listed above the students, and count only once held
- Markdown notes with formulas: `$...$` inline and `$$...$$` on their own line, rendered with KaTeX, with a live preview
- Per-student stats: number of sessions, hours, homework completion rate, average rating; filter sessions by topic
- Local autosave (IndexedDB) plus JSON backup and restore
- **Automatic backup** in the desktop app: choose a folder once (one synced with Google Drive or OneDrive, say) and the app puts a copy there by itself, daily, weekly or monthly, keeping the latest ones; in the browser, a reminder when the last backup is too old

**Coordinate plane** (“+ Plan cu axe” in the notebook: a page with axes that you move and zoom)
- Point, segment (with length), line, ray, circle, polygon, regular polygon with n sides
- **A row of figures**, as in the notebook: triangles, square, rectangle, parallelogram, rhombus, trapezoids (isosceles, any, right), kite, circle, drawn by dragging, with lettered corners (a circle's center is O, or O′ when O is taken). Dragging a corner keeps the figure of its kind: a trapezoid keeps its bases parallel and an isosceles one stays isosceles, a parallelogram stays a parallelogram, a square a square
- **Angle between two lines**, with its measure (degrees or radians), an automatic right-angle mark; for skew edges of a solid it is drawn at the end of one, with a dashed parallel to the other, never obtuse; measures at the same vertex keep clear of one another
- **Construct an angle** from three points (the second is the vertex), with the exact measure and the exact lengths of its sides typed in a dialog
- Circular **arcs and sectors**, with the degrees shown in steps of 1°; tick **Show measure** to keep them written on the plane
- Dialogs keep what you typed when a value is wrong, and say what to fix
- Draw a point, a line or a circle from its coordinates or equation: choose what to draw, then type it under an example (A(2, -3), y = 2x + 1, (x - 1)^2 + (y + 2)^2 = 9)
- Midpoint, intersection (also of polygon sides and solid edges), **perpendicular from a point to its foot** (with the distance, and a dashed extension when the foot falls beyond a segment), **perpendicular bisector**, parallel and perpendicular lines of a chosen length, **angle bisector** to the opposite side or of a chosen length
- Perpendicular and parallel lines show a **preview** before the click, and a click on a free spot creates the point
- New points **snap onto lines, circles and intersections**, with a preview before the click; snapped points stay on their line and slide along it
- **Select a whole figure** and move it, scale it or rotate it (around its centre or any vertex), by dragging handles or with exact values
- Constructions are dependent: move a point and everything built on it follows
- Text and LaTeX labels, freehand drawing (mouse or stylus), plot any function f(x)
- Grid, axes, snap to grid, zoom (mouse wheel), pan (hand tool, right-drag or Space-drag), undo/redo, PNG/SVG export
- Save the current notebook page (plane or sheet) straight into a journal session
- **Drawing instruments:** ruler, set square, protractor and compass, which dock onto each other to draw parallel lines; a straight line drawn along them becomes a real segment that the tools can build on
- Deleting a polygon also deletes the segments made from its sides; a vertex shared by several angles keeps its letter outside all of them

**3D solids** (on the plane and on the notebook’s sheets)
- Cube, cuboid, triangular, square and hexagonal prisms, cylinder, cone, sphere, regular tetrahedron, triangular, square and hexagonal pyramids, frustums of the three pyramids and of the cone, with their hidden edges dashed
- Real 3D models: **turn a solid in space** with the 3D handle or the sliders, and the hidden edges are worked out again; a button spins it by itself about its axis
- **Lettered corners** (ABCDA′B′C′D′, V, O, O′) to draw diagonals, radii and heights; new points snap onto edges and circles, and stay there when the solid moves or turns
- Midpoint, perpendicular, perpendicular bisector, parallel, angle bisector and angle between two lines work directly on edges, and are **computed on the body, not on the screen**: a right angle of a cube reads 90° from any direction, and lengths are the real ones
- **Skew lines are visible:** where two lines of a solid only seem to cross, the one behind is broken; lines that really meet stay whole
- **Segments dash themselves:** a diagonal, height or radius drawn on a solid is dashed while it runs through the inside or lies on a face turned away, and changes when the solid turns
- Hide the corners and letters of a solid or a figure drawn only as an illustration
- Deleting a solid also deletes what is drawn inside it (Ctrl+Z brings it back)
- **Glued solids**, like the ruler and the set square: drag a solid with its base next to a face of the same shape on another (a pyramid on a prism, a cone on a cylinder, a cube next to a cube) and it settles there by itself, sized to the face; then they move and turn together, and the hidden edges are worked out for the whole body
- **Any solid inside any other**, from the panel: where the textbook has an exact place it goes straight there (the inscribed or circumscribed sphere, a cone in a cylinder or a frustum of a cone, a pyramid in a prism or a frustum, a cylinder in a regular prism, a prism in a cylinder); otherwise it starts half as big in the middle, and two sliders set its size and height; "Potrivește" puts it back in an exact place
- **Cut any solid with a plane parallel to its base**: a slider or the buttons 1/2, 1/3, 2/3, 1/4, 3/4 choose the height, and the corners of the section get letters (A′B′C′… or A″B″C″…, O′) to build on; the cut stays when the solid turns

**Notebook**
- Free writing with a pen, highlighter or eraser, using a mouse, a stylus or a finger; typed text; pages and several kinds of paper
- The **eraser rubs out only what it passes over**, like a real one
- **Select handwriting with a rectangle and drag it anywhere** (the Cursor; Delete removes it), or grab a figure, a line or a text and drag it directly; a plane page moves with "Mută planul"
- Lines drawn with the ruler, set square or protractor work with the construction tools (midpoint, perpendicular, parallel, bisector, intersection, angle between two lines)
- The size of the point letters is yours to choose, from small to very large
- A row of figures (segment, triangles, quadrilaterals, kite, circle, ellipse) with lettered corners that tools can build on; type the data of the problem (sides, height, an angle) and the figure takes its shape, in the same place on the page
- A row of constructions: all the tools of the plane, separately on each page
- **Colours from the keyboard** (top row or numeric keypad): 1–4 the colours of the pen (or of the tool in hand), Shift + 1–4 the highlighter, 1–8 the colours of the constructions, X back to the colour before
- **Equation tool** (key Q): type an equation (or just an expression, such as sqrt6, which is only laid out; Enter puts it on the page, Shift+Enter starts a new line), then drag a term over the equals sign and the next line shows it moved with the opposite operation (a term changes its sign, a factor becomes a denominator, a denominator a factor); the dragged term leaves a gap and shows its new operation as it goes. Works with powers, brackets, fractions and radicals (typed √2, sqrt(2), sqrt2 or rad2). Dragging the exponent of a power alone on its side puts the other side under a root of the same order, with ± for an even one: x² = 9 gives x = ±√9
- The drawing instruments, which lie over the constructions, and the 3D solids, which **turn in space** as on the plane
- **Smooth zoom** from 50% to 300%: mouse wheel or touchpad, Ctrl with + or -, Ctrl+0 to reset, or the buttons. Zoomed out, the page grows to fill the window, and what is written there stays within reach at 100%
- Export to PDF, Word or PNG
- **⧉ New window:** open a second window of the app (on a second screen, say); the notebook there is a separate one, so each screen has its own pages, while the other pages share their data
- **☾ Dark mode:** a button at the right of the top bar; the worksheet paper and the figures turn light on dark on screen, while the printed PDF and Word copies stay white. The notebook stays white, so the ink colours are the same on a shared screen, and the letters of the points, the measures and the tool hints on them stay dark and readable
- **Icon in the notification area** (Windows): a left click brings the app back; the right-click menu shows it, hides its windows or closes it at once, saving everything first (the X button still asks)
- A click on the letter of a point renames it, whatever tool is in hand (not Delete or the eraser), in the notebook and on the coordinate plane
- Equations: drag a term of the numerator under the fraction bar and the fraction is split into fractions with the same denominator

**Worksheets** (grades V–VIII, up to the national exam)
- Exercises made by the app, by grade, type and level (easy, medium, hard), each with its worked solution in Romanian: order of operations, powers, fractions, decimals, percentages, proportions, integers, radicals, linear equations and inequalities, systems, factoring, quadratic equations by factoring; angles, rectangles, Pythagoras, areas of quadrilaterals, Thales and similarity, trigonometric ratios in a right triangle, areas and volumes of solids, distances and angles in space (the theorem of the three perpendiculars, dihedral angles), frustums, the sphere and sections parallel to the base
- **Grades V–VII in full:** division with remainder, divisibility, the bases 10 and 2, perfect squares, comparing powers, the methods of grade V word problems (reduction to the unit, comparison, the figurative method, working backwards, the false hypothesis); sets, gcd and lcm, ratios and probabilities, equations in ℤ and ℚ, the triangle, parallel lines and the circle; real numbers, short multiplication formulas, quadrilaterals, the circle and regular polygons, metric relations in the right triangle. Grades V and VII also follow a workbook lesson by lesson (grade VII: real numbers, linear equations and systems, data, quadrilaterals and areas, the circle, similar triangles, metric relations in the right triangle), its levels by the workbook's stars; the proofs of the workbook come as exercises with numbers
- **Grade V from three workbooks**, chapter by chapter (decimals, fractions, units of measure, perimeters, areas and volumes, lines and angles, recap tests), with **exercises that draw their own figure**: the number line, points on a line, angles with their measures, shaded parts of a figure, bar and pie charts, tables, counting segments, triangles and squares
- **Grade VIII algebra from a workbook**, lesson by lesson: sets and intervals, inequations, calculation with letters, short multiplication formulas, factoring, algebraic fractions, equations of the second degree, functions (with diagrams, tables and graphs), statistics; and **20 chapter tests** made as worksheets, with new numbers every time
- **Grade VIII geometry tests from the same workbook**: **20 more chapter tests** (solids, parallel and perpendicular lines and planes, angles and distances in space, prisms, pyramids and frustums, the cylinder, the cone and the sphere). The figures use textbook-style hexagonal bases and show shallow pyramids taller for clarity. Selected exercises reserve auxiliary constructions for the worked solution. Figures take their angles, radii and vertex names from the statement (a pyramid SABC is drawn with S at the top). More exercises for lessons 5.1 and 5.5–5.8 (axioms, positions and angles in the cube, the tetrahedron, parallel lines and planes)
- **Grade VIII, part I of a second workbook (Clubul matematicienilor), complete:** algebra (intervals and inequations, real numbers, short multiplication formulas, factoring, algebraic fractions), solid geometry (lines and planes, parallelism, perpendicularity, projections, angles, the theorem of the three perpendiculars, sections and frustums, with figures where the book has them), the chapter tests and the contest problems: about 1,000 new patterns, with a new type for each geometry lesson
- **Part II of the same workbook, complete:** algebra (equations of the second degree, functions, the linear function, statistics), solid geometry (areas and volumes of prisms, pyramids, frustums, the cylinder, the cone and the sphere), the chapter tests, portfolio sheets, summative variants and contest problems: about 600 new patterns
- **Grade VII algebra from a second workbook (Mate 2000+ Consolidare), chapter I (square roots and real numbers)**: about 330 more patterns added to the existing lesson kinds, by the stars of the book (understanding, application, deepening, Supermate), with the tests and the olympiad problems
- **Grade VII geometry and part II from the same workbook (Mate 2000+ Consolidare):** more patterns for geometry and for part II (equations, systems, word problems, coordinates, statistics, geometry and tests), added to the existing lesson kinds
- **Grade VI from the Mate 2000+ Consolidare workbook** (part I, algebra): sets, divisibility (a new kind: prime numbers, the number of divisors, the properties of divisibility; g.c.d. and l.c.m.), ratios and proportions (ratios, alloy titles, concentrations, map scales; percents, VAT, interest, successive price changes; proportions, derived proportions, rows of equal ratios), proportionality and data (directly and inversely proportional quantities, the rule of three, probabilities; a new kind for organising data, with tables, bar, line and pie charts and histograms drawn from the statement), about 230 new exercise forms, with levels taken from the workbook's stars
- **Grade VI geometry from the same workbook** (part I): angles (adjacent, complementary and supplementary angles, angles around a point, bisectors), parallel lines cut by a secant, perpendicular lines, the distance from a point to a line, the perpendicular bisector and symmetry, the circle (central angles, arcs, the relative positions of a line and a circle and of two circles), plus the review tests and the school olympiad problems that can be rewritten with other numbers; about 135 new exercise forms, most with a figure drawn from the statement; the letter O of the angle figures never sits on a line
- **Grade VI, part II of the same workbook**: integers (order, the number line, operations, powers, equations and inequations, with the steps written out) and rational numbers (fractions, decimals and periodic decimals, operations, equations), about 165 new exercise forms; the triangle (perimeter, angles, the exterior angle, inequalities, bisectors, altitudes and medians, congruent triangles, right triangles, the isosceles and the equilateral triangle, the 30° theorem, the median to the hypotenuse, Pythagoras' theorem), about 100 new forms with whole-number lengths, plus the chapter's contest problems as proofs at the contest level (with new letters each time), the final review themes and the final tests (about 45 forms spread over the existing kinds)
- **National exam models** (page "Modele E.N."): **116 complete tests from four books**, among them the whole Paralela 45 collection (85 tests), grouped by book in folding lists, each test a numbered square (green when the chosen student has solved it); every figure is drawn, with letters that keep clear of the lines and indices written small (A₁), and the book's answer key (checked; the book's few mistakes are corrected and noted), printable with the key; and a **generated model**, a new test of 18 exercises at every press, from the books, from the app's own kinds or mixed (the app's exercises in subjects I and II get four answers a–d where the answer is one number), without the book exercises the chosen student has already had, with the key
- **Baccalaureate, profile M1** (grades IX–XII): subject I (progressions, the quadratic function, trigonometry, logarithms and complex numbers, equations, combinatorics, analytic geometry) and subject II (matrices, determinants and linear systems by Cramer's rule; laws of composition: neutral and symmetric elements, equations; polynomials: the remainder theorem, Horner's scheme, Viète's relations)
- Several patterns at every level; the hard level of grades VII–VIII follows the national exam (multi-step problems, after real recap tests and mock exams)
- A **contest** level for every grade, after local and county olympiad problems: Gauss sums, remainders, divisibility, telescoping sums, irreducible fractions, double radicals, equations in whole numbers, minimums by squares, inequalities, the linear function
- Up to 100 exercises at once, with **none repeated on a sheet**; a pattern comes back only after all the others of the grade and level have been used
- A bank of your own exercises, with formulas, to reuse with any student
- **Exercises from a photo of a workbook**, through the free claude.ai chat: copy the instructions, give them to the chat with the photo (one click on "claude.ai" opens it in the browser), paste its answer; the exercises open in a wide window to be checked against the photo, then go on the sheet
- **Fix an exercise on the sheet without LaTeX** (✎ Modifică): the text is edited as text, each formula in a formula box typed as on a calculator, with a row of symbols for sets and geometry (∈ ∪ ℕ ℝ △ ∢ ∥ ⊥ ≡ …); the LaTeX code stays one click away
- **Formula to LaTeX** (page "Simboluri"): type a formula as on a calculator; "Copiază" gives it with its dollar signs, ready to paste into the notes or the homework
- Swap an exercise for another of the same kind, reorder, keep it in the bank
- A sheet on one chapter (such as radicals, or problems with real-life situations) keeps to its subject, with exercises from the books and new ones
- The parts of an exercise (a), b), c)…) are written one under another
- Fractions in a line of text are written large, as in the books; when a formula breaks at the end of a line, the sign of the operation is written again on the next one
- Printed as PDF or Word on A4 pages: title, the student's name (or a blank line) and the date, room to work under each exercise, and the solutions on separate pages

**Trigonometry**
- Interactive unit circle: sin, cos, tan, cot with exact values at the special angles
- Plots of `A·f(Bx + C) + D` for sin, cos, tan, cot, **inverse trigonometric** (arcsin, arccos, arctan, arccot) and **hyperbolic** functions (sinh, cosh, tanh, coth), with period / domain and range and their asymptotes
- Solve any triangle (SSS, SAS, ASA, AAS, and SSA including the ambiguous case): area, perimeter, circumradius, inradius, heights, **angle bisectors and medians**; open the result in the notebook
- Degrees ↔ radians converter, table of special values, identities (reduction, sum and difference, double angle, sum-to-product, equations, triangle formulas)

**Calculus calculator**
- **Visual formula editor** ([MathLive](https://mathlive.io)): typing `/` draws a real fraction bar, `^` moves into the exponent, and touch screens get a math keyboard; a plain-text mode is one click away
- **Derivatives, step by step:** every rule applied (sum, product, quotient, chain rule, powers, exponentials, logs, trig and inverse trig), each shown with the general formula, the raw result and the simplified one; higher-order derivatives; works offline
- **Integrals, step by step**, powered by [SymPy](https://www.sympy.org) running in the browser via [Pyodide](https://pyodide.org): substitution, integration by parts (including the cyclic case), partial fractions, trig substitution, table integrals — explained in Romanian, with `ln|u|` as taught in school
- Definite and improper integrals, with divergence detection (e.g. `∫₋₁² dx/x²` diverges because of x = 0) and an independent numeric check (Simpson's rule)
- Recognises non-elementary antiderivatives (e.g. `e^(x²)` → erfi) and proves non-elementarity with the Risch algorithm when possible
- **Check a student's answer:** type the derivative or antiderivative the student found; it is compared with the correct one (for integrals: its derivative must give back f, so the constant does not matter)
- Add the result and the steps to a session's notes in one click

The SymPy engine (~15–20 MB) is downloaded the first time the integral tab is opened, then cached.

**Symbols**
- Full Greek alphabet (lower and upper case), every kind of integral (single, double, triple, line, surface, closed, definite, improper, by parts), calculus, trigonometry, operators, relations, sets and logic, geometry and vectors, arrows, matrices and systems
- Search by name; one click inserts the symbol at the cursor in the active note

## Run from source

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

> On Windows, if PowerShell refuses to run `npm` ("running scripts is disabled"), use `npm.cmd` instead.

Automated tests (the 3D solids: corners, hidden edges, real lengths and angles, skew lines):

```bash
npm test
```

Static web build (output in `dist/`):

```bash
npm run build
```

## Desktop app (Windows / Linux)

The desktop app is the same code in a native window, via [Tauri 2](https://tauri.app). Data is stored locally in the app's profile, and backups and PNG/SVG exports open the system "Save as" dialog.

Requirements: [Rust](https://rustup.rs), and on Linux `libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf`.

```bash
npm run tauri dev                      # desktop window with live reload
npm run tauri build                    # installer for the current OS
npm run tauri build -- --bundles nsis  # Windows .exe installer only
```

Installers are written to `src-tauri/target/release/bundle/`.

> On Windows, keep the project outside folders guarded by Defender's *Controlled folder access* (Documents, Desktop…), e.g. in `C:\dev`. Otherwise the Rust build gets blocked.

## Automated publishing (GitHub Actions)

- **Web:** `.github/workflows/pages.yml` deploys the site to GitHub Pages on every push to `main`. Enable it once under *Settings → Pages → Source: GitHub Actions*.
- **Desktop:** `.github/workflows/release.yml` builds the Windows and Linux installers for every `v*` tag:

```bash
git tag v0.1.0
git push origin v0.1.0
```

The installers are attached to a *draft* release on GitHub. Review it, then publish it.

## Project structure

```
src/
  App.tsx              navigation: Journal, Notebook, Trigonometry, Calculator, Symbols
  db.ts                local database (Dexie / IndexedDB), backup
  journal/             students, session list, session editor
  geometry/            scene model, construction engine, interactive board
  notebook/            notebook page, drawing instruments, figures, 3D solids
  export/              PDF, Word and image export
  trig/                unit circle, plots, triangle solver, formulas
  calculus/            derivative engine, SymPy worker (integrals), step explanations, calculator page
  symbols/             symbol list, palette, insert-at-cursor
  components/          Markdown + LaTeX rendering, dialogs
  platform.ts          web vs. desktop differences (saving files)
src-tauri/             desktop app (Tauri): config, icons, permissions
```
