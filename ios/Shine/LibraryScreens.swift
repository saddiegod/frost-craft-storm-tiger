import SwiftUI

struct TrackActions {
    let lyrics: (Track) -> Void
    let delete: (Track) -> Void
}

extension View {
    func shineList() -> some View {
        scrollContentBackground(.hidden)
            .background(ShineTheme.background.ignoresSafeArea())
            .listRowSeparatorTint(.white.opacity(0.10))
    }
}

struct Cover: View {
    let image: UIImage?
    var prominent = false

    var body: some View {
        GeometryReader { geometry in
            ZStack {
                if let image {
                    Image(uiImage: image)
                        .resizable()
                        .scaledToFill()
                } else {
                    LinearGradient(colors: [Color(red: 0.47, green: 0.20, blue: 0.14), ShineTheme.surface],
                                   startPoint: .topLeading, endPoint: .bottomTrailing)
                    Image(systemName: "waveform")
                        .font(.system(size: max(14, geometry.size.width * 0.27), weight: .light))
                        .foregroundStyle(ShineTheme.accent)
                }
            }
            .frame(width: geometry.size.width, height: geometry.size.height)
            .clipped()
        }
        .clipShape(.rect(cornerRadius: prominent ? 20 : 8))
        .accessibilityHidden(true)
    }
}

struct LibraryScreen: View {
    @EnvironmentObject private var library: MusicLibrary
    @State private var category = LibraryCategory.songs
    let actions: TrackActions
    let importMusic: () -> Void

    var body: some View {
        List {
            Section {
                if let progress = library.progress {
                    ProgressView(progress).accessibilityLabel(progress)
                } else {
                    Button(action: importMusic) {
                        Label("Importar desde Archivos", systemImage: "plus")
                            .font(.headline)
                    }
                }
            } header: {
                Text("SHINE MUSIC").font(.caption.bold()).tracking(3).foregroundStyle(ShineTheme.accent)
            }
            .listRowBackground(ShineTheme.surface)

            if library.catalog.tracks.isEmpty {
                ContentUnavailableView(
                    "Tu biblioteca está vacía",
                    systemImage: "waveform",
                    description: Text("Importa tus canciones para escucharlas sin conexión.")
                )
                .listRowBackground(ShineTheme.background)
            } else {
                Section {
                    Picker("Organizar biblioteca", selection: $category) {
                        ForEach(LibraryCategory.allCases) { Text($0.rawValue).tag($0) }
                    }
                }
                .listRowBackground(ShineTheme.surface)

                let tracks = sortedTracks(library.catalog.tracks)
                if category == .songs {
                    Section("Canciones · \(tracks.count)") {
                        TrackRows(tracks: tracks, actions: actions)
                    }
                    .listRowBackground(ShineTheme.surface)
                } else {
                    let groups = category.groups(tracks)
                    Section(category.rawValue) {
                        ForEach(groups.keys.sorted { $0.localizedStandardCompare($1) == .orderedAscending }, id: \.self) { label in
                            let collection = groups[label, default: []]
                            NavigationLink {
                                CollectionScreen(title: label, tracks: collection, actions: actions)
                            } label: {
                                HStack(spacing: 12) {
                                    Image(systemName: category.icon).foregroundStyle(ShineTheme.accent)
                                    Text(label)
                                    Spacer()
                                    Text(collection.count, format: .number)
                                        .monospacedDigit().foregroundStyle(.secondary)
                                }
                            }
                        }
                    }
                    .listRowBackground(ShineTheme.surface)
                }
            }
        }
        .shineList()
    }
}

private enum LibraryCategory: String, CaseIterable, Identifiable {
    case songs = "Canciones", artists = "Artistas", albums = "Álbumes", genres = "Géneros"
    var id: Self { self }

    var icon: String {
        switch self {
        case .songs: return "music.note"
        case .artists: return "person.crop.circle"
        case .albums: return "square.stack"
        case .genres: return "waveform"
        }
    }

    func groups(_ tracks: [Track]) -> [String: [Track]] {
        Dictionary(grouping: tracks) { track in
            switch self {
            case .songs: return track.title
            case .artists: return track.displayedArtist
            case .albums:
                guard !track.album.isEmpty else { return "Sin álbum" }
                return track.artist.isEmpty ? track.album : "\(track.album) · \(track.artist)"
            case .genres: return track.genre.isEmpty ? "Sin género" : track.genre
            }
        }
    }
}

func sortedTracks(_ tracks: [Track]) -> [Track] {
    tracks.sorted {
        let title = $0.title.localizedStandardCompare($1.title)
        if title != .orderedSame { return title == .orderedAscending }
        return $0.displayedArtist.localizedStandardCompare($1.displayedArtist) == .orderedAscending
    }
}

struct TrackRows: View {
    @EnvironmentObject private var library: MusicLibrary
    @EnvironmentObject private var player: MusicPlayer
    let tracks: [Track]
    let actions: TrackActions

