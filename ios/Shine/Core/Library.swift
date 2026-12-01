import Foundation

struct Track: Codable, Equatable, Identifiable {
    let id: UUID
    let fileExtension: String
    let filename: String
    let title: String
    let artist: String
    let album: String
    let genre: String
    let duration: Double
    let bytes: Int64
    let fingerprint: String
    var hasLyrics = false

    var displayedArtist: String { artist.isEmpty ? "Artista desconocido" : artist }

    func matches(_ query: String) -> Bool {
        query.split(whereSeparator: \.isWhitespace).allSatisfy { word in
            [title, artist, album, genre, filename].contains {
                $0.range(of: word, options: [.caseInsensitive, .diacriticInsensitive]) != nil
            }
        }
    }
}

struct Playlist: Codable, Equatable, Identifiable {
    let id: UUID
    var name: String
    var tracks: [UUID] = []
}

struct Catalog: Codable, Equatable {
    var tracks: [Track] = []
    var favorites: Set<UUID> = []
    var playlists: [Playlist] = []

    mutating func remove(_ id: UUID) {
        tracks.removeAll { $0.id == id }
        favorites.remove(id)
        for index in playlists.indices {
            playlists[index].tracks.removeAll { $0 == id }
        }
    }
}

struct LibraryDisk {
    let root: URL
    private var catalog: URL { root.appendingPathComponent("library.json") }
    private var session: URL { root.appendingPathComponent("playback.json") }
    var media: URL { root.appendingPathComponent("Media", isDirectory: true) }

    func prepare() throws {
        try FileManager.default.createDirectory(at: media, withIntermediateDirectories: true)
        #if os(iOS)
        var folder = root
        var values = URLResourceValues()
        values.isExcludedFromBackup = true
        try folder.setResourceValues(values)
        #endif
    }

    func folder(_ id: UUID) -> URL {
        media.appendingPathComponent(id.uuidString, isDirectory: true)
    }

    func audio(_ track: Track) -> URL {
        folder(track.id).appendingPathComponent("audio").appendingPathExtension(track.fileExtension)
    }

    func artwork(_ id: UUID) -> URL { folder(id).appendingPathComponent("artwork.jpg") }
    func lyrics(_ id: UUID) -> URL { folder(id).appendingPathComponent("lyrics.lrc") }

    func readCatalog() throws -> Catalog {
        try read(Catalog.self, at: catalog) ?? Catalog()
    }

    func writeCatalog(_ value: Catalog) throws { try write(value, at: catalog) }
    func readSession() throws -> PlaybackSession? { try read(PlaybackSession.self, at: session) }
    func writeSession(_ value: PlaybackSession) throws { try write(value, at: session) }

    func reclaimOrphans(keeping ids: Set<UUID>) {
        guard let folders = try? FileManager.default.contentsOfDirectory(at: media, includingPropertiesForKeys: nil) else { return }
        for folder in folders {
            guard let id = UUID(uuidString: folder.lastPathComponent), !ids.contains(id) else { continue }
            try? FileManager.default.removeItem(at: folder)
        }
    }

    func mediaBytes() throws -> Int64 {
        var traversalError: Error?
        let keys: Set<URLResourceKey> = [.isRegularFileKey, .fileSizeKey]
        guard let files = FileManager.default.enumerator(
            at: media, includingPropertiesForKeys: Array(keys), options: [],
            errorHandler: { _, error in traversalError = error; return false }
        ) else { throw CocoaError(.fileReadUnknown) }
        var total: Int64 = 0
        for case let file as URL in files {
            let values = try file.resourceValues(forKeys: keys)
            if values.isRegularFile == true { total += Int64(values.fileSize ?? 0) }
        }
        if let traversalError { throw traversalError }
        return total
    }

    private func read<Value: Decodable>(_ type: Value.Type, at url: URL) throws -> Value? {
        let data: Data
        do { data = try Data(contentsOf: url) }
        catch CocoaError.fileReadNoSuchFile { return nil }
        return try JSONDecoder().decode(type, from: data)
    }

    private func write<Value: Encodable>(_ value: Value, at url: URL) throws {
        try JSONEncoder().encode(value).write(to: url, options: .atomic)
    }
}
