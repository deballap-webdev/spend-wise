import {
  Chart,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

import type { Plugin, ChartOptions } from "chart.js";

import { Bar } from "react-chartjs-2";
import getMonthlyTotals from "../utils/getMonthlyTotals";
import { useStoreState } from "../store";
import formatNumber from "../utils/formatNumber";
Chart.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const BarChart = () => {
  const transactions = useStoreState((state) => state.history.transactions);
  const ratesCache = useStoreState((state) => state.ratesCache);
  const currency = useStoreState((state) => state.settings.currency);
  const monthlyTotals = getMonthlyTotals(
    transactions,
    ratesCache?.cache,
    currency,
    ratesCache?.latestDate,
  );
  const incomeData = Object.values(monthlyTotals).map((month) => month.income);
  const expenseData = Object.values(monthlyTotals).map(
    (month) => month.expense,
  );
  const isDark = useStoreState((state) => state.settings.isDark);
  const symbol = useStoreState((state) => state.settings.symbol);
  const data = {
    labels: [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ],
    datasets: [
      {
        label: "Income",
        borderRadius: 3,
        data: incomeData,
        backgroundColor: "#029565",
        categoryPercentage: 0.8,
        barPercentage: 0.6,
      },
      {
        label: "Expenses",
        data: expenseData,
        backgroundColor: isDark ? "#334155" : "#e2e7eb",
        borderRadius: 3,
        categoryPercentage: 0.8,
        barPercentage: 0.6,
      },
    ],
  };

  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index",
      intersect: false,
    },

    plugins: {
      legend: {
        position: "top" as "top",
        align: "end" as "end",
        labels: {
          usePointStyle: true,
          pointStyle: "rectRounded",
          boxWidth: 9,
          boxHeight: 6,
          padding: 1,
          font: {
            size: 13,
          },
        },
      },
      title: {
        display: true,
        text: "Income vs Expenses",
        position: "top",
        font: {
          size: 16,
        },
      },
      tooltip: {
        enabled: true,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
          drawOnChartArea: true,
        },
      },
      y: {
        beginAtZero: true,
        ticks: {
          callback: function (value) {
            if (typeof value === "number") return formatNumber(value, symbol);
          },
        },
        grid: {
          color: isDark
            ? "rgba(148, 163, 184, 0.15)"
            : "rgba(200, 200, 200, 0.4)",
        },
        border: {
          dash: [5, 6],
        },
      },
    },
  };

  const customPlugins: Plugin[] = [
    {
      id: "monthHoverBackground",
      beforeDatasetsDraw(chart) {
        const {
          ctx,
          chartArea: { top, bottom },
        } = chart;

        const activeElement = chart.getActiveElements();
        if (activeElement && activeElement.length > 0) {
          const activeIndex = activeElement[0].index;
          const meta = chart.getDatasetMeta(0);
          const dataPoint = meta.data[activeIndex];
          if (dataPoint) {
            const columnWidth =
              (chart.chartArea.right - chart.chartArea.left) /
              (chart.data.labels?.length || 12);
            ctx.save();
            ((ctx.fillStyle = isDark
              ? "rgba(241, 245, 249, 0.06)"
              : "rgba(15, 23, 42, 0.04)"),
              ctx.fillRect(
                dataPoint.x - columnWidth / 2,
                top,
                columnWidth,
                bottom - top,
              ));
            ctx.restore();
          }
        }
      },
    },
  ];
  return (
    <div className="border-BORDER bg-CARD-BG h-full min-w-60 grow-2 rounded-[20px] border p-4">
      <Bar data={data} options={options} plugins={customPlugins}></Bar>
    </div>
  );
};

export default BarChart;
