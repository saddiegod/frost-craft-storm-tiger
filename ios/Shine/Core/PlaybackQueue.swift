import Foundation

enum RepeatMode: String, Codable, CaseIterable {
    case off, all, one

    var label: String {
        switch self {
        case .off: return "Sin repetición"
        case .all: return "Repetir cola"
        case .one: return "Repetir canción"
        }
    }

    var next: Self {
        switch self {
        case .off: return .all
        case .all: return .one
        case .one: return .off
        }
    }
}

struct PlaybackQueue: Codable, Equatable {
    private(set) var order: [UUID] = []
    private(set) var current: UUID?
    private(set) var shuffled = false
    private var unshuffledUpcoming: [UUID] = []
    var repeatMode: RepeatMode = .off

    private var cursor: Int? { current.flatMap { order.firstIndex(of: $0) } }
    var upcoming: [UUID] { cursor.map { Array(order.dropFirst($0 + 1)) } ?? [] }
    var hasNext: Bool { !upcoming.isEmpty || (repeatMode == .all && !order.isEmpty) }

    mutating func start(_ ids: [UUID], at id: UUID) {
        var seen = Set<UUID>()
        order = ids.filter { seen.insert($0).inserted }
        current = order.contains(id) ? id : order.first
        unshuffledUpcoming = []
        if shuffled, let current {
            unshuffledUpcoming = order.filter { $0 != current }
            order = [current] + unshuffledUpcoming.shuffled()
        }
    }

    mutating func setShuffle(_ enabled: Bool) {
        guard enabled != shuffled else { return }
        shuffled = enabled
        guard let cursor else { return }
        let remaining = upcoming
        if enabled {
            unshuffledUpcoming = remaining
            order = Array(order.prefix(cursor + 1)) + remaining.shuffled()
        } else {
            let known = unshuffledUpcoming.filter { remaining.contains($0) }
            order = Array(order.prefix(cursor + 1)) + known + remaining.filter { !known.contains($0) }
            unshuffledUpcoming = []
        }
    }

    mutating func enqueue(_ id: UUID, next: Bool) {
        guard id != current else { return }
        guard let cursor else { start([id], at: id); return }
        // A track already heard can be added again by moving it out of history.
        order.removeAll { $0 == id }
        let insertion = next ? (self.cursor ?? cursor) + 1 : order.endIndex
        order.insert(id, at: insertion)
        rememberEdits()
    }

    mutating func moveUpcoming(from offsets: IndexSet, to destination: Int) {
        var remaining = upcoming
        guard let cursor, (0...remaining.count).contains(destination),
              offsets.allSatisfy({ remaining.indices.contains($0) }) else { return }
        let moving = offsets.map { remaining[$0] }
        for index in offsets.reversed() { remaining.remove(at: index) }
        let index = destination - offsets.filter { $0 < destination }.count
        remaining.insert(contentsOf: moving, at: index)
        order = Array(order.prefix(cursor + 1)) + remaining
        rememberEdits()
    }

    mutating func removeUpcoming(_ ids: Set<UUID>) {
        let removable = ids.intersection(upcoming)
        retain(Set(order).subtracting(removable))
    }

    mutating func retain(_ ids: Set<UUID>) {
        let successor = upcoming.first(where: ids.contains)
        let previous = cursor.flatMap { order.prefix($0).last(where: ids.contains) }
        if let current, !ids.contains(current) { self.current = successor ?? previous }
        order = order.filter(ids.contains)
        unshuffledUpcoming = unshuffledUpcoming.filter(ids.contains)
    }

    mutating func advance(automatic: Bool) -> UUID? {
        guard let cursor else { return nil }
        if automatic && repeatMode == .one { return current }
        if order.indices.contains(cursor + 1) {
            current = order[cursor + 1]
            return current
        }
        guard repeatMode == .all else { return nil }
        if shuffled, let last = current, order.count > 1 {
            let remainder = order.filter { $0 != last }.shuffled()
            order = remainder + [last]
        }
        current = order.first
        return current
    }

    mutating func previous() -> UUID? {
        guard let cursor, cursor > 0 else { return nil }
        current = order[cursor - 1]
        return current
    }

    mutating func selectUpcoming(_ id: UUID) -> Bool {
        guard upcoming.contains(id) else { return false }
        current = id
        return true
    }

    private mutating func rememberEdits() {
        if shuffled { unshuffledUpcoming = upcoming }
    }
}

struct PlaybackSession: Codable, Equatable {
    var queue = PlaybackQueue()
    var position: Double = 0

    mutating func reconcile(with ids: Set<UUID>) {
        let previous = queue.current
        queue.retain(ids)
        if queue.current != previous || !position.isFinite || position < 0 { position = 0 }
    }
}
