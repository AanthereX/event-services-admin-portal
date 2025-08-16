/** @format */

import React, { useEffect, useMemo, useRef, useState } from "react";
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

const StatisticGraphTwoDataSets = ({
  selectedItem,
  setSelectedItem,
  chartData,
  loading = false,
  filter,
  setFilter = () => {},
  isChecked,
  setIsChecked = () => {},
  dropDownOptions = [],
  isGenerating,
  setIsGenerating = () => {},
  onClickDownload = () => {},
  disabledDownloadButton = false,
}) => {
  const printableComponentRef = useRef(null);

  const { DownloadIcon, Download } = Icons;

  const [serviceEarnings, setServiceEarnings] = useState([]);
  const [venueEarnings, setVenueEarnings] = useState([]);

  useEffect(() => {
    if (!chartData || !selectedItem?.value) return;

    let serviceKey = "";
    let venueKey = "";

    switch (selectedItem.value.toLowerCase()) {
      case "weekly":
        serviceKey = "serviceEarningWeekly";
        venueKey = "venueEarningWeekly";
        break;
      case "yearly":
        serviceKey = "serviceEarningyearly";
        venueKey = "venueEarningyearly";
        break;
      case "monthly":
        serviceKey = "serviceEarningmonthly";
        venueKey = "venueEarningmonthly";
        break;
      default:
        return;
    }

    const serviceEarnings =
      chartData[serviceKey]?.map((item) => ({
        ...item,
        month_year: item?.month_year?.trim() || item?.month || item?.year,
      })) || [];

    const venueEarnings =
      chartData[venueKey]?.map((item) => ({
        ...item,
        month_year: item?.month_year?.trim() || item?.month || item?.year,
      })) || [];

    setServiceEarnings(serviceEarnings);
    setVenueEarnings(venueEarnings);
  }, [chartData, selectedItem]);

  const processEarningsData = (data, type) => {
    const currentYear = new Date().getFullYear();
    const startYear = currentYear - 5;

    const timeFrames = {
      weekly: [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ],
      monthly: [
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
      ],
      yearly: Array.from({ length: 6 }, (_, i) => `${startYear + i}`),
    };

    let structuredData = timeFrames[type]?.reduce((acc, key) => {
      acc[key] = 0;
      return acc;
    }, {});

    data?.forEach((item) => {
      let key;
      if (type === "weekly") key = item?.day_of_week?.trim();
      else if (type === "monthly")
        key = item?.month_year?.trim().split(/\s+/)[0];
      else if (type === "yearly") key = item?.year?.trim();

      if (key && structuredData.hasOwnProperty(key)) {
        structuredData[key] = Number(item?.total_amount) || 0;
      }
    });

    return structuredData;
  };

  // Extract service and venue earnings separately
  useMemo(() => {
    setServiceEarnings(chartData?.serviceEarningyearly || []);
    setVenueEarnings(chartData?.venueEarningyearly || []);
  }, [chartData]);

  const timeFrame = selectedItem?.value || "weekly";

  const serviceData = useMemo(
    () => processEarningsData(serviceEarnings, timeFrame),
    [serviceEarnings, timeFrame]
  );
  const venueData = useMemo(
    () => processEarningsData(venueEarnings, timeFrame),
    [venueEarnings, timeFrame]
  );

  const labelsArr = Object.keys(serviceData);
  const serviceAmounts = Object.values(serviceData);
  const venueAmounts = Object.values(venueData);

  const calculateTotalEarnings = (serviceAmounts, venueAmounts) => {
    const totalService = serviceAmounts?.reduce((acc, num) => acc + num, 0);
    const totalVenue = venueAmounts?.reduce((acc, num) => acc + num, 0);

    return totalService + totalVenue;
  };

  ChartJS.register(
    CategoryScale,
    BarElement,
    BarController,
    LinearScale,
    Tooltip,
    Filler
  );

  const data = {
    labels: labelsArr,
    datasets: [
      {
        label: labels.serviceEarnings,
        data: serviceAmounts,
        barPercentage: 0.5,
        barThickness: 31,
        maxBarThickness: 40,
        borderRadius: 8,
        minBarLength: 0,
        backgroundColor: "#34C1FD",
      },
      {
        label: labels.venueEarnings,
        data: venueAmounts,
        barPercentage: 0.5,
        barThickness: 31,
        maxBarThickness: 40,
        borderRadius: 8,
        minBarLength: 0,
        backgroundColor: "#FF955A",
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 2000 },
    plugins: {
      tooltip: {
        enabled: true,
        callbacks: {
          label: (context) => `${context.raw} OMR`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { callback: (value, index) => labelsArr[index] },
      },
      y: {
        beginAtZero: true,
        grid: { color: "#F9F9F9" },
        ticks: { callback: (value) => value },
      },
    },
  };

  return (
    <div className="!w-full relative bg-white mt-8 border border-c_D9D9D9 rounded-2xl pt-[30px] pb-[100px] mb-[40px] h-fit md:h-[430px] max-h-fit md:max-h-[430px] px-8">
      <div className="flex sm:flex-row sm:items-center flex-col items-start gap-3 sm:gap-0 justify-between mb-[22px]">
        <div className="flex flex-col items-start justify-center gap-[9px]">
          <Paragraph className="!text-fs_22 !leading-[27px] !capitalize !text-black !font-outfit_semiBold">
            {filter === "yearly" || selectedItem?.value === "yearly"
              ? labels.yearlyEarning
              : filter === "monthly" || selectedItem?.value === "monthly"
              ? labels.monthlyEarning
              : labels.weeklyEarning}
          </Paragraph>
          <Paragraph className="!text-fs_20 !leading-[24px] !capitalize !text-c_primary !font-outfit_semiBold">
            {`${labels.omanCurrency} ${kFormatter(
              calculateTotalEarnings(serviceAmounts, venueAmounts)
            )}`}
          </Paragraph>
        </div>

        {/* Custom Legend */}
        <div className={"mt-4 flex gap-4"}>
          <div className={"flex items-center gap-2"}>
            <div className={"w-4 h-4 bg-c_34C1FD rounded"}></div>
            <span className={"text-sm font-medium"}>
              {labels.serviceEarnings}
            </span>
          </div>
          <div className={"flex items-center gap-2"}>
            <div className={"w-4 h-4 bg-c_FF955A rounded"}></div>
            <span className={"text-sm font-medium"}>
              {labels.venueEarnings}
            </span>
          </div>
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
            className={`flex justify-between items-center !bg-c_primary text-white !py-2 px-3 !h-[40px]`}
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

export default StatisticGraphTwoDataSets;
