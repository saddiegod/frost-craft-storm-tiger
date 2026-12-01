import SwiftUI
import UniformTypeIdentifiers

struct MiniPlayer: View {
    @EnvironmentObject private var library: MusicLibrary
    @EnvironmentObject private var player: MusicPlayer
    let open: () -> Void

    var body: some View {
        if let track = player.currentTrack {
            HStack(spacing: 3) {
                Button(action: open) {
                    HStack(spacing: 10) {
                        Cover(image: library.cover(track.id)).frame(width: 42, height: 42)
                        VStack(alignment: .leading, spacing: 3) {
                            Text(track.title).font(.subheadline.weight(.semibold)).foregroundStyle(.primary)
                            Text(track.displayedArtist).font(.caption).foregroundStyle(.secondary)
                        }
                        .lineLimit(1)
                        Spacer(minLength: 0)
                        Image(systemName: "chevron.up").font(.caption.bold()).foregroundStyle(.secondary)
                    }
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityHint("Abre el reproductor")
                PlayPauseButton(diameter: 44, prominent: false)
                Button { player.next() } label: {
                    Image(systemName: "forward.end.fill").font(.body)
                        .frame(width: 44, height: 44)
                }
                .disabled(!player.queue.hasNext)
                .accessibilityLabel("Siguiente canción")
            }
            .padding(7)
            .background(ShineTheme.surface, in: .rect(cornerRadius: 16))
            .overlay(alignment: .center) {
                RoundedRectangle(cornerRadius: 16).strokeBorder(.white.opacity(0.10)).allowsHitTesting(false)
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 5)
            .background(ShineTheme.background)
        }
    }
}

private struct PlayPauseButton: View {
    @EnvironmentObject private var player: MusicPlayer
    let diameter: CGFloat
    let prominent: Bool

    var body: some View {
        Button { player.toggle() } label: {
            Group {
                if player.loading {
                    ProgressView().tint(prominent ? .black : ShineTheme.accent)
                } else {
                    Image(systemName: player.wantsPlayback ? "pause.fill" : "play.fill")
                        .font(.system(size: prominent ? 25 : 17, weight: .semibold))
                        .contentTransition(.symbolEffect(.replace))
                }
            }
            .frame(width: diameter, height: diameter)
            .foregroundStyle(prominent ? .black : ShineTheme.accent)
            .background(prominent ? ShineTheme.accent : .clear, in: Circle())
            .contentShape(Circle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(player.wantsPlayback ? "Pausar" : "Reproducir")
    }
}

struct FullPlayer: View {
    @Environment(\.dismiss) private var dismiss
    @EnvironmentObject private var library: MusicLibrary
    @EnvironmentObject private var player: MusicPlayer
    @State private var panel: PlayerPanel?

    var body: some View {
        GeometryReader { proxy in
            let compact = proxy.size.height < 730
            ScrollView {
                VStack(spacing: compact ? 16 : 22) {
                    header
                    if let track = player.currentTrack {
                        let coverSize = max(120, min(proxy.size.width - 64, proxy.size.height * 0.40, 440))
                        Cover(image: library.cover(track.id), prominent: true)
                            .frame(width: coverSize, height: coverSize)
                            .shadow(color: .black.opacity(0.4), radius: 22, y: 10)
                        trackLabel(track)
                        Scrubber()
                        transport
                        options
                    } else {
                        ContentUnavailableView("No hay una canción en cola", systemImage: "music.note")
                    }
                }
                .padding(.horizontal, 24)
                .padding(.bottom, 12)
                .frame(maxWidth: 540)
                .frame(maxWidth: .infinity, minHeight: proxy.size.height, alignment: .top)
            }
            .scrollBounceBehavior(.basedOnSize)
        }
        .background {
            LinearGradient(colors: [Color(red: 0.24, green: 0.11, blue: 0.09), ShineTheme.background, ShineTheme.background],
                           startPoint: .topLeading, endPoint: .bottomTrailing)
                .ignoresSafeArea()
        }
        .sheet(item: $panel) { selection in
            switch selection {
            case .queue: QueueScreen()
            case .lyrics: LyricsScreen().environmentObject(player.clock)
            }
        }
        .confirmationDialog("Temporizador de apagado", isPresented: $sleepMenu) {
            ForEach([5, 15, 30, 45, 60], id: \.self) { minutes in
                Button("\(minutes) min") { player.setSleep(minutes: minutes) }
            }
            Button("Al terminar la canción") { player.setSleepAtEnd() }
            if player.sleepAtEnd || player.sleepDeadline != nil {
                Button("Desactivar temporizador", role: .destructive) { player.cancelSleep() }
            }
        }
        .alert("SHINE Music", isPresented: Binding(
            get: { (player.error != nil || library.notice != nil) && panel == nil && !sleepMenu },
            set: { if !$0 { player.error = nil; library.notice = nil } }
        )) {
            Button("Aceptar") { player.error = nil; library.notice = nil }
        } message: {
            Text([library.notice, player.error].compactMap { $0 }.joined(separator: "\n"))
        }
    }

    @State private var sleepMenu = false

    private var header: some View {
        HStack {
            icon("chevron.down", label: "Cerrar reproductor") { dismiss() }
            Spacer()
            Text("REPRODUCCIÓN").font(.caption.bold()).tracking(2.5).foregroundStyle(.secondary)
            Spacer()
            let active = player.sleepDeadline != nil || player.sleepAtEnd
            icon(active ? "timer.circle.fill" : "timer", label: "Temporizador de apagado", active: active) { sleepMenu = true }
        }
    }

    private func trackLabel(_ track: Track) -> some View {
        let favorite = library.catalog.favorites.contains(track.id)
        return HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 4) {
                Text(track.title)
                    .font(.title2.bold())
                    .fixedSize(horizontal: false, vertical: true)
                    .accessibilityAddTraits(.isHeader)
                Text(track.displayedArtist)
                    .font(.subheadline.weight(.medium))
                    .foregroundStyle(.secondary)
                    .lineLimit(2)
            }
            Spacer(minLength: 0)
            icon(favorite ? "heart.fill" : "heart", label: favorite ? "Quitar de favoritas" : "Añadir a favoritas", active: favorite) {
                library.toggleFavorite(track.id)
            }
        }
    }

