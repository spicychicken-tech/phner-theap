"use client";

import { useState, type ComponentType } from "react";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Flower2,
  Heart,
  House,
  LayoutTemplate,
} from "lucide-react";
import type { AdminOverviewData, AdminOverviewMetric } from "@/types";
import { useAdminLocale } from "@/components/layout/admin-locale-context";

interface AdminOverviewProps {
  data: AdminOverviewData;
  isPreview?: boolean;
}

const metricDefinitions = [
  {
    key: "hosts",
    labelEn: "Hosts",
    labelKm: "ម្ចាស់កម្មវិធី",
  },
  {
    key: "invitations",
    labelEn: "Invitations",
    labelKm: "ធៀបអញ្ជើញ",
  },
  {
    key: "templates",
    labelEn: "Templates",
    labelKm: "គំរូធៀប",
  },
  {
    key: "orders",
    labelEn: "Orders",
    labelKm: "ការបញ្ជាទិញ",
  },
  {
    key: "revenue",
    labelEn: "Revenue",
    labelKm: "ចំណូល",
  },
  {
    key: "subscriptions",
    labelEn: "Subscriptions",
    labelKm: "ការជាវ",
  },
] as const;

const templateArtwork: Record<
  "lotus" | "crimson" | "golden",
  ComponentType<{ className?: string }>
> = {
  lotus: Flower2,
  crimson: Heart,
  golden: House,
};

function formatMetricValue(metric: AdminOverviewMetric, locale: string) {
  if (metric.format === "currency" && metric.currency) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: metric.currency,
      maximumFractionDigits: 0,
    }).format(metric.value);
  }
  return new Intl.NumberFormat(locale === "km" ? "km-KH" : "en-US").format(
    metric.value
  );
}

function formatChange(metric: AdminOverviewMetric, locale: string) {
  const amount = new Intl.NumberFormat(
    locale === "km" ? "km-KH" : "en-US"
  ).format(Math.abs(metric.change));
  const sign = metric.change > 0 ? "+" : metric.change < 0 ? "−" : "";
  if (metric.changeUnit === "percent") {
    return `${sign}${amount}%`;
  }
  return `${sign}${amount}`;
}

