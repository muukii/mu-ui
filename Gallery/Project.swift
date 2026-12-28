import ProjectDescription

let project = Project(
  name: "MuUIGallery",
  packages: [.local(path: "..")],
  targets: [
    .target(
      name: "MuUIGallery",
      destinations: [.iPhone, .iPad],
      product: .app,
      bundleId: "app.muukii.mu-ui.gallery",
      deploymentTargets: .iOS("17.0"),
      infoPlist: .extendingDefault(with: [
        "CFBundleDisplayName": "MuUI Gallery",
        "UILaunchScreen": [:],
        "UIApplicationSceneManifest": ["UIApplicationSupportsMultipleScenes": false],
      ]),
      sources: ["GalleryApp.swift", "Views/**", "../Examples/*.swift"],
      resources: ["Assets.xcassets", .folderReference(path: "../Examples")],
      dependencies: [.package(product: "MuUI")],
      settings: .settings(base: [
        "SWIFT_VERSION": "6.0",
        "ASSETCATALOG_COMPILER_APPICON_NAME": "AppIcon",
        "ASSETCATALOG_COMPILER_GLOBAL_ACCENT_COLOR_NAME": "",
      ])
    ),
    .target(
      name: "MuUIGalleryTests",
      destinations: [.iPhone, .iPad],
      product: .unitTests,
      bundleId: "app.muukii.mu-ui.gallery.tests",
      deploymentTargets: .iOS("17.0"),
      infoPlist: .default,
      sources: ["Tests/**"],
      dependencies: [.target(name: "MuUIGallery")],
      settings: .settings(base: ["SWIFT_VERSION": "6.0"])
    ),
  ]
)
