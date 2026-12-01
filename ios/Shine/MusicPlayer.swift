import AVFoundation
import MediaPlayer
import SwiftUI
import UIKit

@MainActor
final class PlaybackClock: ObservableObject {
    @Published var position = 0.0
}

@MainActor
final class MusicPlayer: ObservableObject {
    @Published private(set) var queue = PlaybackQueue()
    @Published private(set) var currentTrack: Track?
    let clock = PlaybackClock()
    private(set) var position: Double {
        get { clock.position }
        set { if clock.position != newValue { clock.position = newValue } }
    }
    @Published private(set) var isPlaying = false
    @Published private(set) var wantsPlayback = false
    @Published private(set) var sleepDeadline: Date?
    @Published private(set) var sleepAtEnd = false
    @Published var error: String?

    private let library: MusicLibrary
    private var player = AVPlayer()
    private var periodic: Any?
    private var observations: [NSKeyValueObservation] = []
    private var itemObservation: NSKeyValueObservation?
    private var notifications: [NSObjectProtocol] = []
    private var remoteTargets: [(MPRemoteCommand, Any)] = []
    private var didRestore = false
    private var activated = false
    private var playedHere = false
    private var interruptedPlayback = false
    private var isInterrupted = false
    private var seekGeneration = 0
    private var pendingSeek: Double?
    private var seeking = false
    private var sleepTimer: DispatchSourceTimer?
    private var lastSave = Date.distantPast
    private var artworkID: UUID?
    private var artwork: MPMediaItemArtwork?

    init(library: MusicLibrary) {
        self.library = library
        observePlayer()
        observeSystem()
        registerCommands()
    }

    deinit {
        if let periodic { player.removeTimeObserver(periodic) }
        for notification in notifications { NotificationCenter.default.removeObserver(notification) }
        for (command, target) in remoteTargets { command.removeTarget(target) }
        sleepTimer?.cancel()
    }

    var duration: Double { currentTrack?.duration ?? 0 }
    var loading: Bool { wantsPlayback && !isPlaying }

    func restore() {
        guard library.ready, !didRestore else { return }
        didRestore = true
        do {
            var session = try library.disk.readSession() ?? PlaybackSession()
            session.reconcile(with: library.ids)
            queue = session.queue
            loadCurrent(at: session.position, play: false, persist: false)
        } catch {
            error = "No se pudo recuperar la última reproducción. \(error.localizedDescription)"
        }
    }

    func start(_ ids: [UUID], at id: UUID) {
        queue.start(ids.filter { library.track($0) != nil }, at: id)
        loadCurrent(play: true)
    }

    func toggle() { if wantsPlayback { pause() } else { resume() } }

    func resume() {
        guard currentTrack != nil, !isInterrupted else { return }
        if player.currentItem?.status == .failed {
            loadCurrent(at: position, play: true)
            return
        }
        if let deadline = sleepDeadline, deadline <= Date() { cancelSleep() }
        if position >= duration - 0.05 { seek(to: 0) }
        wantsPlayback = true
        startIfReady()
    }

    func pause() {
        interruptedPlayback = false
        wantsPlayback = false
        player.pause()
        isPlaying = false
        sampleTime()
        save()
        updateNowPlaying()
    }

    func next() {
        guard queue.advance(automatic: false) != nil else { return }
        loadCurrent(play: wantsPlayback)
    }

    func previous() {
        if position > 3 || queue.previous() == nil {
            seek(to: 0)
        } else {
            loadCurrent(play: wantsPlayback)
        }
    }

    func seek(to time: Double) {
        guard time.isFinite, let item = player.currentItem else { return }
        let target = min(max(time, 0), duration)
        position = target
        performSeek(item, to: target)
        save()
        updateNowPlaying()
    }

    func toggleShuffle() {
        queue.setShuffle(!queue.shuffled)
        save()
        updateNowPlaying()
    }

    func cycleRepeat() {
        queue.repeatMode = queue.repeatMode.next
        save()
        updateNowPlaying()
    }

    func enqueue(_ id: UUID, next: Bool) {
        guard library.track(id) != nil else { return }
        queue.enqueue(id, next: next)
        if currentTrack == nil { loadCurrent(play: false) }
        save()
        updateNowPlaying()
    }

