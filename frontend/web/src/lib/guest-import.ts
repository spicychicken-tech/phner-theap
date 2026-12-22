export interface ParsedGuestImportRow {
  lineNumber: number;
  fullName: string;
  email?: string;
  phone?: string;
  groupName?: string;
  plusOnes: number;
}

export interface InvalidGuestImportRow {
  lineNumber: number;
  rawName: string;
  reason: "missingName" | "nameTooLong" | "invalidEmail" | "invalidPhone" | "invalidPlusOnes";
}

export interface GuestImportParseResult {
  rows: ParsedGuestImportRow[];
  invalidRows: InvalidGuestImportRow[];
  detectedHeader: boolean;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d\s().-]{6,20}$/;

function normalizeHeaderKey(raw: string): string {
  return raw.trim().toLowerCase().replace(/[\s_-]+/g, "");
}

/** Splits CSV text into rows and fields while preserving quoted commas, escaped quotes, and UTF-8 text. */
export function parseCsvRows(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          currentField += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      currentRow.push(currentField.trim());
      currentField = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && text[i + 1] === "\n") {
        i += 1;
      }
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = "";
    } else {
      currentField += ch;
    }
  }

  currentRow.push(currentField.trim());
  if (currentRow.some((cell) => cell.length > 0)) {
    rows.push(currentRow);
  }

  return rows;
}

type ColumnRole = "fullName" | "email" | "phone" | "groupName" | "plusOnes" | "maxAttendees";

function detectColumnMap(headerRow: string[]): Partial<Record<ColumnRole, number>> | null {
  const map: Partial<Record<ColumnRole, number>> = {};

  headerRow.forEach((cell, idx) => {
    const key = normalizeHeaderKey(cell);
    if (
      ["fullname", "name", "guestname", "guest", "ឈ្មោះ", "ឈ្មោះភ្ញៀវ", "ឈ្មោះពេញ"].includes(key) &&
      map.fullName === undefined
    ) {
      map.fullName = idx;
    } else if (["email", "mail", "អ៊ីមែល"].includes(key) && map.email === undefined) {
      map.email = idx;
    } else if (
      ["phone", "phonenumber", "tel", "telephone", "mobile", "ទូរស័ព្ទ", "លេខទូរស័ព្ទ"].includes(
        key
      ) &&
      map.phone === undefined
    ) {
      map.phone = idx;
    } else if (["group", "groupname", "ក្រុម"].includes(key) && map.groupName === undefined) {
      map.groupName = idx;
    } else if (
      ["plusones", "plusone", "plus1", "companions", "extra", "ភ្ញៀវបន្ថែម"].includes(key) &&
      map.plusOnes === undefined
    ) {
      map.plusOnes = idx;
    } else if (
      ["maxattendees", "attendees", "seats", "ចំនួនភ្ញៀវ", "អាសនៈ"].includes(key) &&
      map.maxAttendees === undefined
    ) {
      map.maxAttendees = idx;
    }
  });

  if (
    map.fullName !== undefined ||
    map.email !== undefined ||
    map.phone !== undefined ||
    map.groupName !== undefined ||
    map.plusOnes !== undefined ||
    map.maxAttendees !== undefined
  ) {
    return map;
  }

  return null;
}

/** Parses and validates guest CSV text into normalized rows ready for batch import. */
export function parseGuestCsv(csvText: string): GuestImportParseResult {
  const rawRows = parseCsvRows(csvText);
  if (rawRows.length === 0) {
    return { rows: [], invalidRows: [], detectedHeader: false };
  }

  const detectedMap = detectColumnMap(rawRows[0]);
  const detectedHeader = detectedMap !== null;
  const colMap: Partial<Record<ColumnRole, number>> = detectedMap ?? {
    fullName: 0,
    email: 1,
    phone: 2,
    groupName: 3,
    plusOnes: 4,
  };

  const dataRows = detectedHeader ? rawRows.slice(1) : rawRows;
  const rows: ParsedGuestImportRow[] = [];
  const invalidRows: InvalidGuestImportRow[] = [];

  dataRows.forEach((cells, offset) => {
    const lineNumber = detectedHeader ? offset + 2 : offset + 1;
    const readCol = (role: ColumnRole) => {
      const idx = colMap[role];
      return idx !== undefined ? (cells[idx] ?? "").trim() : "";
    };

    const fullName = readCol("fullName");
    const email = readCol("email");
    const phone = readCol("phone");
    const groupName = readCol("groupName");
    const plusRaw = readCol("plusOnes");
    const maxRaw = readCol("maxAttendees");

    if (!fullName) {
      invalidRows.push({ lineNumber, rawName: "", reason: "missingName" });
      return;
    }
    if (fullName.length > 100) {
      invalidRows.push({ lineNumber, rawName: fullName, reason: "nameTooLong" });
      return;
    }
    if (email && (!EMAIL_REGEX.test(email) || email.length > 150)) {
      invalidRows.push({ lineNumber, rawName: fullName, reason: "invalidEmail" });
      return;
    }
    if (phone && (!PHONE_REGEX.test(phone) || phone.length > 20)) {
      invalidRows.push({ lineNumber, rawName: fullName, reason: "invalidPhone" });
      return;
    }

    let plusOnes = 0;
    if (plusRaw !== "") {
      if (!/^\d+$/.test(plusRaw)) {
        invalidRows.push({ lineNumber, rawName: fullName, reason: "invalidPlusOnes" });
        return;
      }
      const parsed = Number(plusRaw);
      if (!Number.isInteger(parsed) || parsed < 0 || parsed > 10) {
        invalidRows.push({ lineNumber, rawName: fullName, reason: "invalidPlusOnes" });
        return;
      }
      plusOnes = parsed;
    } else if (maxRaw !== "") {
      if (!/^\d+$/.test(maxRaw)) {
        invalidRows.push({ lineNumber, rawName: fullName, reason: "invalidPlusOnes" });
        return;
      }
      const parsed = Number(maxRaw);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 11) {
        invalidRows.push({ lineNumber, rawName: fullName, reason: "invalidPlusOnes" });
        return;
      }
      plusOnes = parsed - 1;
    }

    rows.push({
      lineNumber,
      fullName,
      ...(email ? { email } : {}),
      ...(phone ? { phone } : {}),
      ...(groupName ? { groupName: groupName.slice(0, 100) } : {}),
      plusOnes,
    });
  });

  return { rows, invalidRows, detectedHeader };
}

/** Returns a sample UTF-8 CSV template for hosts to fill or test guest import. */
export function buildSampleGuestCsv(): string {
  return [
    "full_name,email,phone,group,plus_ones",
    "Sokha Chan,sokha@example.com,012 345 678,Family,1",
    "សុភ័ក្រ្ត ដារ៉ា,dara@example.com,098 765 432,Friends,2",
    "Bopha Keo,,077 111 222,Colleagues,0",
  ].join("\n");
}
