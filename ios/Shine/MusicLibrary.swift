import Foundation
import SwiftUI
import UIKit

@MainActor
final class MusicLibrary: ObservableObject {
    @Published private(set) var catalog = Catalog()
    @Published private(set) var ready = false
    @Published private(set) var loadError: String?
    @Published private(set) var progress: String?
    @Published var notice: String?
    @Published private(set) var usedBytes: Int64?

    let disk: LibraryDisk
    private let importer: ImportService
    private var byID: [UUID: Track] = [:]
    private static let covers = NSCache<NSString, UIImage>()
    private static let missingArt = UIImage()

    init(disk: LibraryDisk) {
        self.disk = disk
        importer = ImportService(disk: disk)
        Self.covers.totalCostLimit = 32 * 1024 * 1024
    }

    func load() {
        guard !ready else { return }
        do {
            try disk.prepare()
            publish(try disk.readCatalog())
            disk.reclaimOrphans(keeping: Set(byID.keys))
            ready = true
            loadError = nil
            refreshSpace()
        } catch {
            loadError = "No pude abrir la biblioteca. \(error.localizedDescription)"
        }
    }

    func track(_ id: UUID?) -> Track? { id.flatMap { byID[$0] } }
    var ids: Set<UUID> { Set(byID.keys) }

    func cover(_ id: UUID) -> UIImage? {
        let key = disk.artwork(id).path as NSString
        if let cached = Self.covers.object(forKey: key) { return cached === Self.missingArt ? nil : cached }
        let image = UIImage(contentsOfFile: key as String)
        let cost = image.map { Int($0.size.width * $0.size.height * 4) } ?? 1
        Self.covers.setObject(image ?? Self.missingArt, forKey: key, cost: cost)
        return image
    }

    func importBatch(_ urls: [URL]) async {
        guard ready, progress == nil, !urls.isEmpty else { return }
        progress = "Preparando importación…"
        defer { progress = nil; refreshSpace() }

        func stem(_ url: URL) -> String {
            url.deletingPathExtension().lastPathComponent
                .folding(options: [.caseInsensitive, .diacriticInsensitive], locale: Locale(identifier: "en_US_POSIX"))
        }

        let lyrics = urls.filter { $0.pathExtension.lowercased() == "lrc" }
        let audio = urls.filter { $0.pathExtension.lowercased() != "lrc" }
        let groupedAudio = Dictionary(grouping: audio, by: stem)
        let groupedLyrics = Dictionary(grouping: lyrics, by: stem)
        var known = Set(catalog.tracks.map(\.fingerprint))
        var handledLyrics = Set<URL>()
        var messages: [String] = []
        var imported = 0
        for (index, url) in audio.enumerated() {
            progress = "Importando \(index + 1) de \(audio.count)…"
            let key = stem(url)
            let matches = groupedLyrics[key] ?? []
            let sidecar = groupedAudio[key]?.count == 1 && matches.count == 1 ? matches.first : nil
            do {
                let result = try await importer.importAudio(url, sidecar: sidecar, known: known)
                if commit({ $0.tracks.append(result.track) }) {
                    known.insert(result.track.fingerprint)
                    imported += 1
                    if let sidecar { handledLyrics.insert(sidecar) }
                    if let lyricsError = result.lyricsError { messages.append(lyricsError) }
                } else {
                    try? FileManager.default.removeItem(at: disk.folder(result.track.id))
                    messages.append("\(url.lastPathComponent) — no se pudo guardar en la biblioteca.")
                }
            } catch {
                messages.append("\(url.lastPathComponent) — \(error.localizedDescription)")
            }
        }
        for lyric in lyrics where !handledLyrics.contains(lyric) {
            let matches = catalog.tracks.filter {
                stem(URL(fileURLWithPath: $0.filename)) == stem(lyric)
            }
            guard matches.count == 1, let match = matches.first, groupedLyrics[stem(lyric)]?.count == 1 else {
                messages.append("\(lyric.lastPathComponent) — vincúlalo desde el menú de su canción.")
                continue
            }
            if let error = await attach(lyric, to: match.id) { messages.append(error) }
        }
        let summary = imported == 1 ? "1 canción importada." : "\(imported) canciones importadas."
        if !messages.isEmpty {
            let omitted = messages.count > 6 ? "\nY \(messages.count - 6) avisos más." : ""
            notice = ([summary] + messages.prefix(6)).joined(separator: "\n") + omitted
        } else {
            notice = audio.isEmpty ? "Letras actualizadas." : summary
        }
    }