    private var transport: some View {
        HStack(spacing: 0) {
            icon("shuffle", label: player.queue.shuffled ? "Desactivar aleatorio" : "Activar aleatorio", active: player.queue.shuffled) {
                player.toggleShuffle()
            }
            Spacer(minLength: 0)
            icon("backward.end.fill", label: "Canción anterior", size: 22, action: player.previous)
            Spacer(minLength: 0)
            PlayPauseButton(diameter: 70, prominent: true)
            Spacer(minLength: 0)
            icon("forward.end.fill", label: "Siguiente canción", size: 22, action: player.next)
                .disabled(!player.queue.hasNext)
            Spacer(minLength: 0)
            icon(player.queue.repeatMode == .one ? "repeat.1" : "repeat",
                 label: player.queue.repeatMode.label, active: player.queue.repeatMode != .off, action: player.cycleRepeat)
                .accessibilityHint("Cambia el modo de repetición")
        }
    }

    private var options: some View {
        HStack {
            Button { panel = .lyrics } label: { Label("Letra", systemImage: "quote.bubble") }
            Spacer(minLength: 0)
            Button { panel = .queue } label: { Label("Cola", systemImage: "text.line.first.and.arrowtriangle.forward") }
        }
        .buttonStyle(.bordered)
        .tint(.white)
    }

    private func icon(_ symbol: String, label: String, size: CGFloat = 18,
                      active: Bool = false, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(systemName: symbol).font(.system(size: size, weight: .medium))
                .foregroundStyle(active ? ShineTheme.accent : .primary)
                .frame(width: 44, height: 44)
                .contentShape(Rectangle())
        }
        .buttonStyle(TransportButtonStyle())
        .accessibilityLabel(label)
    }
}

private struct TransportButtonStyle: ButtonStyle {
    @Environment(\.isEnabled) private var enabled
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .opacity(!enabled ? 0.32 : configuration.isPressed ? 0.65 : 1)
            .animation(.easeOut(duration: 0.12), value: configuration.isPressed)
    }
}

private enum PlayerPanel: String, Identifiable {
    case queue, lyrics
    var id: Self { self }
}

private struct Scrubber: View {
    @EnvironmentObject private var player: MusicPlayer
    @EnvironmentObject private var clock: PlaybackClock
    @State private var draft: Double?

    var body: some View {
        VStack(spacing: 0) {
            Slider(value: Binding(
                get: { min(player.duration, draft ?? clock.position) },
                set: { value in
                    if draft != nil { draft = value } else { player.seek(to: value) }
                }
            ), in: 0...max(0.01, player.duration), onEditingChanged: { active in
                if active { draft = clock.position }
                else if let value = draft { draft = nil; player.seek(to: value) }
            })
            .accessibilityLabel("Posición de reproducción")
            .accessibilityValue(timeLabel(draft ?? clock.position))
            .onChange(of: player.currentTrack?.id) { _, _ in draft = nil }
            HStack {
                Text(timeLabel(draft ?? clock.position))
                Spacer()
                Text(timeLabel(player.duration))
            }
            .font(.caption.monospacedDigit())
            .foregroundStyle(.secondary)
            .accessibilityHidden(true)
        }
    }
}

private func timeLabel(_ time: Double) -> String {
    let value = Int(time.isFinite ? min(max(0, time), 100_000_000) : 0)
    if value >= 3600 { return String(format: "%d:%02d:%02d", value / 3600, value / 60 % 60, value % 60) }
    return String(format: "%d:%02d", value / 60, value % 60)
}

