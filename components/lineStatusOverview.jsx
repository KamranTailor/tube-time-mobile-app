import { StyleSheet, Text, View } from 'react-native'
import React from 'react'

const LineStatusOverview = ({ lineName, lineId, lineStatuses }) => {
    const statusSeverity = lineStatuses[0]?.statusSeverity;

    let status = "";
    let color = "";
    let icon = "";
    let bgColor = "";
    let fgColor = "#fff";

    if (statusSeverity === 0) { status = 'Special Service'; color = 'red'; icon = "⚠️";
    } else if (statusSeverity === 1) { status = 'Closed'; color = 'red'; icon = "⛔️";
    } else if (statusSeverity === 2) { status = 'Suspended'; color = 'orange'; icon = "⛔️";
    } else if (statusSeverity === 3) { status = 'Part Suspended'; color = 'orange'; icon = "⛔️";
    } else if (statusSeverity === 4) { status = 'Planned Closure'; color = 'orange'; icon = "🏗️";
    } else if (statusSeverity === 5) { status = 'Part Closure'; color = 'orange'; icon = "⛔️";
    } else if (statusSeverity === 6) { status = 'Severe Delays'; color = 'red'; icon = "⚠️";
    } else if (statusSeverity === 7) { status = 'Reduced Service'; color = 'red'; icon = "⚠️";
    } else if (statusSeverity === 8) { status = 'Bus Service'; color = 'orange'; icon = "🚌";
    } else if (statusSeverity === 9) { status = 'Minor Delays';  color = 'orange'; icon = "⚠️";
    } else if (statusSeverity === 10) { status = 'Good Service'; color = 'green'; icon = "✅" }

    if ((statusSeverity === 0 || statusSeverity === 6|| statusSeverity === 7|| statusSeverity === 9 ) 
        && lineId === 'circle') {
            icon = "⛔️";
    }
    // Define line background colours manually:
    switch (lineId) {
        case "bakerloo": bgColor = "#AE6118"; break;
        case "central": bgColor = "#E41F1F"; break;
        case "circle": bgColor = "#F8D42D"; fgColor = "#333"; break;
        case "district": bgColor = "#007229"; break;
        case "dlr": bgColor = "#00BBB4"; fgColor = "#333"; break;
        case "hammersmith-city": bgColor = "#E899A8"; fgColor = "#333"; break;
        case "jubilee": bgColor = "#686E72"; break;
        case "metropolitan": bgColor = "#893267"; break;
        case "northern": bgColor = "#222";  break;
        case "piccadilly": bgColor = "#0450A1"; break;
        case "victoria": bgColor = "#009FE0"; break;
        case "waterloo-city": bgColor = "#70C3CE"; fgColor = "#333"; break;
        case "overground": bgColor = "#FF8600"; break;
        case "elizabeth": bgColor = "#6950a1"; break;
        case "tram": bgColor = "#6CE36C"; fgColor = "#333"; break;
        case "liberty": bgColor = "#61686B"; break;
        case "lioness": bgColor = "#FFA600"; fgColor = "#333"; break;
        case "mildmay": bgColor = "#006FE6"; break;
        case "suffragette": bgColor = "#18A95D"; break;
        case "weaver": bgColor = "#9B0058"; break;
        case "windrush": bgColor = "#DC241F"; break;
        default: bgColor = "#333";  break;
    }

    return (
        <View style={{
            backgroundColor: bgColor,
            padding: 15,
            borderRadius: 18,
            marginBottom: 10
        }}>
            <Text style={{ color: fgColor, fontSize: 22, fontWeight: 600 }}>{lineName}</Text>
            <Text style={{ color: fgColor, fontSize: 16, marginTop: 2 }}>{icon} {status}</Text>
        </View>
    )
}

export default LineStatusOverview

const styles = StyleSheet.create({})