    func moveUpcoming(from offsets: IndexSet, to destination: Int) {
        queue.moveUpcoming(from: offsets, to: destination)
        save()
        updateNowPlaying()
    }

    func removeUpcoming(_ ids: Set<UUID>) {
        queue.removeUpcoming(ids)
        save()
        updateNowPlaying()
    }

    func playUpcoming(_ id: UUID) {
        guard queue.selectUpcoming(id) else { return }
        loadCurrent(play: true)
    }

    func libraryDidDeleteTrack() {
        let previous = queue.current
        let hasSuccessor = queue.upcoming.contains { library.track($0) != nil }
        queue.retain(library.ids)
        if queue.current != previous {
            loadCurrent(play: wantsPlayback && (hasSuccessor || queue.repeatMode == .all) && queue.current != nil)
        } else {
            save()
            updateNowPlaying()
        }
    }

    func setSleep(minutes: Int) {
        cancelSleep()
        let seconds = minutes * 60
        sleepDeadline = Date().addingTimeInterval(Double(seconds))
        let timer = DispatchSource.makeTimerSource(queue: .main)
        timer.schedule(deadline: .now() + .seconds(seconds), leeway: .milliseconds(200))
        timer.setEventHandler { [weak self] in Task { @MainActor in self?.checkSleep() } }
        sleepTimer = timer
        timer.resume()
    }

    func setSleepAtEnd() {
        cancelSleep()
        sleepAtEnd = true
    }

    func cancelSleep() {
        sleepTimer?.cancel()
        sleepTimer = nil
        sleepDeadline = nil
        sleepAtEnd = false
    }

    func save(reportFailure: Bool = true) {
        guard didRestore else { return }
        lastSave = Date()
        do { try library.disk.writeSession(PlaybackSession(queue: queue, position: position)) }
        catch {
            if reportFailure { self.error = "No se pudo guardar la posición de reproducción." }
        }
    }

    func sceneChanged(isBackgrounded: Bool) {
        guard didRestore else { return }
        checkSleep()
        sampleTime()
        save()
        if isBackgrounded && !wantsPlayback { deactivate() }
    }

    private func loadCurrent(at time: Double = 0, play: Bool, persist: Bool = true) {
        player.pause()
        itemObservation = nil
        seekGeneration += 1
        seeking = false
        pendingSeek = nil
        isPlaying = false
        wantsPlayback = play
        currentTrack = library.track(queue.current)
        position = min(max(0, time), duration)
        guard let track = currentTrack else {
            player.replaceCurrentItem(with: nil)
            wantsPlayback = false
            cancelSleep()
            deactivate()
            updateNowPlaying()
            if persist { save() }
            return
        }

        let item = AVPlayerItem(url: library.disk.audio(track))
        pendingSeek = position > 0 ? position : nil
        player.replaceCurrentItem(with: item)
        itemObservation = item.observe(\.status, options: [.initial, .new]) { [weak self] item, _ in
            Task { @MainActor in self?.itemChanged(item) }
        }
        if persist { save() }
        updateNowPlaying()
    }

    private func itemChanged(_ item: AVPlayerItem) {
        guard item === player.currentItem else { return }
        switch item.status {
        case .readyToPlay:
            if let target = pendingSeek { performSeek(item, to: target) }
            else { startIfReady() }
        case .failed:
            pendingSeek = nil
            seeking = false
            failed(item.error)
        default: break
        }
    }

    private func performSeek(_ item: AVPlayerItem, to target: Double) {
        guard item.status == .readyToPlay else { pendingSeek = target; return }
        pendingSeek = nil
        seeking = true
        seekGeneration += 1
        let generation = seekGeneration
        item.cancelPendingSeeks()
        let tolerance = CMTime(value: 1, timescale: 20)
        player.seek(to: CMTime(seconds: target, preferredTimescale: 600), toleranceBefore: tolerance, toleranceAfter: tolerance) {
            [weak self] _ in
            Task { @MainActor in
                guard let self, generation == self.seekGeneration else { return }
                self.seeking = false
                self.sampleTime()
                self.startIfReady()
                self.updateNowPlaying()
            }
        }
    }

