import AVFoundation
import CryptoKit
import Foundation
import ImageIO

actor ImportService {
    static let extensions: Set<String> = ["mp3", "m4a", "mp4", "aac", "flac", "wav", "aif", "aiff", "caf", "alac"]
    let disk: LibraryDisk

    init(disk: LibraryDisk) { self.disk = disk }

    func importAudio(_ source: URL, sidecar: URL?, known: Set<String>) async throws -> ImportedTrack {
        let ext = source.pathExtension.lowercased()
        guard Self.extensions.contains(ext) else { throw ImportError.unsupported }
        let id = UUID()
        let folder = disk.folder(id)
        let fm = FileManager.default
        try fm.createDirectory(at: folder, withIntermediateDirectories: false)
        do {
            let audio = folder.appendingPathComponent("audio").appendingPathExtension(ext)
            try Self.read(source) { try fm.copyItem(at: $0, to: audio) }
            try fm.setAttributes([.protectionKey: FileProtectionType.completeUntilFirstUserAuthentication], ofItemAtPath: audio.path)
            let bytes = try audio.resourceValues(forKeys: [.fileSizeKey]).fileSize ?? 0
            guard bytes > 0 else { throw ImportError.invalidAudio }
            let hash = try Self.fingerprint(audio)
            guard !known.contains(hash) else { throw ImportError.duplicate }

            let asset = AVURLAsset(url: audio, options: [AVURLAssetPreferPreciseDurationAndTimingKey: true])
            let playable = try await asset.load(.isPlayable)
            let protected = try await asset.load(.hasProtectedContent)
            guard !protected else { throw ImportError.protectedAudio }
            let audioTracks = try await asset.loadTracks(withMediaType: .audio)
            let videoTracks = try await asset.loadTracks(withMediaType: .video)
            let duration = try await asset.load(.duration).seconds
            guard playable, !audioTracks.isEmpty, videoTracks.isEmpty, duration.isFinite, duration > 0 else {
                throw ImportError.invalidAudio
            }

            let common = (try? await asset.load(.commonMetadata)) ?? []
            let all = (try? await asset.load(.metadata)) ?? common
            let title = await Self.text(common + all, matching: [AVMetadataIdentifier.commonIdentifierTitle.rawValue])
            let artist = await Self.text(common + all, matching: [AVMetadataIdentifier.commonIdentifierArtist.rawValue, "common/creator"])
            let album = await Self.text(common + all, matching: [AVMetadataIdentifier.commonIdentifierAlbumName.rawValue, "id3/TALB", "itsk/%A9alb", "mdta/com.apple.quicktime.album"])
            let genre = await Self.text(common + all, matching: ["common/type", "id3/TCON", "itsk/%A9gen", "mdta/com.apple.quicktime.genre"], matchKey: "genre")
            let nativeArtwork = await Self.artwork(common + all)
            let flac = ext == "flac" ? try? FLACMetadata(file: audio) : nil
            if let cover = nativeArtwork ?? flac?.picture.flatMap(Self.thumbnail) {
                try cover.write(to: disk.artwork(id), options: .atomic)
            }
            var lyricsError: String?
            if let sidecar {
                do { try importLyrics(sidecar, for: id) }
                catch { lyricsError = "\(sidecar.lastPathComponent) — \(error.localizedDescription)" }
            }
            let track = Track(
                id: id, fileExtension: ext, filename: source.lastPathComponent,
                title: title ?? flac?.tags["TITLE"] ?? source.deletingPathExtension().lastPathComponent,
                artist: artist ?? flac?.tags["ARTIST"] ?? "", album: album ?? flac?.tags["ALBUM"] ?? "",
                genre: genre ?? flac?.tags["GENRE"] ?? "",
                duration: duration, bytes: Int64(bytes), fingerprint: hash,
                hasLyrics: sidecar != nil && lyricsError == nil
            )
            return ImportedTrack(track: track, lyricsError: lyricsError)
        } catch {
            try? fm.removeItem(at: folder)
            throw error
        }
    }

    func importLyrics(_ source: URL, for id: UUID) throws {
        guard source.pathExtension.lowercased() == "lrc" else { throw ImportError.invalidLyrics }
        let text = try Self.read(source) { readable in
            let file = try FileHandle(forReadingFrom: readable)
            defer { try? file.close() }
            let bytes = try file.read(upToCount: Lyrics.maximumBytes + 1) ?? Data()
            guard let text = Lyrics.decode(bytes), !Lyrics.parse(text).isEmpty else { throw ImportError.invalidLyrics }
            return text
        }
        try Data(text.utf8).write(to: disk.lyrics(id), options: .atomic)
    }

    private static func read<Value>(_ url: URL, body: (URL) throws -> Value) throws -> Value {
        let access = url.startAccessingSecurityScopedResource()
        defer { if access { url.stopAccessingSecurityScopedResource() } }
        var coordinationError: NSError?
        var result: Result<Value, Error>?
        NSFileCoordinator().coordinate(readingItemAt: url, options: [], error: &coordinationError) {
            local in result = Result { try body(local) }
        }
        if let coordinationError { throw coordinationError }
        guard let result else { throw CocoaError(.fileReadUnknown) }
        return try result.get()
    }

    private static func fingerprint(_ url: URL) throws -> String {
        let file = try FileHandle(forReadingFrom: url)
        defer { try? file.close() }
        var hash = SHA256()
        while let data = try file.read(upToCount: 256 * 1024), !data.isEmpty { hash.update(data: data) }
        return hash.finalize().map { String(format: "%02x", $0) }.joined()
    }

    private static func text(_ metadata: [AVMetadataItem], matching identifiers: [String], matchKey: String? = nil) async -> String? {
        for item in metadata {
            let identifier = item.identifier?.rawValue ?? ""
            let key = (item.key as? String)?.lowercased()
            let commonKey = item.commonKey?.rawValue
            let matchingKey = matchKey.map { name in
                [key, commonKey].contains(name) || ["tcon", "©gen", "gnre"].contains(key ?? "")
            } ?? false
            guard identifiers.contains(identifier) || matchingKey else { continue }
            if let value = try? await item.load(.stringValue) {
                let trimmed = value.trimmingCharacters(in: .whitespacesAndNewlines)
                if !trimmed.isEmpty { return trimmed }
            }
        }
        return nil
    }

    private static func artwork(_ metadata: [AVMetadataItem]) async -> Data? {
        for item in metadata where item.commonKey?.rawValue == "artwork" ||
            ["id3/APIC", "itsk/covr", "mdta/com.apple.quicktime.artwork"].contains(item.identifier?.rawValue ?? "") {
            if let data = try? await item.load(.dataValue), let image = thumbnail(data) { return image }
        }
        return nil
    }

    private static func thumbnail(_ data: Data) -> Data? {
        guard data.count <= 32 * 1024 * 1024,
              let source = CGImageSourceCreateWithData(data as CFData, nil),
              let thumbnail = CGImageSourceCreateThumbnailAtIndex(source, 0, [
                kCGImageSourceCreateThumbnailFromImageAlways: true,
                kCGImageSourceCreateThumbnailWithTransform: true,
                kCGImageSourceThumbnailMaxPixelSize: 768
              ] as CFDictionary) else { return nil }
        let output = NSMutableData()
        guard let destination = CGImageDestinationCreateWithData(output as CFMutableData, "public.jpeg" as CFString, 1, nil) else {
            return nil
        }
        CGImageDestinationAddImage(destination, thumbnail, [kCGImageDestinationLossyCompressionQuality: 0.85] as CFDictionary)
        return CGImageDestinationFinalize(destination) ? output as Data : nil
    }
}

struct ImportedTrack {
    let track: Track
    let lyricsError: String?
}

enum ImportError: LocalizedError {
    case unsupported, invalidAudio, duplicate, protectedAudio, invalidLyrics

    var errorDescription: String? {
        switch self {
        case .unsupported: return "Este formato no es compatible."
        case .invalidAudio: return "El archivo no contiene audio compatible."
        case .duplicate: return "Esta canción ya está en tu biblioteca."
        case .protectedAudio: return "El archivo tiene protección DRM."
        case .invalidLyrics: return "El LRC debe tener marcas de tiempo, usar UTF-8 o UTF-16 y pesar hasta 2 MB."
        }
    }
}
