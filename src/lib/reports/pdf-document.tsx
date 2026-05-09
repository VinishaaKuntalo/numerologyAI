import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { NumerologyChart } from "@/lib/numerology";

const styles = StyleSheet.create({
  page: {
    padding: 48,
    fontSize: 11,
    fontFamily: "Helvetica",
    color: "#0b0b12",
    backgroundColor: "#f6f4ff",
  },
  title: {
    fontSize: 26,
    marginBottom: 8,
    letterSpacing: 1,
  },
  subtitle: { fontSize: 12, color: "#4c3e7a", marginBottom: 24 },
  row: { flexDirection: "row", marginBottom: 6 },
  label: { width: 120, fontWeight: 700 },
  card: {
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#ffffffaa",
    borderWidth: 1,
    borderColor: "#d9d2ff",
  },
  cardTitle: { fontSize: 13, marginBottom: 8, fontWeight: 700 },
});

export function ReportDocument(props: { displayName: string; chart: NumerologyChart }) {
  const { displayName, chart } = props;
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>{displayName}</Text>
        <Text style={styles.subtitle}>
          Destiny Codex · {chart.system} · {chart.birthDate}
        </Text>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Core signature</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Life Path</Text>
            <Text>
              {chart.lifePath.value}
              {chart.lifePath.isMaster ? " (master)" : ""}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Destiny</Text>
            <Text>
              {chart.destiny.value}
              {chart.destiny.isMaster ? " (master)" : ""}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Soul Urge</Text>
            <Text>
              {chart.soulUrge.value}
              {chart.soulUrge.isMaster ? " (master)" : ""}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Personality</Text>
            <Text>
              {chart.personality.value}
              {chart.personality.isMaster ? " (master)" : ""}
            </Text>
          </View>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Cycles · today (UTC reference)</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Personal Year</Text>
            <Text>{chart.personalYear.value}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Personal Month</Text>
            <Text>{chart.personalMonth.value}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Personal Day</Text>
            <Text>{chart.personalDay.value}</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}
