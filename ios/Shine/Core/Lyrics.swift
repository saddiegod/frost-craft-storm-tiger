import Foundation

struct LyricLine: Equatable, Identifiable {
    let id: Int
    let time: Double
    let text: String
}

enum Lyrics {
    static let maximumBytes = 2 * 1024 * 1024

    static func decode(_ data: Data) -> String? {
        guard data.count <= maximumBytes else { return nil }
        var text = String(data: data, encoding: .utf8)
        if data.starts(with: [0xFF, 0xFE]) || data.starts(with: [0xFE, 0xFF]) {
            text = String(data: data, encoding: .utf16)
        }
        return text
    }

    static func parse(_ text: String) -> [LyricLine] {
        var entries: [(Double, String)] = []
        var offset = 0.0
        for raw in text.split(whereSeparator: \.isNewline) {
            var line = raw.trimmingCharacters(in: .whitespaces.union(CharacterSet(charactersIn: "\u{FEFF}")))
            if line.lowercased().hasPrefix("[offset:"), line.hasSuffix("]"),
               let milliseconds = Int(line.dropFirst(8).dropLast().trimmingCharacters(in: .whitespaces)) {
                offset = Double(milliseconds) / 1000
                continue
            }
            var times: [Double] = []
            while line.hasPrefix("["), let close = line.firstIndex(of: "]"),
                  let time = timestamp(line[line.index(after: line.startIndex)..<close]) {
                times.append(time)
                line = String(line[line.index(after: close)...])
            }
            let words = line.trimmingCharacters(in: .whitespaces)
            entries.append(contentsOf: times.map { ($0, words) })
        }
        return entries.enumerated().map {
            LyricLine(id: $0.offset, time: max(0, $0.element.0 + offset), text: $0.element.1)
        }.sorted { ($0.time, $0.id) < ($1.time, $1.id) }
    }

    static func current(in lines: [LyricLine], at time: Double) -> LyricLine? {
        var start = 0
        var end = lines.count
        while start < end {
            let middle = start + (end - start) / 2
            if lines[middle].time <= time { start = middle + 1 } else { end = middle }
        }
        return start > 0 ? lines[start - 1] : nil
    }

    private static func timestamp(_ tag: Substring) -> Double? {
        let parts = tag.split(separator: ":", omittingEmptySubsequences: false)
        guard parts.count == 2, let minutes = Int(parts[0]), minutes >= 0 else { return nil }
        let fraction = parts[1].split(whereSeparator: { $0 == "." || $0 == "," })
        guard (1...2).contains(fraction.count), let seconds = Int(fraction[0]),
              (0..<60).contains(seconds) else { return nil }
        var decimal = 0.0
        if fraction.count == 2 {
            guard (1...3).contains(fraction[1].count), let value = Int(fraction[1]), value >= 0 else { return nil }
            decimal = Double(value) / pow(10, Double(fraction[1].count))
        }
        return Double(minutes) * 60 + Double(seconds) + decimal
    }
}
