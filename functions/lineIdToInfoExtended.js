export default function lineIdToInfoExtended(lineId) {
    let bgColor, fgColor = "#fff", shortHand = null; 

    switch (lineId) {
        case "bakerloo": bgColor = "#AE6118"; shortHand = "BKL" ; break;
        case "central": bgColor = "#E41F1F"; shortHand = "CEN" ; break;
        case "circle": bgColor = "#F8D42D"; fgColor = "#333"; shortHand = "CIR" ; break;
        case "district": bgColor = "#007229"; shortHand = "DIS" ; break;
        case "dlr": bgColor = "#00BBB4"; fgColor = "#333"; shortHand = "DLR" ; break;
        case "hammersmith-city": bgColor = "#E899A8"; fgColor = "#333"; shortHand = "H&C" ; break;
        case "jubilee": bgColor = "#686E72"; shortHand = "JLE" ; break;
        case "metropolitan": bgColor = "#893267"; shortHand = "MET" ; break;
        case "northern": bgColor = "#222"; shortHand = "NOR" ; break;
        case "piccadilly": bgColor = "#0450A1"; shortHand = "PIC" ; break;
        case "victoria": bgColor = "#009FE0"; shortHand = "VIC" ; break;
        case "waterloo-city": bgColor = "#70C3CE"; fgColor = "#333"; shortHand = "V&C" ; break;
        case "overground": bgColor = "#FF8600"; shortHand = "OVE" ; break;
        case "elizabeth": bgColor = "#6950a1"; shortHand = "ELZ" ; break;
        case "tram": bgColor = "#6CE36C"; shortHand = "TRM" ; break;
        case "liberty": bgColor = "#61686B"; shortHand = "LIB" ; break;
        case "lioness": bgColor = "#FFA600"; fgColor = "#333"; shortHand = "LIN" ; break;
        case "mildmay": bgColor = "#006FE6"; shortHand = "MIL" ; break;
        case "suffragette": bgColor = "#18A95D"; shortHand = "SUF" ; break;
        case "weaver": bgColor = "#9B0058"; shortHand = "WEV" ; break;
        case "windrush": bgColor = "#DC241F"; shortHand = "WIN" ; break;
        case "": bgColor = "#DC241F"; shortHand = "WIN" ; break;
        default: bgColor = "#333"; break;
    }

    return { bgColor, fgColor, shortHand };
}