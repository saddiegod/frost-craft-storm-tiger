// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "ShineCore",
    platforms: [.iOS(.v17), .macOS(.v13)],
    targets: [
        .target(name: "ShineCore", path: "Shine/Core"),
        .testTarget(name: "CoreTests", dependencies: ["ShineCore"], path: "Tests/CoreTests")
    ]
)