    func attachLyrics(_ source: URL, to id: UUID) async {
        guard ready, progress == nil, track(id) != nil else { return }
        progress = "Guardando letra…"
        defer { progress = nil; refreshSpace() }
        notice = await attach(source, to: id) ?? "Letra sincronizada guardada."
    }

    private func attach(_ url: URL, to id: UUID) async -> String? {
        do {
            try await importer.importLyrics(url, for: id)
            let saved = commit { catalog in
                guard let index = catalog.tracks.firstIndex(where: { $0.id == id }) else { return }
                catalog.tracks[index].hasLyrics = true
            }
            if !saved { return "\(url.lastPathComponent) — no se pudo actualizar la biblioteca." }
            return nil
        } catch {
            return "\(url.lastPathComponent) — \(error.localizedDescription)"
        }
    }

    func lyricLines(_ id: UUID) -> [LyricLine] {
        guard let text = try? String(contentsOf: disk.lyrics(id), encoding: .utf8) else { return [] }
        return Lyrics.parse(text)
    }

    func toggleFavorite(_ id: UUID) {
        guard track(id) != nil else { return }
        commit {
            if $0.favorites.contains(id) { $0.favorites.remove(id) } else { $0.favorites.insert(id) }
        }
    }

    func savePlaylist(_ name: String, id: UUID? = nil) {
        let name = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !name.isEmpty else { return }
        commit { catalog in
            if let id {
                if let index = catalog.playlists.firstIndex(where: { $0.id == id }) {
                    catalog.playlists[index].name = name
                }
            } else {
                catalog.playlists.append(Playlist(id: UUID(), name: name))
            }
        }
    }

    func editPlaylist(_ id: UUID, _ edit: (inout [UUID]) -> Void) {
        commit { catalog in
            guard let index = catalog.playlists.firstIndex(where: { $0.id == id }) else { return }
            edit(&catalog.playlists[index].tracks)
        }
    }

    func deletePlaylist(_ id: UUID) { commit { $0.playlists.removeAll { $0.id == id } } }

    func delete(_ id: UUID, afterCommit: () -> Void) {
        guard ready, progress == nil, track(id) != nil, commit({ $0.remove(id) }) else { return }
        afterCommit()
        Self.covers.removeObject(forKey: disk.artwork(id).path as NSString)
        do { try FileManager.default.removeItem(at: disk.folder(id)) }
        catch CocoaError.fileNoSuchFile {}
        catch { notice = "La canción salió de tu biblioteca. Se volverá a intentar liberar su espacio al abrir SHINE." }
        refreshSpace()
    }

    func refreshSpace() { usedBytes = try? disk.mediaBytes() }

    @discardableResult
    private func commit(_ edit: (inout Catalog) -> Void) -> Bool {
        guard ready else { return false }
        var next = catalog
        edit(&next)
        guard next != catalog else { return true }
        do {
            try disk.writeCatalog(next)
            publish(next)
            return true
        } catch {
            notice = "No se pudo guardar el cambio. \(error.localizedDescription)"
            return false
        }
    }

    private func publish(_ catalog: Catalog) {
        byID = Dictionary(catalog.tracks.map { ($0.id, $0) }, uniquingKeysWith: { first, _ in first })
        self.catalog = catalog
    }
}
