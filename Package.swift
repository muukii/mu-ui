// swift-tools-version: 6.0
import PackageDescription

let package = Package(
  name: "mu-ui",
  platforms: [.iOS(.v17), .macOS(.v14)],
  products: [
    .library(name: "MuUI", targets: ["MuUI"])
  ],
  targets: [
    .target(name: "MuUI"),
    // How to use the system's own parts next to MuUI. Built with the package, never shipped with it.
    .target(name: "MuUIExamples", dependencies: ["MuUI"], path: "Examples"),
    // An app with every part in it, for the simulator and for screenshots.
    .executableTarget(name: "MuUIGallery", dependencies: ["MuUI"], path: "Gallery"),
    .testTarget(name: "MuUITests", dependencies: ["MuUI"]),
  ]
)