function formatDate(date: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "km" ? "km-KH" : "en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

function MetricCard({
  label,
  labelKm,
  metric,
  locale,
}: {
  label: string;
  labelKm: string;
  metric: AdminOverviewMetric;
  locale: string;
}) {
  const TrendIcon = metric.change < 0 ? ArrowDownRight : ArrowUpRight;
  const trendClass =
    metric.change < 0
      ? "ao-metric-change--down"
      : "ao-metric-change--up";

  return (
    <article className="ao-metric-card">
      <p className="ao-metric-label">{label}</p>
      <p className="ao-metric-khmer">{labelKm}</p>
      <p className="ao-metric-value">
        {formatMetricValue(metric, locale)}
      </p>
      <p className={`ao-metric-change ${trendClass}`}>
        <TrendIcon className="ao-metric-change-icon" aria-hidden="true" />
        <span>{formatChange(metric, locale)}</span>
      </p>
    </article>
  );
}

function InvitationChart({
  values,
  locale,
}: {
  values: AdminOverviewData["invitationTrend"];
  locale: string;
}) {
  const maxValue = Math.max(...values.map((item) => item.count), 1);
  const points = values.map((item, index) => ({
    ...item,
    x: values.length === 1 ? 40 : 40 + (index / (values.length - 1)) * 680,
    y: 228 - (item.count / maxValue) * 184,
  }));
  const pointString = points.map(({ x, y }) => `${x},${y}`).join(" ");
  const areaPath =
    points.length > 0
      ? `M ${points[0].x},228 L ${points.map(({ x, y }) => `${x},${y}`).join(" L ")} L ${points[points.length - 1].x},228 Z`
      : "";
  const labelCount = Math.min(points.length, 7);
  const labelIndexes = Array.from({ length: labelCount }, (_, index) =>
    labelCount === 1
      ? 0
      : Math.round((index / (labelCount - 1)) * (points.length - 1))
  );

  return (
    <div className="ao-chart">
      <div className="ao-chart-canvas">
        <svg
          className="ao-chart-svg"
          viewBox="0 0 760 250"
          preserveAspectRatio="none"
          role="img"
          aria-label={
            locale === "km"
              ? "ចំនួនធៀបអញ្ជើញតាមថ្ងៃ"
              : "Daily invitations created"
          }
        >
          <defs>
            <linearGradient id="invitation-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#3B8068" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#3B8068" stopOpacity="0.01" />
            </linearGradient>
          </defs>
          {[44, 90, 136, 182, 228].map((y) => (
            <line
              key={y}
              x1="40"
              x2="720"
              y1={y}
              y2={y}
              stroke="#E8EDE9"
              strokeDasharray="4 5"
            />
          ))}
          {areaPath && <path d={areaPath} fill="url(#invitation-area)" />}
          <polyline
            points={pointString}
            fill="none"
            stroke="#2F745D"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
          {points.length > 0 && (
            <circle
              cx={points[points.length - 1].x}
              cy={points[points.length - 1].y}
              r="4"
              fill="#2F745D"
              stroke="white"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>
      </div>
      <div className="ao-chart-ticks">
        {labelIndexes.map((index, labelIndex) => (
          <span key={`${index}-${labelIndex}`}>
            {points[index] ? formatDate(points[index].date, locale) : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

export function AdminOverview({ data, isPreview = false }: AdminOverviewProps) {
  const { locale } = useAdminLocale();
  const [chartDays, setChartDays] = useState<7 | 30>(30);
  const visibleTrend = data.invitationTrend.slice(-chartDays);
  const metricValues = data.metrics;
  const popularTemplates = [...data.popularTemplates].sort(
    (first, second) => second.uses - first.uses
  );

  return (
    <div className="admin-overview">
      <section className="ao-heading-row">
        <div className="ao-intro">
          <h2 className="ao-title">
            Platform overview
          </h2>
          <p className="ao-title-khmer">
            ទិដ្ឋភាពទូទៅ
          </p>
          <p className="ao-description">
            Monitor activity across the invitation platform.
          </p>
          <p className="ao-description-khmer">
            តាមដានសកម្មភាពនៅលើវេទិកាធៀបអញ្ជើញ។
          </p>
          {isPreview && (
            <span className="ao-preview-badge">
              <span className="ao-preview-dot" />
              {locale === "km" ? "ទិន្នន័យសាកល្បង" : "Preview data"}
            </span>
          )}
        </div>
        <label className="ao-range-picker">
          <CalendarDays className="ao-range-icon" aria-hidden="true" />
          <span className="ao-visually-hidden">
            {locale === "km"
              ? "រយៈពេលក្រាបធៀបអញ្ជើញ"
              : "Invitation chart date range"}
          </span>
          <select
            value={chartDays}
            onChange={(event) =>
              setChartDays(event.target.value === "7" ? 7 : 30)
            }
            className="ao-range-select"
            aria-label={
              locale === "km"
                ? "រយៈពេលក្រាបធៀបអញ្ជើញ"
                : "Invitation chart date range"
            }
          >
            <option value={30}>
              {locale === "km" ? "៣០ ថ្ងៃចុងក្រោយ" : "Last 30 days"}
            </option>
            <option value={7}>
              {locale === "km" ? "៧ ថ្ងៃចុងក្រោយ" : "Last 7 days"}
            </option>
          </select>
        </label>
      </section>

      <section
        className="ao-metrics"
        aria-label="Key metrics"
      >
        {metricDefinitions.map((definition) => {
          return (
            <MetricCard
              key={definition.key}
              label={definition.labelEn}
              labelKm={definition.labelKm}
              metric={metricValues[definition.key]}
              locale={locale}
            />
          );
        })}
      </section>

      <section className="ao-analysis-grid">
        <article className="ao-panel ao-chart-panel">
          <div>
            <h3 className="ao-panel-title">
              New invitations over time
            </h3>
            <p className="ao-panel-subtitle">
              ចំនួនធៀបអញ្ជើញថ្មីតាមថ្ងៃ
            </p>
          </div>
          <InvitationChart values={visibleTrend} locale={locale} />
        </article>

        <article className="ao-panel ao-templates-panel">
          <div className="ao-panel-header">
            <div>
              <h3 className="ao-panel-title">
                Most-used templates
              </h3>
              <p className="ao-panel-subtitle">
                គំរូធៀបដែលពេញនិយមបំផុត
              </p>
            </div>
            <LayoutTemplate
              className="ao-panel-utility-icon"
              aria-hidden="true"
            />
          </div>
          <div className="ao-template-list">
            {popularTemplates.length === 0 && (
              <p className="ao-empty-state">
                No template usage data yet.
                <span className="ao-empty-state-khmer">
                  មិនទាន់មានទិន្នន័យគំរូទេ។
                </span>
              </p>
            )}
            {popularTemplates.map((template) => {
              const artwork = templateArtwork[template.accent];
              const ArtworkIcon = artwork;
              return (
                <div
                  key={template.id}
                  className="ao-template-row"
                >
                  <div
                    className={`ao-template-artwork ao-template-artwork--${template.accent}`}
                    aria-hidden="true"
                  >
                    <ArtworkIcon className="ao-template-artwork-icon" />
                  </div>
                  <div className="ao-template-name">
                    <p className="ao-template-name-en">
                      {template.name.en}
                    </p>
                    <p className="ao-template-name-khmer">
                      {template.name.km}
                    </p>
                  </div>
                  <span className="ao-template-uses">
                    {new Intl.NumberFormat(
                      locale === "km" ? "km-KH" : "en-US"
                    ).format(template.uses)}
                  </span>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      {data.failedEmailJobs > 0 && (
        <div
          role="alert"
          className="ao-alert"
        >
          <AlertTriangle className="ao-alert-icon" aria-hidden="true" />
          <div>
            <p className="ao-alert-title">
              {data.failedEmailJobs} email jobs failed
            </p>
            <p className="ao-alert-khmer">
              មានការងារផ្ញើអ៊ីមែល {new Intl.NumberFormat("km-KH").format(data.failedEmailJobs)} បរាជ័យ
            </p>
          </div>
        </div>
      )}

      <section className="ao-panel">
        <div className="ao-orders-header">
          <div>
            <h3 className="ao-panel-title">
              Recent orders
            </h3>
            <p className="ao-panel-subtitle">
              ការបញ្ជាទិញថ្មីៗ
            </p>
          </div>
        </div>
        <div className="ao-table-scroll">
          <table className="ao-orders-table">
            <thead className="ao-table-head">
              <tr>
                <th scope="col" className="ao-table-heading">
                  Receipt
                  <span className="ao-table-heading-khmer">បង្កាន់ដៃ</span>
                </th>
                <th scope="col" className="ao-table-heading">
                  Host
                  <span className="ao-table-heading-khmer">ម្ចាស់កម្មវិធី</span>
                </th>
                <th scope="col" className="ao-table-heading">
                  Total
                  <span className="ao-table-heading-khmer">សរុប</span>
                </th>
                <th scope="col" className="ao-table-heading">
                  Status
                  <span className="ao-table-heading-khmer">ស្ថានភាព</span>
                </th>
              </tr>
            </thead>
            <tbody className="ao-table-body">
              {data.recentOrders.map((order) => (
                <tr key={order.id} className="ao-table-row">
                  <td className="ao-table-cell ao-table-cell--primary">
                    {order.id}
                  </td>
                  <td className="ao-table-cell">
                    {order.hostName}
                  </td>
                  <td className="ao-table-cell ao-table-cell--primary">
                    {new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: order.currency,
                    }).format(order.total)}
                  </td>
                  <td className="ao-table-cell">
                    <span
                      className={`ao-order-status ao-order-status--${order.status}`}
                    >
                      <span>
                        {order.status === "paid" ? "Paid" : "Pending"}
                        <span className="ao-order-status-khmer">
                          {order.status === "paid" ? "បានបង់" : "រង់ចាំ"}
                        </span>
                      </span>
                    </span>
                  </td>
                </tr>
              ))}
              {data.recentOrders.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="ao-empty-state"
                  >
                    No recent orders.
                    <span className="ao-empty-state-khmer">
                      មិនទាន់មានការបញ្ជាទិញទេ។
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
