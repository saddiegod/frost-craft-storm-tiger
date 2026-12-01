import SwiftUI
import UniformTypeIdentifiers

@main
struct ShineApp: App {
    @StateObject private var library: MusicLibrary
    @StateObject private var player: MusicPlayer

    init() {
        let support = URL.applicationSupportDirectory.appendingPathComponent("SHINE", isDirectory: true)
        let library = MusicLibrary(disk: LibraryDisk(root: support))
        _library = StateObject(wrappedValue: library)
        _player = StateObject(wrappedValue: MusicPlayer(library: library))
    }

    var body: some Scene {
        WindowGroup {
            RootScreen()
                .environmentObject(library)
                .environmentObject(player)
                .preferredColorScheme(.dark)
                .tint(ShineTheme.accent)
        }
    }
}

enum ShineTheme {
    static let accent = Color(red: 1, green: 0.55, blue: 0.29)
    static let background = Color(red: 0.065, green: 0.06, blue: 0.075)
    static let surface = Color(red: 0.115, green: 0.105, blue: 0.128)
}

enum ImportSelection {
    case music, lyrics(UUID)

    var types: [UTType] {
        // Some File Providers classify FLAC or LRC as generic data.
        switch self {
        case .music: return [.data]
        case .lyrics: return [.data]
        }
    }
}

private enum MainTab: String, CaseIterable {
    case library, search, playlists, settings

    var title: String {
        switch self {
        case .library: return "Biblioteca"
        case .search: return "Buscar"
        case .playlists: return "Playlists"
        case .settings: return "Ajustes"
        }
    }

    var icon: String {
        switch self {
        case .library: return "music.note.house"
        case .search: return "magnifyingglass"
        case .playlists: return "music.note.list"
        case .settings: return "gearshape"
        }
    }
}

struct RootScreen: View {
    @EnvironmentObject private var library: MusicLibrary
    @EnvironmentObject private var player: MusicPlayer
    @Environment(\.scenePhase) private var phase
    @State private var tab = MainTab.library
    @State private var showPlayer = false
    @State private var importing = false
    @State private var importSelection = ImportSelection.music
    @State private var deleteTrack: Track?

    var body: some View {
        Group {
            if library.ready {
                TabView(selection: $tab) {
                    ForEach(MainTab.allCases, id: \.self) { item in
                        NavigationStack {
                            screen(item)
                                .navigationTitle(item.title)
                                .toolbarBackground(ShineTheme.background, for: .navigationBar)
                        }
                        .safeAreaInset(edge: .bottom, spacing: 0) {
                            if player.currentTrack != nil { MiniPlayer { showPlayer = true } }
                        }
                        .tabItem { Label(item.title, systemImage: item.icon) }
                        .tag(item)
                    }
                }
            } else if let error = library.loadError {
                ContentUnavailableView {
                    Label("Biblioteca no disponible", systemImage: "externaldrive.badge.exclamationmark")
                } description: {
                    Text(error)
                } actions: {
                    Button("Reintentar", action: openLibrary).buttonStyle(.borderedProminent)
                }
            } else {
                ProgressView("Abriendo biblioteca…")
            }
        }
        .background(ShineTheme.background.ignoresSafeArea())
        .task { openLibrary() }
        .onChange(of: phase) { _, phase in player.sceneChanged(isBackgrounded: phase == .background) }
        .fullScreenCover(isPresented: $showPlayer) { FullPlayer().environmentObject(player.clock) }
        .fileImporter(isPresented: $importing, allowedContentTypes: importSelection.types,
                      allowsMultipleSelection: allowsMultiple) { result in
            let selection = importSelection
            switch result {
            case .success(let urls):
                Task {
                    switch selection {
                    case .music: await library.importBatch(urls)
                    case .lyrics(let id):
                        if let url = urls.first { await library.attachLyrics(url, to: id) }
                    }
                }
            case .failure(let error):
                if (error as? CocoaError)?.code != .userCancelled { library.notice = error.localizedDescription }
            }
        }
        .alert("SHINE Music", isPresented: Binding(
            get: { (library.notice != nil || player.error != nil) && !showPlayer && deleteTrack == nil },
            set: { if !$0 { library.notice = nil; player.error = nil } }
        )) {
            Button("Aceptar") { library.notice = nil; player.error = nil }
        } message: {
            Text([library.notice, player.error].compactMap { $0 }.joined(separator: "\n"))
        }
        .confirmationDialog("¿Eliminar de SHINE?", isPresented: Binding(
            get: { deleteTrack != nil }, set: { if !$0 { deleteTrack = nil } }
        ), presenting: deleteTrack) { track in
            Button("Eliminar «\(track.title)»", role: .destructive) {
                library.delete(track.id, afterCommit: player.libraryDidDeleteTrack)
                deleteTrack = nil
            }
            Button("Cancelar", role: .cancel) { deleteTrack = nil }
        } message: { _ in
            Text("La copia importada se elimina de la biblioteca, favoritos y playlists. El archivo original en Archivos se conserva.")
        }
    }

    private var allowsMultiple: Bool {
        if case .music = importSelection { return true }
        return false
    }

    @ViewBuilder
    private func screen(_ item: MainTab) -> some View {
        let actions = TrackActions(lyrics: { beginImport(.lyrics($0.id)) }, delete: { deleteTrack = $0 })
        switch item {
        case .library: LibraryScreen(actions: actions, importMusic: { beginImport(.music) })
        case .search: SearchScreen(actions: actions)
        case .playlists: PlaylistsScreen(actions: actions)
        case .settings: SettingsScreen(actions: actions, importMusic: { beginImport(.music) })
        }
    }

    private func openLibrary() {
        library.load()
        player.restore()
    }

    private func beginImport(_ selection: ImportSelection) {
        guard library.progress == nil else { return }
        importSelection = selection
        importing = true
    }
}
