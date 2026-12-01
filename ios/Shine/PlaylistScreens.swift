import SwiftUI

struct PlaylistsScreen: View {
    @EnvironmentObject private var library: MusicLibrary
    @State private var creating = false
    @State private var name = ""
    let actions: TrackActions

    var body: some View {
        let favorites = sortedTracks(library.catalog.favorites.compactMap { library.track($0) })
        List {
            Section {
                NavigationLink {
                    FavoritesScreen(actions: actions)
                } label: {
                    destination("Favoritas", icon: "heart.fill", count: favorites.count)
                }
            }
            .listRowBackground(ShineTheme.surface)

            Section("Tus playlists") {
                if library.catalog.playlists.isEmpty {
                    Text("Crea una playlist para agrupar tus canciones.").foregroundStyle(.secondary)
                }
                ForEach(library.catalog.playlists) { playlist in
                    NavigationLink {
                        PlaylistDetail(id: playlist.id, actions: actions)
                    } label: {
                        destination(playlist.name, icon: "music.note.list", count: playlist.tracks.count)
                    }
                }
                Button {
                    name = ""
                    creating = true
                } label: {
                    Label("Nueva playlist", systemImage: "plus")
                }
            }
            .listRowBackground(ShineTheme.surface)
        }
        .shineList()
        .alert("Nueva playlist", isPresented: $creating) {
            TextField("Nombre", text: $name)
            Button("Crear") { library.savePlaylist(name) }
                .disabled(name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
            Button("Cancelar", role: .cancel) {}
        }
    }

    private func destination(_ title: String, icon: String, count: Int) -> some View {
        HStack(spacing: 14) {
            Image(systemName: icon)
                .foregroundStyle(ShineTheme.accent)
                .frame(width: 44, height: 44)
                .background(ShineTheme.accent.opacity(0.12), in: .rect(cornerRadius: 10))
            Text(title).font(.headline)
            Spacer()
            Text(count, format: .number).monospacedDigit().foregroundStyle(.secondary)
        }
        .padding(.vertical, 4)
    }
}

private struct FavoritesScreen: View {
    @EnvironmentObject private var library: MusicLibrary
    let actions: TrackActions

    var body: some View {
        CollectionScreen(title: "Favoritas", tracks: sortedTracks(library.catalog.favorites.compactMap { library.track($0) }),
                         actions: actions)
    }
}

private struct PlaylistDetail: View {
    @EnvironmentObject private var library: MusicLibrary
    @EnvironmentObject private var player: MusicPlayer
    @Environment(\.dismiss) private var dismiss
    @State private var editing = false
    @State private var showAddSongs = false
    @State private var renaming = false
    @State private var deleting = false
    @State private var name = ""
    let id: UUID
    let actions: TrackActions

    private var playlist: Playlist? { library.catalog.playlists.first { $0.id == id } }

    var body: some View {
        let tracks = (playlist?.tracks ?? []).compactMap { library.track($0) }
        List {
            Section {
                if let first = tracks.first {
                    Button { player.start(tracks.map(\.id), at: first.id) } label: {
                        Label("Reproducir playlist", systemImage: "play.fill")
                    }
                }
                Button { showAddSongs = true } label: {
                    Label("Añadir canciones", systemImage: "plus")
                }
                .disabled(library.catalog.tracks.count == tracks.count)
            }
            .listRowBackground(ShineTheme.surface)
            Section("Canciones · \(tracks.count)") {
                if tracks.isEmpty {
                    Text(library.catalog.tracks.isEmpty ? "Importa música desde la Biblioteca." : "Añade tu primera canción.")
                        .foregroundStyle(.secondary)
                }
                ForEach(tracks) { track in
                    if editing {
                        Label(track.title, systemImage: "music.note").lineLimit(2)
                    } else {
                        TrackRow(track: track, actions: actions) {
                            player.start(tracks.map(\.id), at: track.id)
                        }
                    }
                }
                .onMove { from, to in library.editPlaylist(id) { $0.move(fromOffsets: from, toOffset: to) } }
                .onDelete { offsets in
                    let ids = Set(offsets.map { tracks[$0].id })
                    library.editPlaylist(id) { $0.removeAll(where: ids.contains) }
                }
            }
            .listRowBackground(ShineTheme.surface)
        }
        .shineList()
        .environment(\.editMode, .constant(editing ? .active : .inactive))
        .navigationTitle(playlist?.name ?? "Playlist")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                if editing {
                    Button("Listo") { editing = false }
                } else {
                    Menu {
                        Button("Renombrar", systemImage: "pencil") {
                            name = playlist?.name ?? ""
                            renaming = true
                        }
                        Button("Ordenar o quitar canciones", systemImage: "arrow.up.arrow.down") { editing = true }
                            .disabled(tracks.isEmpty)
                        Button("Eliminar playlist", systemImage: "trash", role: .destructive) { deleting = true }
                    } label: {
                        Label("Opciones de la playlist", systemImage: "ellipsis.circle")
                    }
                }
            }
        }
        .alert("Renombrar playlist", isPresented: $renaming) {
            TextField("Nombre", text: $name)
            Button("Guardar") { library.savePlaylist(name, id: id) }
                .disabled(name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
            Button("Cancelar", role: .cancel) {}
        }
        .confirmationDialog("¿Eliminar esta playlist?", isPresented: $deleting) {
            Button("Eliminar playlist", role: .destructive) {
                library.deletePlaylist(id)
                if playlist == nil { dismiss() }
            }
        } message: {
            Text("Las canciones seguirán disponibles en tu biblioteca.")
        }
        .sheet(isPresented: $showAddSongs) { AddSongsScreen(id: id) }
    }
}

