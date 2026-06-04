export const analysisToClipboardText = (analysis) => {
  if (!analysis) return "";

  const sections = [];

  if (analysis.title) {
    sections.push(analysis.title);
  }

  if (analysis.summary) {
    sections.push(analysis.summary);
  }

  if (analysis.keyPoints?.length) {
    sections.push(
      ["Key points", ...analysis.keyPoints.map((point) => `- ${point}`)].join("\n")
    );
  }

  if (analysis.actionItems?.length) {
    sections.push(
      ["Action items", ...analysis.actionItems.map((item) => `- ${item}`)].join("\n")
    );
  }

  return sections.filter(Boolean).join("\n\n");
};

export const getAnalysisCharacterCount = (analysis) =>
  analysisToClipboardText(analysis).length;
