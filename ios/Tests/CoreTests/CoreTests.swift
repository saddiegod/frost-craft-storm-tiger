import Foundation
import XCTest
@testable import ShineCore

final class CoreTests: XCTestCase {
    func testCatalogAndSessionSurviveReopeningAndRemoval() throws {
        let root = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: root) }
        let disk = LibraryDisk(root: root)
        try disk.prepare()
        let tracks = [track("Música"), track("Otra")]
        try FileManager.default.createDirectory(at: disk.folder(tracks[0].id), withIntermediateDirectories: false)
        try Data([1, 2, 3]).write(to: disk.audio(tracks[0]))
        let orphan = UUID()
        try FileManager.default.createDirectory(at: disk.folder(orphan), withIntermediateDirectories: false)
        try Data([4, 5]).write(to: disk.lyrics(orphan))

        var catalog = Catalog(tracks: tracks, favorites: Set(tracks.map(\.id)),
                              playlists: [Playlist(id: UUID(), name: "Casa", tracks: tracks.map(\.id))])
        var session = PlaybackSession()
        session.queue.start(tracks.map(\.id), at: tracks[0].id)
        session.position = 21.5
        try disk.writeCatalog(catalog)
        try disk.writeSession(session)

        let reopened = LibraryDisk(root: root)
        XCTAssertEqual(try reopened.readCatalog(), catalog)
        XCTAssertEqual(try reopened.readSession(), session)
        XCTAssertEqual(try reopened.mediaBytes(), 5)
        XCTAssertTrue(tracks[0].matches("musica pop"))
        XCTAssertFalse(tracks[0].matches("musica jazz"))

        catalog.remove(tracks[0].id)
        try reopened.writeCatalog(catalog)
        var restored = try XCTUnwrap(reopened.readSession())
        restored.reconcile(with: Set(catalog.tracks.map(\.id)))
        XCTAssertEqual(restored.queue.current, tracks[1].id)
        XCTAssertEqual(restored.position, 0)
        XCTAssertEqual(catalog.favorites, [tracks[1].id])
        XCTAssertEqual(catalog.playlists.first?.tracks, [tracks[1].id])
        reopened.reclaimOrphans(keeping: Set(catalog.tracks.map(\.id)))
        XCTAssertEqual(try reopened.mediaBytes(), 0)
    }

    func testCorruptCatalogIsAnErrorAndIsPreserved() throws {
        let root = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: root) }
        let disk = LibraryDisk(root: root)
        try disk.prepare()
        XCTAssertEqual(try disk.readCatalog(), Catalog())
        let invalid = root.appendingPathComponent("library.json")
        let bytes = Data("{corrupt".utf8)
        try bytes.write(to: invalid)
        XCTAssertThrowsError(try disk.readCatalog())
        XCTAssertEqual(try Data(contentsOf: invalid), bytes)
    }

    func testQueueReorderRemovalAndRepeatModes() {
        let a = UUID(), b = UUID(), c = UUID(), d = UUID()
        var queue = PlaybackQueue()
        queue.start([a, b, c, d, d], at: b)
        queue.enqueue(a, next: false)
        queue.moveUpcoming(from: IndexSet(integer: 2), to: 0)
        XCTAssertEqual(queue.upcoming, [a, c, d])
        queue.removeUpcoming([b, c])
        XCTAssertEqual(queue.upcoming, [a, d])
        queue.repeatMode = .one
        XCTAssertEqual(queue.advance(automatic: true), b)
        XCTAssertEqual(queue.advance(automatic: false), a)
        XCTAssertEqual(queue.advance(automatic: false), d)
        XCTAssertNil(queue.advance(automatic: false))
        queue.repeatMode = .all
        XCTAssertEqual(queue.advance(automatic: true), b)
        XCTAssertNil(queue.previous())
    }

    func testShufflePreservesCurrentAndCanRestoreUpcomingOrder() {
        let ids = (0..<30).map { _ in UUID() }
        var queue = PlaybackQueue()
        queue.start(ids, at: ids[2])
        queue.setShuffle(true)
        XCTAssertEqual(queue.current, ids[2])
        XCTAssertEqual(Set(queue.upcoming), Set(ids.dropFirst(3)))
        queue.setShuffle(false)
        XCTAssertEqual(queue.upcoming, Array(ids.dropFirst(3)))
        queue.setShuffle(true)
        queue.start(ids, at: ids[14])
        XCTAssertEqual(queue.order.first, ids[14])
        XCTAssertEqual(Set(queue.order), Set(ids))
        queue.repeatMode = .all
        let cycle = queue.order
        for expected in cycle.dropFirst() {
            let actual = queue.advance(automatic: true)
            XCTAssertEqual(actual, expected)
        }
        XCTAssertTrue(queue.shuffled)
        XCTAssertEqual(queue.repeatMode, .all)
        XCTAssertEqual(queue.current, cycle.last)
        let next = queue.advance(automatic: true)
        XCTAssertEqual(next, queue.order.first)
        XCTAssertNotEqual(next, cycle.last)
    }

    func testEmptyQueueAndEditedShuffle() {
        let a = UUID(), b = UUID(), c = UUID()
        var queue = PlaybackQueue()
        XCTAssertNil(queue.advance(automatic: true))
        queue.enqueue(a, next: false)
        queue.enqueue(b, next: false)
        queue.setShuffle(true)
        queue.enqueue(c, next: true)
        queue.setShuffle(false)
        XCTAssertEqual(queue.upcoming, [c, b])
        queue.retain([b])
        XCTAssertEqual(queue.current, b)
        queue.retain([])
        XCTAssertNil(queue.current)
        XCTAssertFalse(queue.hasNext)
    }

    func testLyricsOffsetsMultipleTimestampsAndCurrentLine() throws {
        let source = "\u{FEFF}[ti:Track]\r\n[00:02.50][00:05.125]Uno\r\n[offset:-100]\r\n[00:04]Dos\r\n[00:60.00]Inválida\r\n[00:07]"
        let decoded = try XCTUnwrap(Lyrics.decode(Data(source.utf8)))
        let lines = Lyrics.parse(decoded)
        XCTAssertEqual(lines.map(\.text), ["Uno", "Dos", "Uno", ""])
        XCTAssertEqual(lines[2].time, 5.025, accuracy: 0.0001)
        XCTAssertNil(Lyrics.current(in: lines, at: 2.39))
        XCTAssertEqual(Lyrics.current(in: lines, at: 2.4)?.text, "Uno")
        XCTAssertEqual(Lyrics.current(in: lines, at: 4)?.text, "Dos")
        XCTAssertEqual(Lyrics.current(in: lines, at: 7)?.text, "")
        XCTAssertNil(Lyrics.decode(Data(repeating: 0, count: Lyrics.maximumBytes + 1)))
        XCTAssertEqual(Lyrics.decode("[00:01]Letra".data(using: .utf16)!), "[00:01]Letra")
    }

    func testFLACVorbisCommentsAndBoundedPictureReading() throws {
        let source = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: source) }
        func field(_ string: String) -> [UInt8] {
            [UInt8(string.utf8.count), 0, 0, 0] + Array(string.utf8)
        }
        var comments = field("Shine") + [3, 0, 0, 0]
        comments += field("ARTIST=Prueba")
        comments += field("GENRE=Pop")
        comments += field("INVALID")
        let fakeArtwork: [UInt8] = [0xFF, 0xD8, 0xFF, 0xD9]
        var picture: [UInt8] = [0, 0, 0, 3] + [0, 0, 0, 0] + [0, 0, 0, 0]
        picture += [UInt8](repeating: 0, count: 16)
        picture += [0, 0, 0, UInt8(fakeArtwork.count)] + fakeArtwork
        func block(_ type: UInt8, payload: [UInt8]) -> [UInt8] {
            [type, 0, 0, UInt8(payload.count)] + payload
        }
        let magic = Array("fLaC".utf8)
        try Data(magic + block(4, payload: comments) + block(0x86, payload: picture)).write(to: source)
        let metadata = try FLACMetadata(file: source)
        XCTAssertEqual(metadata.tags, ["ARTIST": "Prueba", "GENRE": "Pop"])
        XCTAssertEqual(metadata.picture, Data(fakeArtwork))

        try Data(magic + block(0x86, payload: Array(picture.dropLast(1)))).write(to: source)
        XCTAssertNil(try FLACMetadata(file: source).picture)
    }

    private func track(_ title: String) -> Track {
        Track(id: UUID(), fileExtension: "mp3", filename: title + ".mp3",
              title: title, artist: "Artista", album: "Disco", genre: "Pop", duration: 240,
              bytes: 100, fingerprint: title)
    }
}