private struct AddSongsScreen: View {
    @EnvironmentObject private var library: MusicLibrary
    @Environment(\.dismiss) private var dismiss
    @State private var selected = Set<UUID>()
    @State private var query = ""
    let id: UUID

    var body: some View {
        let existing = Set(library.catalog.playlists.first(where: { $0.id == id })?.tracks ?? [])
        let available = sortedTracks(library.catalog.tracks.filter { !existing.contains($0.id) })
        let visible = available.filter { $0.matches(query) }
        NavigationStack {
            List {
                if visible.isEmpty {
                    ContentUnavailableView.search(text: query)
                }
                ForEach(visible) { track in
                    Button {
                        if !selected.insert(track.id).inserted { selected.remove(track.id) }
                    } label: {
                        HStack(spacing: 11) {
                            Cover(image: library.cover(track.id)).frame(width: 42, height: 42)
                            VStack(alignment: .leading) {
                                Text(track.title).foregroundStyle(.primary)
                                Text(track.displayedArtist).font(.caption).foregroundStyle(.secondary)
                            }
                            Spacer()
                            if selected.contains(track.id) {
                                Image(systemName: "checkmark.circle.fill").foregroundStyle(ShineTheme.accent)
                            }
                        }
                    }
                    .accessibilityAddTraits(selected.contains(track.id) ? .isSelected : [])
                }
            }
            .shineList()
            .searchable(text: $query, prompt: "Buscar canciones")
            .navigationTitle("Añadir canciones")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancelar") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Añadir \(selected.count)") {
                        let ids = available.map(\.id).filter(selected.contains)
                        library.editPlaylist(id) { tracks in
                            tracks.append(contentsOf: ids.filter { !tracks.contains($0) })
                        }
                        dismiss()
                    }
                    .disabled(selected.isEmpty)
                }
            }
        }
    }
}

struct SettingsScreen: View {
    @EnvironmentObject private var library: MusicLibrary
    let actions: TrackActions
    let importMusic: () -> Void

    var body: some View {
        List {
            Section {
                LabeledContent("Música y archivos asociados", value: library.usedBytes.map { size($0) } ?? "No disponible")
                LabeledContent("Canciones guardadas", value: library.catalog.tracks.count.formatted())
                NavigationLink("Gestionar canciones") { StorageScreen(actions: actions) }
                    .disabled(library.catalog.tracks.isEmpty)
                Button("Importar desde Archivos", systemImage: "plus", action: importMusic)
                    .disabled(library.progress != nil)
                if let progress = library.progress { ProgressView(progress) }
            } header: {
                Text("Almacenamiento")
            } footer: {
                Text("SHINE guarda una copia local de las canciones. Al desinstalar la app se elimina su biblioteca.")
            }
            .listRowBackground(ShineTheme.surface)

            Section("Privacidad") {
                Text("La biblioteca funciona sin conexión. SHINE Music no usa cuentas, anuncios ni servidores de música.")
            }
            .listRowBackground(ShineTheme.surface)
        }
        .shineList()
        .onAppear { library.refreshSpace() }
    }
}

private struct StorageScreen: View {
    @EnvironmentObject private var library: MusicLibrary
    let actions: TrackActions

    var body: some View {
        List {
            ForEach(library.catalog.tracks.sorted { $0.bytes > $1.bytes }) { track in
                HStack {
                    VStack(alignment: .leading) {
                        Text(track.title).lineLimit(2)
                        Text(track.filename).font(.caption).foregroundStyle(.secondary).lineLimit(1)
                    }
                    Spacer()
                    Text(size(track.bytes)).font(.caption.monospacedDigit()).foregroundStyle(.secondary)
                }
                .swipeActions(allowsFullSwipe: false) {
                    Button("Eliminar", systemImage: "trash", role: .destructive) { actions.delete(track) }
                        .disabled(library.progress != nil)
                }
                .contextMenu {
                    Button("Eliminar", systemImage: "trash", role: .destructive) { actions.delete(track) }
                        .disabled(library.progress != nil)
                }
                .listRowBackground(ShineTheme.surface)
            }
        }
        .shineList()
        .navigationTitle("Gestionar canciones")
        .navigationBarTitleDisplayMode(.inline)
    }
}

private func size(_ bytes: Int64) -> String {
    ByteCountFormatter.string(fromByteCount: bytes, countStyle: .file)
}