    private func startIfReady() {
        guard wantsPlayback, !isInterrupted, !seeking, pendingSeek == nil,
              player.currentItem?.status == .readyToPlay else { return }
        guard !checkSleep() else { return }
        do {
            if !activated {
                let session = AVAudioSession.sharedInstance()
                try session.setCategory(.playback, mode: .default)
                try session.setActive(true)
                activated = true
            }
            playedHere = true
            player.play()
            updateNowPlaying()
        } catch {
            failed(error)
        }
    }

    private func deactivate() {
        guard activated else { return }
        try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
        activated = false
    }

    private func failed(_ underlying: Error?) {
        pause()
        deactivate()
        let detail = underlying.map { " \($0.localizedDescription)" } ?? ""
        error = "No se pudo reproducir «\(currentTrack?.title ?? "esta canción")»." + detail
    }

    private func finished(_ item: AVPlayerItem) {
        guard item === player.currentItem else { return }
        if sleepAtEnd || checkSleep() {
            cancelSleep()
            pause()
            deactivate()
            return
        }
        guard wantsPlayback else { return }
        guard queue.advance(automatic: true) != nil else {
            pause()
            deactivate()
            return
        }
        loadCurrent(play: true)
    }

    @discardableResult
    private func checkSleep() -> Bool {
        guard let deadline = sleepDeadline, deadline <= Date() else { return false }
        cancelSleep()
        pause()
        deactivate()
        return true
    }

    private func sampleTime() {
        guard pendingSeek == nil, !seeking, player.currentItem?.status == .readyToPlay else { return }
        let time = player.currentTime().seconds
        if time.isFinite { position = min(duration, max(0, time)) }
    }

    private func observePlayer() {
        player.automaticallyWaitsToMinimizeStalling = false
        player.allowsExternalPlayback = true
        observations = [player.observe(\.timeControlStatus, options: [.new]) { [weak self] _, _ in
            Task { @MainActor in
                guard let self else { return }
                self.isPlaying = self.wantsPlayback && self.player.timeControlStatus == .playing
                self.updateNowPlaying()
            }
        }]
        periodic = player.addPeriodicTimeObserver(forInterval: CMTime(value: 1, timescale: 4), queue: .main) {
            [weak self] _ in
            Task { @MainActor in
                guard let self else { return }
                self.sampleTime()
                if !self.checkSleep(), self.wantsPlayback, Date().timeIntervalSince(self.lastSave) >= 5 {
                    self.save(reportFailure: false)
                }
            }
        }
    }

    private func observeSystem() {
        listen(AVAudioSession.interruptionNotification) { player, note in player.interruption(note) }
        listen(AVAudioSession.routeChangeNotification) { player, note in player.routeChanged(note) }
        listen(AVAudioSession.mediaServicesWereLostNotification) { player, _ in player.pause(); player.activated = false }
        listen(AVAudioSession.mediaServicesWereResetNotification) { player, _ in player.rebuild() }
        listen(AVPlayerItem.didPlayToEndTimeNotification) { player, note in
            if let item = note.object as? AVPlayerItem { player.finished(item) }
        }
        listen(AVPlayerItem.failedToPlayToEndTimeNotification) { player, note in
            guard let item = note.object as? AVPlayerItem, item === player.player.currentItem else { return }
            player.failed(note.userInfo?[AVPlayerItemFailedToPlayToEndTimeErrorKey] as? Error)
        }
    }

    private func listen(_ name: Notification.Name, action: @escaping @MainActor (MusicPlayer, Notification) -> Void) {
        notifications.append(NotificationCenter.default.addObserver(forName: name, object: nil, queue: .main) {
            [weak self] notification in
            MainActor.assumeIsolated {
                if let self { action(self, notification) }
            }
        })
    }

    private func interruption(_ notification: Notification) {
        guard let raw = notification.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
              let type = AVAudioSession.InterruptionType(rawValue: raw) else { return }
        switch type {
        case .began:
            let rawReason = notification.userInfo?[AVAudioSessionInterruptionReasonKey] as? UInt
            let reason = rawReason.flatMap(AVAudioSession.InterruptionReason.init(rawValue:))
            if reason == .sceneWasBackgrounded || reason == .routeDisconnected || reason == .appWasSuspended {
                isInterrupted = false
                activated = false
                pause()
                return
            }
            guard !isInterrupted else { return }
            isInterrupted = true
            let wasPlaying = wantsPlayback
            pause()
            interruptedPlayback = wasPlaying
            activated = false
        case .ended:
            isInterrupted = false
            let rawOptions = notification.userInfo?[AVAudioSessionInterruptionOptionKey] as? UInt ?? 0
            let shouldResume = AVAudioSession.InterruptionOptions(rawValue: rawOptions).contains(.shouldResume)
            let resumeAfterInterruption = interruptedPlayback
            interruptedPlayback = false
            if resumeAfterInterruption && shouldResume && !checkSleep() { resume() }
        @unknown default: break
        }
    }

