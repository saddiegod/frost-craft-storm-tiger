import Foundation

struct FLACMetadata {
    private(set) var tags: [String: String] = [:]
    private(set) var picture: Data?

    init(file: URL) throws {
        let handle = try FileHandle(forReadingFrom: file)
        defer { try? handle.close() }
        guard try handle.read(upToCount: 4) == Data("fLaC".utf8) else { return }

        // A command-line encoder can create arbitrarily large metadata blocks.
        // Inspect at most 128 headers and skip blocks we do not consume.
        for _ in 0..<128 {
            guard let raw = try handle.read(upToCount: 4), raw.count == 4 else { break }
            let header = Array(raw)
            let type = header[0] & 0x7f
            let count = Int(header[1]) << 16 | Int(header[2]) << 8 | Int(header[3])
            if type == 4, tags.isEmpty, count <= 1024 * 1024 {
                if let data = try handle.read(upToCount: count), data.count == count { tags = Self.comments(data) }
            } else if type == 6, picture == nil, count <= 12 * 1024 * 1024 {
                if let data = try handle.read(upToCount: count), data.count == count { picture = Self.artwork(data) }
            } else {
                try handle.seek(toOffset: handle.offset() + UInt64(count))
            }
            if header[0] & 0x80 != 0 { break }
        }
    }

    private static func comments(_ data: Data) -> [String: String] {
        var reader = BlockReader(bytes: data)
        guard reader.skipString(littleEndian: true),
              let count = reader.integer(littleEndian: true) else { return [:] }
        var tags: [String: String] = [:]
        let keys: Set<String> = ["TITLE", "ARTIST", "ALBUM", "GENRE"]
        for _ in 0..<min(count, 4_096) {
            guard let length = reader.integer(littleEndian: true),
                  let value = reader.read(length) else { break }
            guard let field = String(data: value, encoding: .utf8),
                  let equals = field.firstIndex(of: "=") else { continue }
            let key = field[..<equals].uppercased()
            let text = field[field.index(after: equals)...].trimmingCharacters(in: .whitespacesAndNewlines)
            if keys.contains(key), tags[key] == nil, !text.isEmpty { tags[key] = text }
        }
        return tags
    }

    private static func artwork(_ data: Data) -> Data? {
        var reader = BlockReader(bytes: data)
        guard let kind = reader.integer(littleEndian: false), kind == 3 || kind == 0,
              reader.skipString(littleEndian: false), reader.skipString(littleEndian: false),
              reader.skip(16), let length = reader.integer(littleEndian: false) else { return nil }
        return reader.read(length)
    }

    private struct BlockReader {
        let bytes: Data
        var cursor = 0

        mutating func skipString(littleEndian: Bool) -> Bool {
            guard let length = integer(littleEndian: littleEndian) else { return false }
            return skip(length)
        }

        mutating func skip(_ length: Int) -> Bool {
            guard length >= 0, length <= bytes.count - cursor else { return false }
            cursor += length
            return true
        }

        mutating func read(_ length: Int) -> Data? {
            let start = cursor
            guard skip(length) else { return nil }
            return bytes.subdata(in: start..<cursor)
        }

        mutating func integer(littleEndian: Bool) -> Int? {
            let start = cursor
            guard skip(4) else { return nil }
            let values = bytes[start..<cursor]
            return littleEndian
                ? values.reversed().reduce(0) { ($0 << 8) | Int($1) }
                : values.reduce(0) { ($0 << 8) | Int($1) }
        }
    }
}
