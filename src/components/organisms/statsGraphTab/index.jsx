/** @format */

import React, { useRef, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  BarController,
  Filler,
} from "chart.js";
import labels from "../../../locale";
import { kFormatter } from "../../../utils";
import Paragraph from "../../atoms/paragraph";
import { Icons } from "../../../assets/icons";
import Button from "../../atoms/button";
import { ThreeDots } from "react-loader-spinner";
import BarChartComponent from "../barChartComponent";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import SelectInput from "../../molecules/selectInputDropdown";

const StatisticGraph = ({
  selectedItem,
  setSelectedItem,
  chartData,
  loading = false,
  filter,
  setFilter = () => {},
  isChecked,
  setIsChecked = () => {},
  dropDownOptions = [],
  isGenerating = false,
  setIsGenerating = () => {},
  onClickDownload = () => {},
  pdfTableData,
  disabledDownloadButton = false,
}) => {
  const { Download } = Icons;

  const [hoveredIndex, setHoveredIndex] = useState(null);

  ChartJS.register(
    CategoryScale,
    BarElement,
    BarController,
    LinearScale,
    Tooltip,
    Filler
  );

  const generateDynamicWeekData = () => {
    const daysOfWeek = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    const todayIndex = new Date().getDay();

    // Order days of the week dynamically based on today
    const orderedDaysOfWeek = [
      ...daysOfWeek?.slice(todayIndex + 1),
      ...daysOfWeek?.slice(0, todayIndex + 1),
    ];

    // Base structure for weekly data
    const weeklyData = orderedDaysOfWeek?.reduce((acc, day) => {
      acc[day] = 0; // Default value for each day
      return acc;
    }, {});

    const apiWeeklyData = chartData?.Weekly || [];

    // Update the weekly data structure with API values
    apiWeeklyData.forEach((data) => {
      const day = data?.day_of_week.trim(); // trim in case of exrtra spaces in API response
      if (weeklyData?.hasOwnProperty(day)) {
        weeklyData[day] = data?.total_amount;
      }
    });

    return weeklyData;
  };

  const generateDynamicMonthData = () => {
    const monthsOfYear = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    const currentMonthIndex = new Date().getMonth();

    // Order months dynamically based on the current month
    const orderedMonthsOfYear = [
      ...monthsOfYear.slice(currentMonthIndex + 1),
      ...monthsOfYear.slice(0, currentMonthIndex + 1),
    ];

    // Base structure for monthly data
    const monthlyData = orderedMonthsOfYear.reduce((acc, month) => {
      acc[month] = 0; // Default value for each month
      return acc;
    }, {});

    // Get monthly data from API response
    const apiMonthlyData = chartData?.monthly || [];

    // Update the monthly data structure with API values
    apiMonthlyData.forEach((data) => {
      const [month] = data.month_year.trim().split(" "); // trim in case of exrtra spaces in API response
      if (monthlyData.hasOwnProperty(month)) {
        monthlyData[month] = data.total_amount;
      }
    });

    return monthlyData;
  };

  const generateDynamicYearData = () => {
    const currentYear = new Date().getFullYear();
    const startYear = currentYear - 5;

    // Base Structure for default values
    const yearData = {};
    for (let year = startYear; year <= currentYear; year++) {
      yearData[year] = 0;
    }

    // Get monthly data from API response
    const apiYearlyData = chartData?.yearly || [];

    // Update year data with API values
    apiYearlyData.forEach((data) => {
      const year = parseInt(data.year.trim(), 10); // Parse and clean the year in case of invalid data from API
      if (yearData.hasOwnProperty(year)) {
        yearData[year] = data.total_amount;
      }
    });

    return yearData;
  };

  const labelsArr =
    filter === "weekly" || selectedItem?.value === "weekly"
      ? Object.keys(generateDynamicWeekData())
      : filter === "monthly" || selectedItem?.value === "monthly"
      ? Object.keys(generateDynamicMonthData())
      : Object.keys(generateDynamicYearData());

  const data = {
    labels: labelsArr,
    datasets: [
      {
        label: "Total Earnings",
        barPercentage: 0.5,
        barThickness: labelsArr?.map((_, index) =>
          index === hoveredIndex ? 40 : 31
        ),
        maxBarThickness: 40,
        borderRadius: 8,
        minBarLength: 0,
        data:
          filter === "monthly" || selectedItem?.value === "monthly"
            ? Object.values(generateDynamicMonthData())
            : filter === "weekly" || selectedItem?.value === "weekly"
            ? Object.values(generateDynamicWeekData())
            : Object.values(generateDynamicYearData()),
        backgroundColor: labelsArr?.map((_, index) =>
          index === hoveredIndex ? "#66A5C4" : "#F2EFFF"
        ),
      },
    ],
  };

  const allYAxisData =
    filter === "monthly" || selectedItem?.value === "monthly"
      ? Object.values(generateDynamicMonthData())
      : filter === "weekly" || selectedItem?.value === "weekly"
      ? Object.values(generateDynamicWeekData())
      : Object.values(generateDynamicYearData());

  const totalEarnings = allYAxisData?.reduce(
    (acc, item) => acc + Number(item),
    0
  );

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 2000,
    },
    plugins: {
      tooltip: {
        enabled: true,
        callbacks: {
          label: (context) =>
            `${kFormatter(context.raw)} ${labels.omanCurrency}`,
        },
      },
    },
    layout: {
      padding: {
        bottom: 38,
      },
    },
    scales: {
      x: {
        offset: true,
        beginAtZero: true,
        grid: {
          display: false,
          color: "#F9F9F9",
        },

        border: {
          display: false,
        },
        ticks: {
          // Set tick callback to render custom labels
          callback: (value, index) => {
            const label = labelsArr[index] || "";
            return label.split("\n");
          },
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          display: true,
          color: "#F9F9F9",
        },
        border: {
          display: false,
        },
        ticks: {
          color: "#000",
          display: true,
          callback: (value) => `${kFormatter(value)}`,
          font: {
            family: "outfit-medium",
            size: 12,
          },
        },
      },
    },
    onHover: (event, elements) => {
      if (elements.length) {
        const index = elements[0].index;
        setHoveredIndex(index);
      } else {
        setHoveredIndex(null); // Reset on mouse leave
      }
    },
  };

  return (
    <div
      className={
        "!w-full relative bg-white rounded-2xl pt-[30px] pb-[0px] md:pb-[70px] md:h-[430px] md:max-h-[430px] px-8"
      }
    >
      <div
        className={
          "flex sm:flex-row sm:items-center flex-col items-start gap-3 sm:gap-0 justify-between mb-[22px]"
        }
      >
        <div className={"flex flex-col items-start justify-center gap-[9px]"}>
          <Paragraph
            className={
              "text-fs_20 md:text-fs_20 !leading-[27px] !capitalize !text-black !font-outfit_semiBold"
            }
          >
            {filter === "yearly" || selectedItem?.value === "yearly"
              ? labels.yearlyEarning
              : filter === "monthly" || selectedItem?.value === "monthly"
              ? labels.monthlyEarning
              : labels.weeklyEarning}
          </Paragraph>
          <Paragraph className="!text-fs_20 !leading-[24px] !capitalize !text-c_primary !font-outfit_semiBold">
            {`${labels.omanCurrency} ${totalEarnings}`}
          </Paragraph>
        </div>

        <div className={`flex items-center gap-3`}>
          {!!selectedItem && (
            <SelectInput
              options={dropDownOptions}
              isMulti={false}
              placeholder={null}
              isOptionDisabled={false}
              onChange={(e) => {
                setSelectedItem(e);
              }}
              value={selectedItem}
            />
          )}
          <Button
            isLoading={isGenerating}
            onClick={onClickDownload}
            disabled={disabledDownloadButton || isGenerating}
            img={Download}
            className={"flex justify-between items-center !bg-c_primary text-white !py-2 px-3 !h-[40px]"}
          />
        </div>
      </div>

      <BarChartComponent options={options} data={data} />

      {!!loading && (
        <div
          className={
            "absolute top-0 left-0 w-full h-full bg-black bg-opacity-10 flex items-center justify-center rounded-[10px]"
          }
        >
          <ThreeDots
            visible={true}
            height="80"
            width="80"
            color={"#66A5C4"}
            radius={"9"}
            ariaLabel={"three-dots-loading"}
            wrapperStyle={{}}
            wrapperClass={""}
          />
        </div>
      )}
    </div>
  );
};

export default StatisticGraph;
