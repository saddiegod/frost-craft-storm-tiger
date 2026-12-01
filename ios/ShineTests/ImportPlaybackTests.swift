import AVFoundation
import XCTest
@testable import SHINE

final class ImportPlaybackTests: XCTestCase {
    @MainActor
    func testRealFileImportReopenSeekAndDelete() async throws {
        let temp = temporaryFolder()
        defer { try? FileManager.default.removeItem(at: temp) }
        let disk = LibraryDisk(root: temp.appendingPathComponent("Library"))
        let song = temp.appendingPathComponent("Canción de prueba.wav")
        let lyric = temp.appendingPathComponent("Canción de prueba.lrc")
        try writeWave(to: song, duration: 4)
        try Data("[00:00.20]Primera\n[00:02.00]Segunda".utf8).write(to: lyric)

        let library = MusicLibrary(disk: disk)
        library.load()
        XCTAssertTrue(library.ready)
        await library.importBatch([song, lyric])
        let first = try XCTUnwrap(library.catalog.tracks.first)
        XCTAssertEqual(first.title, "Canción de prueba")
        XCTAssertEqual(first.duration, 4, accuracy: 0.05)
        XCTAssertTrue(first.hasLyrics)
        XCTAssertTrue(FileManager.default.fileExists(atPath: disk.audio(first).path))

        let reopened = MusicLibrary(disk: disk)
        reopened.load()
        XCTAssertEqual(reopened.catalog.tracks, [first])
        XCTAssertEqual(reopened.lyricLines(first.id).map(\.text), ["Primera", "Segunda"])

        var session = PlaybackSession()
        session.queue.start([first.id], at: first.id)
        session.position = 1.5
        try disk.writeSession(session)
        let player = MusicPlayer(library: reopened)
        player.restore()
        XCTAssertEqual(player.currentTrack?.id, first.id)
        XCTAssertFalse(player.wantsPlayback)
        XCTAssertEqual(player.position, 1.5, accuracy: 0.05)
        player.seek(to: 2)
        XCTAssertEqual(try disk.readSession()?.position, 2)

        reopened.delete(first.id, afterCommit: player.libraryDidDeleteTrack)
        XCTAssertNil(player.currentTrack)
        XCTAssertTrue(try disk.readCatalog().tracks.isEmpty)
        XCTAssertFalse(FileManager.default.fileExists(atPath: disk.audio(first).path))
        XCTAssertTrue(FileManager.default.fileExists(atPath: song.path))
    }

    @MainActor
    func testBatchRejectsInvalidAudioAndDuplicateWithoutLeavingCopies() async throws {
        let temp = temporaryFolder()
        defer { try? FileManager.default.removeItem(at: temp) }
        let disk = LibraryDisk(root: temp.appendingPathComponent("Library"))
        let good = temp.appendingPathComponent("Primera.wav")
        let duplicate = temp.appendingPathComponent("Copia.wav")
        let invalid = temp.appendingPathComponent("Inválida.mp3")
        try writeWave(to: good, duration: 1)
        try FileManager.default.copyItem(at: good, to: duplicate)
        try Data("contenido inválido".utf8).write(to: invalid)

        let library = MusicLibrary(disk: disk)
        library.load()
        await library.importBatch([invalid, good, duplicate])
        XCTAssertEqual(library.catalog.tracks.count, 1)
        XCTAssertTrue(library.notice?.contains("Inválida.mp3") == true)
        XCTAssertTrue(library.notice?.contains("Copia.wav") == true)
        XCTAssertEqual(try FileManager.default.contentsOfDirectory(atPath: disk.media.path).count, 1)
    }

    private func temporaryFolder() -> URL {
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try! FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        return folder
    }

    private func writeWave(to url: URL, duration: Int) throws {
        let format = try XCTUnwrap(AVAudioFormat(standardFormatWithSampleRate: 44_100, channels: 1))
        let frames = AVAudioFrameCount(duration * 44_100)
        let buffer = try XCTUnwrap(AVAudioPCMBuffer(pcmFormat: format, frameCapacity: frames))
        buffer.frameLength = frames
        let samples = try XCTUnwrap(buffer.floatChannelData?[0])
        for index in 0..<Int(frames) {
            samples[index] = Float(0.05 * sin(Double(index) * 2 * .pi * 440 / 44_100))
        }
        let file = try AVAudioFile(forWriting: url, settings: format.settings)
        try file.write(from: buffer)
    }
}
