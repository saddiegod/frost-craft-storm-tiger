import AVFoundation
import XCTest
@testable import SHINE

final class ImportPlaybackTests: XCTestCase {
    @MainActor
    func testRealFileImportReopenSeekAndDelete() async throws {
        let temp = try temporaryFolder()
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
        let temp = try temporaryFolder()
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

    @MainActor
    func testPlaybackActuallyStartsAdvancesAndStopsAtEndOfTrack() async throws {
        let temp = try temporaryFolder()
        defer { try? FileManager.default.removeItem(at: temp) }
        let first = temp.appendingPathComponent("Primera.wav")
        let second = temp.appendingPathComponent("Segunda.wav")
        try writeWave(to: first, duration: 2)
        try writeWave(to: second, duration: 3)
        let library = MusicLibrary(disk: LibraryDisk(root: temp.appendingPathComponent("Library")))
        library.load()
        await library.importBatch([first, second])
        let ids = library.catalog.tracks.map(\.id)
        XCTAssertEqual(ids.count, 2)
        let player = MusicPlayer(library: library)
        player.restore()
        player.start(ids, at: try XCTUnwrap(ids.first))
        defer { player.pause() }

        let started = try await waitUntil { player.isPlaying && player.position > 0 }
        XCTAssertTrue(started, player.error ?? "AVPlayer did not start.")
        let advanced = try await waitUntil { player.currentTrack?.id == ids.last && player.isPlaying }
        XCTAssertTrue(advanced, player.error ?? "Playback did not advance.")

        player.cycleRepeat()
        player.setSleepAtEnd()
        let stopped = try await waitUntil { !player.wantsPlayback && !player.sleepAtEnd }
        XCTAssertTrue(stopped)
        XCTAssertEqual(player.currentTrack?.id, ids.last)
        XCTAssertFalse(player.isPlaying)
    }

    @MainActor
    func testMP3ReadsEmbeddedTagsAndArtwork() async throws {
        let temp = try temporaryFolder()
        defer { try? FileManager.default.removeItem(at: temp) }
        let file = temp.appendingPathComponent("Nombre en Archivos.mp3")
        let audio = try XCTUnwrap(Data(base64Encoded: Self.taggedMP3, options: .ignoreUnknownCharacters))
        try audio.write(to: file)
        let library = MusicLibrary(disk: LibraryDisk(root: temp.appendingPathComponent("Library")))
        library.load()
        await library.importBatch([file])
        let track = try XCTUnwrap(library.catalog.tracks.first, library.notice ?? "")
        XCTAssertEqual(track.title, "Título de prueba")
        XCTAssertEqual(track.artist, "Artista de prueba")
        XCTAssertEqual(track.album, "Álbum de prueba")
        XCTAssertEqual(track.genre, "Rock")
        XCTAssertNotNil(library.cover(track.id))
    }

    // A short generated sine wave and a solid-color JPEG with ID3v2.3 tags.
    private static let taggedMP3 = """
        SUQzAwAAAAADbFRJVDIAAAAlAAAB//5UAO0AdAB1AGwAbwAgAGQAZQAgAHAAcgB1AGUAYgBhAAAAVFBFMQAAABMAAABBcnRp
        c3RhIGRlIHBydWViYQBUQUxCAAAAIwAAAf/+wQBsAGIAdQBtACAAZABlACAAcAByAHUAZQBiAGEAAABUQ09OAAAABgAAAFJv
        Y2sAVFNTRQAAAA4AAABMYXZmNjEuNy4xMDMAQVBJQwAAATcAAABpbWFnZS9qcGVnAANGcm9udCBjb3ZlcgD/2P/gABBKRklG
        AAEBAAABAAEAAP/bAEMACgcHCAcGCggICAsKCgsOGBAODQ0OHRUWERgjHyUkIh8iISYrNy8mKTQpISIwQTE0OTs+Pj4lLkRJ
        QzxINz0+O//bAEMBCgsLDg0OHBAQHDsoIig7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7
        Ozs7O//AABEIABAAEAMBIgACEQEDEQH/xAAVAAEBAAAAAAAAAAAAAAAAAAAABf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAU
        AQEAAAAAAAAAAAAAAAAAAAAG/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AvAChk//ZAAAAAAAAAAAAAP/7
        QMAAAAAAAAAAAAAAAAAAAAAAAEluZm8AAAAPAAAADQAABgQALy8vLy8vL0BAQEBAQEBAUlJSUlJSUlJjY2NjY2NjdXV1dXV1
        dXWGhoaGhoaGhpeXl5eXl5epqampqampqbq6urq6urq6y8vLy8vLy93d3d3d3d3d7u7u7u7u7u7/////////AAAAAExhdmM2
        MS4xOQAAAAAAAAAAAAAAACQEkgAAAAAAAAYETMtVtQAAAAAA//sQxAAABHQTVVSQgDCmCa83GiACAAGtOUAAAVk6PVBQCAYJ
        AfB8HwfKAgCAYRB8H9QIOxOH+INwBJP2wGA4HA4AAAAAACiJKpkUZAjpAkgWo/eFAfATG/AilC+oGhL8JA0qCgAYMAD/+xLE
        AoPFWB0gHeAAKJsD40GvaEzMCQC8QASGAOB4Z+72pmMDlmHEESYMAH5gQgYGBSBMYF4DxZq0lYeYIIZk+cS0YX4opqvUomp+
        KKYYQMxz3pn0pmjxm45iQriU4Ju+qjDQ4w4dMdP/+xDEA4PFBB8YDfsiQK2EYoG/bEiDPoMwrxvjUM4cNOsbQwngbTXMAgZu
        qHV+awbJpaHP1/QkQYmImbHBu8aYlw7RwV9cG/wO4YmoT5wjIZ4jGZn5mTwYsLMHjFPgH/q+ijChEw8cMf/7EsQDA8UAHxgN
        +yJAqwQigb9sSKOzPYYwphyTTb5rNLgb8wlwcDSRAQRvJnb4a4TNZ4N/r+hH8xQOM5NTeoQxNRxzhW4hOCMckxOgmjhWUztH
        MwPjL30xUXXRL6gOfs+6MLEDDB8xk//7EMQDg8UAHxgN+yJApwQiga9sSMM4iTCfHSNKTrQ0hRyDCMB1M1QDCnCgd3JsAs2n
        Q5+n6EkDLjTdMD+/zE6GwOH/YI4ShtDE/CVOGYjOkgy9BMsfjEhhdcozBP93qjDCzDljIMzV//sSxAQDxNAfGg17IkCPg+OB
        r2hN9jCAGfM+HSMzxBlTBxBmMJEMCNok56gNMzWeM/p+xm4OCGXHnAdGFmHSajDzZp8h1mFoCQcVeZc+Y40Y2CAQcOVyNTCi
        jDGTHtDTezB5GmM67Voz//sQxAiDxKQfGg17ImCQA+OBr2hNlRnDBoBrAKgcKboxzTgqVm06a/U0AHBzMDDgtzC2DcNS1zQ1
        DA3jC5BFOIsMoeMadMVCAgR/6gYqMAHMCSMMrM3qMF4XUzC75TL0FtMFEFwKIjT/+xLEDQPEmB8cDXsiYISDo8GfZE0RrAnC
        0EPN7aM/qauGAGmKe1BhPhYmkwvqaPoWphQAbHzGZ7JjLGHyDQYwGTCijBGTFtjPfzBnGyM0LcAzKxqjBWBxELQ8ab4B1Pg6
        loU6a/Qx0MH/+xDEFAPEpB8aDXsiYI8D44GvaE1maEHFWmF4GAaqbLxqYBhGF6B6cRUZQ8Ys6YaIDAj/1CwwQLMDGDCDcxuA
        MF4bkzC97TL0GxME0HIYdJkgF6dbQRU0GeVW8HCDNhTiKDC/CxNWJf/7EsQZA8SIHxoN+yJojwPjga9oTe01QQtTC+A4OOpM
        mfMQeMLHBoWGK5EAhgITMCsMhvMEcYQydMWDJjF8MDgGMsMFBgOyOJEOdb6ya/Ws0SHmcBHHRmGAFAauauhqnBTGGCBqcRQZ
        JP/7EMQfA8SEHxwNeyJgjoPjga9oTQYc+YCMFAkN1KoMAEdwCgRmBqB2YNocJhiqsmLcC+YFYAICAXQTqVlulnRQQAABrgMB
        gOBwKAAAAABsgT1eLgI8Il+TP0VllhMHCK4EAQhfgdIA//sSxCSABFQdKBXgACkRk6u3MSACMH4YwEbjkf4gADbcLnxS//jY
        GXHGJQGY//QdBA3TmZ10i/xhEZRAYSYTvRmdmn+f5/oejUaARK+FBQKCgoKL//7VTEFNRTMuMTAwVVVVVVVVVVVV//sQxBsD
        xGQrPB2BgAgAADSAAAAEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV
        VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=
        """

    @MainActor
    private func waitUntil(_ predicate: () -> Bool) async throws -> Bool {
        let clock = ContinuousClock()
        let deadline = clock.now.advanced(by: .seconds(10))
        while !predicate() && clock.now < deadline {
            try await clock.sleep(for: .milliseconds(50))
        }
        return predicate()
    }

    private func temporaryFolder() throws -> URL {
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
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
