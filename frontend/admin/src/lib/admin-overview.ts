import type { AdminOverviewData, AdminOverviewMetric } from "@/types";

type UnknownRecord = Record<string, unknown>;

export class AdminOverviewValidationError extends Error {
  readonly path: string;

  constructor(path: string, expected: string) {
    super(`Invalid admin overview response at "${path}": expected ${expected}.`);
    this.name = "AdminOverviewValidationError";
    this.path = path;
  }
}

function asRecord(value: unknown, path: string): UnknownRecord {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new AdminOverviewValidationError(path, "an object");
  }
  return value as UnknownRecord;
}

function asArray(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new AdminOverviewValidationError(path, "an array");
  }
  return value;
}

function asString(value: unknown, path: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new AdminOverviewValidationError(path, "a non-empty string");
  }
  return value;
}

function asFiniteNumber(value: unknown, path: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new AdminOverviewValidationError(path, "a non-negative number");
  }
  return value;
}

function asFiniteChange(value: unknown, path: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new AdminOverviewValidationError(path, "a finite number");
  }
  return value;
}

function asCount(value: unknown, path: string): number {
  const count = asFiniteNumber(value, path);
  if (!Number.isInteger(count)) {
    throw new AdminOverviewValidationError(path, "a non-negative integer");
  }
  return count;
}

function asCountChange(value: unknown, path: string): number {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new AdminOverviewValidationError(path, "an integer");
  }
  return value;
}

function parseBilingualText(value: unknown, path: string) {
  const record = asRecord(value, path);
  return {
    en: asString(record.en, `${path}.en`),
    km: asString(record.km, `${path}.km`),
  };
}

function parseMetric(value: unknown, path: string): AdminOverviewMetric {
  const record = asRecord(value, path);
  const format = record.format;
  const changeUnit = record.changeUnit;

  if (format !== "count" && format !== "currency") {
    throw new AdminOverviewValidationError(
      `${path}.format`,
      '"count" or "currency"'
    );
  }
  if (changeUnit !== "percent" && changeUnit !== "count") {
    throw new AdminOverviewValidationError(
      `${path}.changeUnit`,
      '"percent" or "count"'
    );
  }

  const metric: AdminOverviewMetric = {
    value:
      format === "count"
        ? asCount(record.value, `${path}.value`)
        : asFiniteNumber(record.value, `${path}.value`),
    change:
      changeUnit === "count"
        ? asCountChange(record.change, `${path}.change`)
        : asFiniteChange(record.change, `${path}.change`),
    changeUnit,
    format,
  };

  if (format === "currency") {
    const currency = asString(record.currency, `${path}.currency`);
    if (!/^[A-Z]{3}$/.test(currency)) {
      throw new AdminOverviewValidationError(
        `${path}.currency`,
        "a three-letter uppercase currency code"
      );
    }
    metric.currency = currency;
  }

  return metric;
}

function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

export function parseAdminOverviewData(value: unknown): AdminOverviewData {
  const root = asRecord(value, "root");
  const metrics = asRecord(root.metrics, "metrics");
  const parsedMetrics: AdminOverviewData["metrics"] = {
    hosts: parseMetric(metrics.hosts, "metrics.hosts"),
    invitations: parseMetric(metrics.invitations, "metrics.invitations"),
    templates: parseMetric(metrics.templates, "metrics.templates"),
    orders: parseMetric(metrics.orders, "metrics.orders"),
    revenue: parseMetric(metrics.revenue, "metrics.revenue"),
    subscriptions: parseMetric(metrics.subscriptions, "metrics.subscriptions"),
  };

  const rawInvitationTrend = asArray(root.invitationTrend, "invitationTrend");
  if (rawInvitationTrend.length < 2) {
    throw new AdminOverviewValidationError(
      "invitationTrend",
      "at least two daily values"
    );
  }
  if (rawInvitationTrend.length > 31) {
    throw new AdminOverviewValidationError(
      "invitationTrend",
      "no more than 31 daily values"
    );
  }
  const invitationTrend = rawInvitationTrend.map((item, index) => {
    const path = `invitationTrend[${index}]`;
    const record = asRecord(item, path);
    const date = asString(record.date, `${path}.date`);
    if (!isValidCalendarDate(date)) {
      throw new AdminOverviewValidationError(
        `${path}.date`,
        "a YYYY-MM-DD date"
      );
    }
    return {
      date,
      count: asCount(record.count, `${path}.count`),
    };
  });
  for (let index = 1; index < invitationTrend.length; index += 1) {
    if (invitationTrend[index].date <= invitationTrend[index - 1].date) {
      throw new AdminOverviewValidationError(
        `invitationTrend[${index}].date`,
        "a date later than the previous entry"
      );
    }
  }

  const templateIds = new Set<string>();
  const rawPopularTemplates = asArray(root.popularTemplates, "popularTemplates");
  if (rawPopularTemplates.length > 3) {
    throw new AdminOverviewValidationError(
      "popularTemplates",
      "no more than three entries"
    );
  }
  const popularTemplates = rawPopularTemplates.map((item, index) => {
    const path = `popularTemplates[${index}]`;
    const record = asRecord(item, path);
    const id = asString(record.id, `${path}.id`);
    if (templateIds.has(id)) {
      throw new AdminOverviewValidationError(`${path}.id`, "a unique template id");
    }
    templateIds.add(id);

    const accent = record.accent;
    if (accent !== "lotus" && accent !== "crimson" && accent !== "golden") {
      throw new AdminOverviewValidationError(
        `${path}.accent`,
        '"lotus", "crimson", or "golden"'
      );
    }
    const validAccent: AdminOverviewData["popularTemplates"][number]["accent"] =
      accent;

    return {
      id,
      name: parseBilingualText(record.name, `${path}.name`),
      uses: asCount(record.uses, `${path}.uses`),
      accent: validAccent,
    };
  });

  const rawRecentOrders = asArray(root.recentOrders, "recentOrders");
  if (rawRecentOrders.length > 10) {
    throw new AdminOverviewValidationError(
      "recentOrders",
      "no more than ten entries"
    );
  }
  const recentOrders = rawRecentOrders.map((item, index) => {
    const path = `recentOrders[${index}]`;
    const record = asRecord(item, path);
    const status = record.status;
    if (status !== "paid" && status !== "pending") {
      throw new AdminOverviewValidationError(
        `${path}.status`,
        '"paid" or "pending"'
      );
    }
    const validStatus: AdminOverviewData["recentOrders"][number]["status"] =
      status;

    const currency = asString(record.currency, `${path}.currency`);
    if (!/^[A-Z]{3}$/.test(currency)) {
      throw new AdminOverviewValidationError(
        `${path}.currency`,
        "a three-letter uppercase currency code"
      );
    }

    return {
      id: asString(record.id, `${path}.id`),
      hostName: asString(record.hostName, `${path}.hostName`),
      total: asFiniteNumber(record.total, `${path}.total`),
      currency,
      status: validStatus,
    };
  });

  return {
    metrics: parsedMetrics,
    invitationTrend,
    popularTemplates,
    failedEmailJobs: asCount(root.failedEmailJobs, "failedEmailJobs"),
    recentOrders,
  };
}
