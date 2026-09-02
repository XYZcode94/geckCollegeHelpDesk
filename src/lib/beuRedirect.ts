export interface BEURedirectParams {
  semesterNumber: number;
  sessionYear: string;
  examHeld: string;
  examId: string;
  title: string;
}

export function buildBEUResultUrl({
  semesterNumber,
  sessionYear,
  examHeld,
  examId,
  title,
}: BEURedirectParams): string {
  const payload = {
    semester: Number(semesterNumber),
    session: String(sessionYear),
    exam_held: String(examHeld),
    exam_id: String(examId),
  };

  const jsonString = JSON.stringify(payload);
  const base64Encoded =
    typeof window !== "undefined"
      ? window.btoa(jsonString)
      : Buffer.from(jsonString).toString("base64");

  const encodedTitle = encodeURIComponent(title);
  const encodedPayload = encodeURIComponent(base64Encoded);

  return `https://beu-bih.ac.in/result-two/${encodedTitle}?d=${encodedPayload}`;
}