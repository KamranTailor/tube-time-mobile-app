export default function lineIdToInfo(lineId) {
    let bgColor, fgColor = "#fff", shortHand = null, name = "Unknown Line"; 

    switch (lineId) {
        case "bakerloo": bgColor = "#AE6118"; shortHand = "BKL"; name = "Bakerloo Line"; break;
        case "central": bgColor = "#E41F1F"; shortHand = "CEN"; name = "Central Line"; break;
        case "circle": bgColor = "#F8D42D"; fgColor = "#333"; shortHand = "CIR"; name = "Circle Line"; break;
        case "district": bgColor = "#007229"; shortHand = "DIS"; name = "District Line"; break;
        case "dlr": bgColor = "#00BBB4"; fgColor = "#333"; shortHand = "DLR"; name = "Docklands Light Railway (DLR)"; break;
        case "hammersmith-city": bgColor = "#E899A8"; fgColor = "#333"; shortHand = "H&C"; name = "Hammersmith & City Line"; break;
        case "jubilee": bgColor = "#686E72"; shortHand = "JLE"; name = "Jubilee Line"; break;
        case "metropolitan": bgColor = "#893267"; shortHand = "MET"; name = "Metropolitan Line"; break;
        case "northern": bgColor = "#000000"; shortHand = "NOR"; name = "Northern Line"; break;
        case "piccadilly": bgColor = "#0450A1"; shortHand = "PIC"; name = "Piccadilly Line"; break;
        case "victoria": bgColor = "#009FE0"; shortHand = "VIC"; name = "Victoria Line"; break;
        case "waterloo-city": bgColor = "#70C3CE"; fgColor = "#333"; shortHand = "W&C"; name = "Waterloo & City Line"; break;
        case "overground": bgColor = "#FF8600"; shortHand = "OVE"; name = "London Overground"; break;
        case "elizabeth": bgColor = "#6950a1"; shortHand = "ELZ"; name = "Elizabeth Line"; break;
        case "tram": bgColor = "#6CE36C"; shortHand = "TRM"; name = "London Trams"; break;
        case "liberty": bgColor = "#61686B"; shortHand = "LIB"; name = "Liberty Line"; break;
        case "lioness": bgColor = "#FFA600"; fgColor = "#333"; shortHand = "LIN"; name = "Lioness Line"; break;
        case "mildmay": bgColor = "#006FE6"; shortHand = "MIL"; name = "Mildmay Line"; break;
        case "suffragette": bgColor = "#18A95D"; shortHand = "SUF"; name = "Suffragette Line"; break;
        case "weaver": bgColor = "#9B0058"; shortHand = "WEV"; name = "Weaver Line"; break;
        case "windrush": bgColor = "#DC241F"; shortHand = "WIN"; name = "Windrush Line"; break;
        default: bgColor = "#333"; ; shortHand = "NRL"; name = "National Rail"; break;
    }

    return { bgColor, fgColor, shortHand, name };
}
