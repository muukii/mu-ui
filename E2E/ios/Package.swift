// swift-tools-version: 6.0
import PackageDescription

let package = Package(
  name: "Parts",
  platforms: [.iOS(.v18)],
  dependencies: [.package(name: "mu-ui", path: "../..")],
  targets: [
    // The files under Examples are links to the ones of this repository, so the tests see what a reader copies.
    .executableTarget(name: "PartsApp", dependencies: [.product(name: "MuUI", package: "mu-ui")])
  ]
)
