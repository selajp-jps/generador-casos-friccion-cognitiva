import { StyleSheet, Text, View } from "@react-pdf/renderer";
import type { ReactElement } from "react";

const BORGONA = "#8D001A";
const TIERRA = "#9E7B56";
const MUTED = "#6B5F56";

export const styles = StyleSheet.create({
  page: {
    paddingTop: 48,
    paddingBottom: 48,
    paddingHorizontal: 52,
    fontSize: 11,
    fontFamily: "Helvetica",
    color: "#241B16",
    lineHeight: 1.5,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: BORGONA,
    color: "#FFFFFF",
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
    letterSpacing: 1,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 3,
    marginBottom: 16,
  },
  title: {
    fontFamily: "Helvetica-Bold",
    fontSize: 22,
    color: BORGONA,
    marginBottom: 12,
  },
  epigrafe: {
    fontFamily: "Helvetica-Oblique",
    fontSize: 11,
    color: MUTED,
    marginBottom: 18,
  },
  heading: {
    fontFamily: "Helvetica-Bold",
    fontSize: 14,
    color: BORGONA,
    marginTop: 18,
    marginBottom: 8,
  },
  subheading: {
    fontFamily: "Helvetica-Bold",
    fontSize: 11.5,
    marginTop: 10,
    marginBottom: 4,
  },
  paragraph: {
    marginBottom: 10,
  },
  meta: {
    marginBottom: 4,
    fontSize: 10,
  },
  metaLabel: {
    fontFamily: "Helvetica-Bold",
  },
  metaValue: {
    color: MUTED,
  },
  bulletRow: {
    flexDirection: "row",
    marginBottom: 5,
    paddingRight: 8,
  },
  bulletDot: {
    width: 12,
    color: TIERRA,
  },
  bulletText: {
    flex: 1,
  },
});

function renderInlineSegments(text: string) {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean);
  return tokens.map((tok, i) => {
    if (tok.startsWith("**") && tok.endsWith("**")) {
      return (
        <Text key={i} style={{ fontFamily: "Helvetica-Bold" }}>
          {tok.slice(2, -2)}
        </Text>
      );
    }
    if (tok.startsWith("*") && tok.endsWith("*")) {
      return (
        <Text key={i} style={{ fontFamily: "Helvetica-Oblique" }}>
          {tok.slice(1, -1)}
        </Text>
      );
    }
    return <Text key={i}>{tok}</Text>;
  });
}

export function ParagraphBlock({ text, bold = false }: { text: string; bold?: boolean }): ReactElement {
  return (
    <Text style={[styles.paragraph, bold ? { fontFamily: "Helvetica-Bold" } : {}]}>
      {renderInlineSegments(text)}
    </Text>
  );
}

export function MultiParagraph({ text }: { text: string }): ReactElement {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <>
      {paragraphs.map((p, i) => (
        <ParagraphBlock key={i} text={p.replace(/\n/g, " ")} />
      ))}
    </>
  );
}

export function Heading({ text }: { text: string }): ReactElement {
  return <Text style={styles.heading}>{text}</Text>;
}

export function SubHeading({ text }: { text: string }): ReactElement {
  return <Text style={styles.subheading}>{text}</Text>;
}

export function Meta({ label, value }: { label: string; value: string }): ReactElement {
  return (
    <Text style={styles.meta}>
      <Text style={styles.metaLabel}>{label}: </Text>
      <Text style={styles.metaValue}>{value}</Text>
    </Text>
  );
}

export function BulletList({ items }: { items: string[] }): ReactElement {
  return (
    <View>
      {items.map((item, i) => (
        <View style={styles.bulletRow} key={i}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={styles.bulletText}>{renderInlineSegments(item)}</Text>
        </View>
      ))}
    </View>
  );
}

export function DocenteBadge(): ReactElement {
  return <Text style={styles.badge}>USO EXCLUSIVO DOCENTE</Text>;
}