    private func routeChanged(_ notification: Notification) {
        guard let raw = notification.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt,
              AVAudioSession.RouteChangeReason(rawValue: raw) == .oldDeviceUnavailable,
              let previous = notification.userInfo?[AVAudioSessionRouteChangePreviousRouteKey] as? AVAudioSessionRouteDescription else { return }
        let privatePorts: Set<AVAudioSession.Port> = [.headphones, .bluetoothA2DP, .bluetoothLE, .bluetoothHFP, .airPlay, .usbAudio]
        let outputs = AVAudioSession.sharedInstance().currentRoute.outputs
        if previous.outputs.contains(where: { port in
            privatePorts.contains(port.portType) && !outputs.contains { $0.uid == port.uid }
        }) { pause() }
    }

    private func rebuild() {
        if let periodic { player.removeTimeObserver(periodic) }
        observations = []
        player = AVPlayer()
        activated = false
        isInterrupted = false
        interruptedPlayback = false
        observePlayer()
        loadCurrent(at: position, play: false)
    }

    private func registerCommands() {
        let center = MPRemoteCommandCenter.shared()
        bind(center.playCommand) { player, _ in player.resume() }
        bind(center.pauseCommand) { player, _ in player.pause() }
        bind(center.togglePlayPauseCommand) { player, _ in player.toggle() }
        bind(center.nextTrackCommand) { player, _ in player.next() }
        bind(center.previousTrackCommand) { player, _ in player.previous() }
        bind(center.changePlaybackPositionCommand) { player, event in
            if let seconds = event as? MPChangePlaybackPositionCommandEvent { player.seek(to: seconds.positionTime) }
        }
        updateNowPlaying()
    }

    private func bind(_ command: MPRemoteCommand, action: @escaping @MainActor (MusicPlayer, MPRemoteCommandEvent) -> Void) {
        let target = command.addTarget { [weak self] event in
            guard self != nil else { return .noActionableNowPlayingItem }
            // Some accessories send commands on a MediaPlayer worker thread.
            Task { @MainActor [weak self] in
                if let self { action(self, event) }
            }
            return .success
        }
        remoteTargets.append((command, target))
    }

    private func updateNowPlaying() {
        let center = MPRemoteCommandCenter.shared()
        let available = playedHere && currentTrack != nil
        center.playCommand.isEnabled = available
        center.pauseCommand.isEnabled = available
        center.togglePlayPauseCommand.isEnabled = available
        center.nextTrackCommand.isEnabled = available && queue.hasNext
        center.previousTrackCommand.isEnabled = available
        center.changePlaybackPositionCommand.isEnabled = available && duration > 0
        guard playedHere, let track = currentTrack else {
            MPNowPlayingInfoCenter.default().nowPlayingInfo = nil
            artwork = nil
            artworkID = nil
            return
        }
        if artworkID != track.id {
            artworkID = track.id
            artwork = library.cover(track.id).map { image in
                MPMediaItemArtwork(boundsSize: image.size) { _ in image }
            }
        }
        var info: [String: Any] = [
            MPMediaItemPropertyTitle: track.title,
            MPMediaItemPropertyArtist: track.displayedArtist,
            MPMediaItemPropertyAlbumTitle: track.album,
            MPMediaItemPropertyPlaybackDuration: duration,
            MPNowPlayingInfoPropertyElapsedPlaybackTime: position,
            MPNowPlayingInfoPropertyPlaybackRate: isPlaying ? 1.0 : 0.0,
            MPNowPlayingInfoPropertyMediaType: MPNowPlayingInfoMediaType.audio.rawValue
        ]
        info[MPMediaItemPropertyArtwork] = artwork
        MPNowPlayingInfoCenter.default().nowPlayingInfo = info
    }
}