    var body: some View {
        ForEach(tracks) { track in
            if library.track(track.id) != nil {
                TrackRow(track: track, actions: actions) {
                    player.start(tracks.map(\.id), at: track.id)
                }
            }
        }
    }
}

struct TrackRow: View {
    @EnvironmentObject private var library: MusicLibrary
    @EnvironmentObject private var player: MusicPlayer
    let track: Track
    let actions: TrackActions
    let play: () -> Void

    var body: some View {
        HStack(spacing: 6) {
            Button(action: play) {
                HStack(spacing: 11) {
                    Cover(image: library.cover(track.id)).frame(width: 48, height: 48)
                    VStack(alignment: .leading, spacing: 3) {
                        Text(track.title)
                            .font(.subheadline.weight(.semibold))
                            .foregroundStyle(player.currentTrack?.id == track.id ? ShineTheme.accent : .primary)
                        Text(track.displayedArtist).font(.caption).foregroundStyle(.secondary)
                    }
                    .lineLimit(2)
                    Spacer(minLength: 4)
                    if library.catalog.favorites.contains(track.id) {
                        Image(systemName: "heart.fill")
                            .font(.caption)
                            .foregroundStyle(ShineTheme.accent)
                            .accessibilityLabel("Favorita")
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            Menu {
                Button { library.toggleFavorite(track.id) } label: {
                    Label(library.catalog.favorites.contains(track.id) ? "Quitar de favoritas" : "Añadir a favoritas", systemImage: "heart")
                }
                Button { player.enqueue(track.id, next: true) } label: {
                    Label("Reproducir a continuación", systemImage: "text.line.first.and.arrowtriangle.forward")
                }
                .disabled(player.currentTrack?.id == track.id)
                Button { player.enqueue(track.id, next: false) } label: {
                    Label("Añadir al final de la cola", systemImage: "text.append")
                }
                .disabled(player.currentTrack?.id == track.id)
                if !library.catalog.playlists.isEmpty {
                    Menu("Añadir a playlist", systemImage: "music.note.list") {
                        ForEach(library.catalog.playlists) { playlist in
                            Button(playlist.name) {
                                library.editPlaylist(playlist.id) { $0.append(track.id) }
                            }
                            .disabled(playlist.tracks.contains(track.id))
                        }
                    }
                }
                Button { actions.lyrics(track) } label: {
                    Label(track.hasLyrics ? "Cambiar letra LRC" : "Vincular letra LRC", systemImage: "quote.bubble")
                }
                .disabled(library.progress != nil)
                Button(role: .destructive) { actions.delete(track) } label: {
                    Label("Eliminar canción", systemImage: "trash")
                }
                .disabled(library.progress != nil)
            } label: {
                Image(systemName: "ellipsis")
                    .font(.body.weight(.semibold))
                    .foregroundStyle(.secondary)
                    .frame(width: 44, height: 44)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Opciones de \(track.title)")
        }
        .padding(.vertical, 3)
    }
}

struct CollectionScreen: View {
    @EnvironmentObject private var library: MusicLibrary
    @EnvironmentObject private var player: MusicPlayer
    let title: String
    let tracks: [Track]
    let actions: TrackActions

    private var available: [Track] { tracks.compactMap { library.track($0.id) } }

    var body: some View {
        let collection = available
        List {
            if let first = collection.first {
                Section {
                    Button { player.start(collection.map(\.id), at: first.id) } label: {
                        Label("Reproducir", systemImage: "play.fill")
                    }
                }
                Section {
                    TrackRows(tracks: collection, actions: actions)
                }
            } else {
                ContentUnavailableView("Sin canciones", systemImage: "music.note")
            }
        }
        .shineList()
        .navigationTitle(title)
        .navigationBarTitleDisplayMode(.inline)
    }
}

struct SearchScreen: View {
    @EnvironmentObject private var library: MusicLibrary
    @State private var query = ""
    let actions: TrackActions

    var body: some View {
        let terms = query.trimmingCharacters(in: .whitespacesAndNewlines)
        let results = terms.isEmpty ? [] : sortedTracks(library.catalog.tracks.filter { $0.matches(terms) })
        List {
            if terms.isEmpty {
                ContentUnavailableView("Encuentra tu música", systemImage: "magnifyingglass",
                                       description: Text("Busca por canción, artista, álbum o género."))
                    .listRowBackground(ShineTheme.background)
            } else if results.isEmpty {
                ContentUnavailableView.search(text: terms).listRowBackground(ShineTheme.background)
            } else {
                Section("Resultados · \(results.count)") { TrackRows(tracks: results, actions: actions) }
                    .listRowBackground(ShineTheme.surface)
            }
        }
        .shineList()
        .searchable(text: $query, placement: .navigationBarDrawer(displayMode: .always), prompt: "Buscar en la biblioteca")
    }
}
