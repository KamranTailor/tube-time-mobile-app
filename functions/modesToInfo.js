export default function modesToInfo(mode) {
  switch (mode) {
    case "tube":
      return { emoji: "🚇", name: "Tube" };
    case "dlr":
      return { emoji: "🚈", name: "DLR" };
    case "overground":
      return { emoji: "🚆", name: "Overground" };
    case "elizabeth-line":
      return { emoji: "🚆", name: "Elizabeth Line" };
    case "tram":
      return { emoji: "🚊", name: "Tram" };
    case "national-rail":
      return { emoji: "🚆", name: "National Rail" };
    case "bus":
      return { emoji: "🚌", name: "Bus" };
    case "coach":
      return { emoji: "🚍", name: "Coach" };
    case "river-bus":
      return { emoji: "⛴️", name: "River Bus" };
    case "river-tour":
      return { emoji: "🚤", name: "River Tour" };
    case "cycle":
      return { emoji: "🚴", name: "Cycle Hire" };
    case "walking":
      return { emoji: "🚶", name: "Walk" };
    case "cable-car":
      return { emoji: "🚡", name: "Cable Car" };
    case "car":
      return { emoji: "🚗", name: "Car" };
    case "taxi":
      return { emoji: "🚕", name: "Taxi" };
    case "hire-car":
      return { emoji: "🚘", name: "Private Hire Car" };
    case "e-scooter":
      return { emoji: "🛴", name: "E-Scooter" };
    default:
      return { emoji: "❓", name: "Unknown Mode" };
  }
}