private struct QueueScreen: View {
    @Environment(\.dismiss) private var dismiss
    @EnvironmentObject private var library: MusicLibrary
    @EnvironmentObject private var player: MusicPlayer
    @State private var editing = false

    var body: some View {
        let tracks = player.queue.upcoming.compactMap { library.track($0) }
        NavigationStack {
            List {
                if let current = player.currentTrack {
                    Section("En reproducción") { row(current) }
                }
                Section("A continuación") {
                    if tracks.isEmpty {
                        Text("Añade canciones desde su menú en la biblioteca.").foregroundStyle(.secondary)
                    }
                    ForEach(tracks) { track in
                        if editing { row(track) }
                        else {
                            Button { player.playUpcoming(track.id) } label: { row(track) }
                                .buttonStyle(.plain)
                        }
                    }
                    .onMove(perform: player.moveUpcoming)
                    .onDelete { offsets in player.removeUpcoming(Set(offsets.map { tracks[$0].id })) }
                }
            }
            .shineList()
            .environment(\.editMode, .constant(editing ? .active : .inactive))
            .navigationTitle("Cola de reproducción")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cerrar") { dismiss() } }
                ToolbarItem(placement: .topBarTrailing) {
                    Button(editing ? "Listo" : "Editar") { editing.toggle() }
                        .disabled(tracks.isEmpty && !editing)
                }
            }
        }
    }

    private func row(_ track: Track) -> some View {
        HStack(spacing: 12) {
            Cover(image: library.cover(track.id)).frame(width: 42, height: 42)
            VStack(alignment: .leading) {
                Text(track.title).lineLimit(2)
                Text(track.displayedArtist).font(.caption).foregroundStyle(.secondary)
            }
            Spacer(minLength: 0)
        }
        .contentShape(Rectangle())
    }
}

private struct LyricsScreen: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @EnvironmentObject private var library: MusicLibrary
    @EnvironmentObject private var player: MusicPlayer
    @EnvironmentObject private var clock: PlaybackClock
    @State private var lines: [LyricLine] = []
    @State private var selecting = false
    @State private var target: UUID?

    var body: some View {
        let track = player.currentTrack.flatMap { library.track($0.id) }
        let active = Lyrics.current(in: lines, at: clock.position)?.id
        NavigationStack {
            Group {
                if lines.isEmpty {
                    ContentUnavailableView(
                        "Sin letra sincronizada", systemImage: "quote.bubble",
                        description: Text("Vincula un archivo LRC desde Archivos.")
                    )
                } else {
                    ScrollViewReader { proxy in
                        ScrollView {
                            LazyVStack(alignment: .leading, spacing: 20) {
                                ForEach(lines) { line in
                                    if !line.text.isEmpty {
                                        Button { player.seek(to: line.time) } label: {
                                            Text(line.text).font(.title2.bold())
                                                .foregroundStyle(line.id == active ? ShineTheme.accent : .secondary)
                                                .frame(maxWidth: .infinity, alignment: .leading)
                                        }
                                        .buttonStyle(.plain)
                                        .id(line.id)
                                    }
                                }
                            }
                            .padding(24)
                        }
                        .onChange(of: active, initial: true) { _, id in
                            guard let id else { return }
                            withAnimation(reduceMotion ? nil : .easeOut(duration: 0.28)) {
                                proxy.scrollTo(id, anchor: .center)
                            }
                        }
                    }
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(ShineTheme.background.ignoresSafeArea())
            .navigationTitle("Letra")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cerrar") { dismiss() } }
                ToolbarItem(placement: .topBarTrailing) {
                    Button(lines.isEmpty ? "Vincular LRC" : "Cambiar LRC") {
                        target = track?.id
                        selecting = true
                    }
                    .disabled(track == nil || library.progress != nil)
                }
            }
        }
        .onChange(of: track, initial: true) { _, track in
            lines = track.map { library.lyricLines($0.id) } ?? []
        }
        .fileImporter(isPresented: $selecting, allowedContentTypes: [.data]) { result in
            guard let target else { return }
            switch result {
            case .success(let url):
                Task {
                    await library.attachLyrics(url, to: target)
                    if player.currentTrack?.id == target { lines = library.lyricLines(target) }
                }
            case .failure(let error):
                if (error as? CocoaError)?.code != .userCancelled { library.notice = error.localizedDescription }
            }
        }
        .alert("SHINE Music", isPresented: Binding(
            get: { library.notice != nil || player.error != nil },
            set: { if !$0 { library.notice = nil; player.error = nil } }
        )) {
            Button("Aceptar") { library.notice = nil; player.error = nil }
        } message: {
            Text([library.notice, player.error].compactMap { $0 }.joined(separator: "\n"))
        }
    }
}
