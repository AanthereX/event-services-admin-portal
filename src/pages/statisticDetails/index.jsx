/** @format */

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useMemo,
} from "react";
import { useLocation, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Container from "../../layout/container";
import BackArrowButton from "../../components/molecules/backArrowButton";
import Heading from "../../components/atoms/heading";
import labels from "../../locale";
import DetailsFeild from "../../components/molecules/detailsFeild";
import Image from "../../components/atoms/image";
import { Icons } from "../../assets/icons";
import Paragraph from "../../components/atoms/paragraph";
import Divider from "../../components/atoms/divider";
import Button from "../../components/atoms/button";
import StatisticGraph from "../../components/organisms/statsGraphTab";
import CustomViewForm from "../../components/molecules/forms/customViewForm";
import Modal from "../../components/molecules/modal";
import DefaultViewForm from "../../components/molecules/forms/defaultViewForm";
import { calculatePercentageChange, formatNumberToUSLocale } from "../../utils";
import {
  useLazyGetServiceStatsDetailsByIdAndFilterQuery,
  useLazyGetVenueStatsDetailsByIdAndFilterQuery,
} from "../../services/statisticService";
import {
  getChartData,
  getStatsData,
  setChartData,
  setStatsDetails,
} from "../../store/slices/statistics.slice";
import { useReactToPrint } from "react-to-print";
import PrintSalesReportTable from "../../components/organisms/printSalesReportTable";
import useWindowWidth from "../../hooks/useWindowWidth";
import { BreakPoints } from "../../constants";
import { getToken } from "../../store/slices/auth.slice";
import axios from "axios";
import moment from "moment";

const StatisticsDetails = () => {
  const token = useSelector(getToken);
  const width = useWindowWidth();
  const printableComponentRef = useRef(null);
  const onBeforePrintResolve = useRef(null);
  const location = useLocation();
  const params = useParams();
  const dispatch = useDispatch();
  const data = location.state;
  const [exportData, setExportData] = useState(false);
  const statsData = useSelector(getStatsData);
  const [loader, setLoader] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const chartData = useSelector(getChartData);
  const [selected, setSelected] = useState("");
  const [loaderGetExportData, setLoaderGetExportData] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const pdfTableData = useMemo(() => {
    if (!chartData) return [];

    const dataKey = Object.keys(chartData)[0];
    const dataArray = chartData[dataKey] || [];

    return dataArray.map((item) => ({
      month: item?.day_of_week || item?.year || item?.month_year,
      amount: item?.total_amount,
      type:
        data?.isServiceOrVenue === "Services statistics" ? "Service" : "Venue",
    }));
  }, [chartData, data?.isServiceOrVenue]);

  const [allStatsDetails, setAllStatsDetails] = useState(null);

  const isProfitWeekly =
    statsData?.currentWeekSale > statsData?.previousWeekSale;
  const isProfitMonthly =
    statsData?.currentMonthSale > statsData?.previousMonthSale;
  const [selectedView, setSelectedView] = useState("none");
  const [selectedActivity, setSelectedAactivity] = useState({
    label: "Weekly",
    value: "weekly",
  });

  const getAllExportDataCSV = async (_id, _filter, _startDate, _endDate) => {
    const url =
      data?.isServiceOrVenue === "Services statistics"
        ? `https://api-event-79544238201.me-central1.run.app/api/v1/stats/genrate-CSV/service-earnings/${_id}`
        : `https://api-event-79544238201.me-central1.run.app/api/v1/stats/genrate-CSV/venue-earnings/${_id}`;

    const headers = {
      Authorization: `Bearer ${token?.accessToken}`,
    };

    const params = {};
    if (_filter) params.filter = _filter;
    if (_startDate) params.startDate = moment(_startDate).format("YYYY-MM-DD");
    if (_endDate) params.endDate = moment(_endDate).format("YYYY-MM-DD");

    try {
      setLoaderGetExportData(true);
      const response = await axios.get(url, {
        headers: headers,
        responseType: "arraybuffer",
        params: params,
      });

      // Convert arraybuffer to text
      const decoder = new TextDecoder("utf-8");
      const csvData = decoder.decode(new Uint8Array(response.data));

      // Create Blob and Download CSV
      const blob = new Blob([csvData], { type: "text/csv;charset=utf-8;" });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.setAttribute("download", "earnings.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Error exporting data:", error);
      throw error;
    } finally {
      setLoaderGetExportData(false);
    }
  };

  const getAllExportDataPDF = async (_id, _filter, _startDate, _endDate) => {
    const url =
      data?.isServiceOrVenue === "Services statistics"
        ? `https://api-event-79544238201.me-central1.run.app/api/v1/stats/genrate-PDF/service-earnings/${_id}`
        : `https://api-event-79544238201.me-central1.run.app/api/v1/stats/genrate-PDF/venue-earnings/${_id}`;

    const headers = {
      Authorization: `Bearer ${token?.accessToken}`,
    };

    const params = {};
    if (_filter) params.filter = _filter;
    if (_startDate) params.startDate = moment(_startDate).format("YYYY-MM-DD");
    if (_endDate) params.endDate = moment(_endDate).format("YYYY-MM-DD");

    try {
      setLoaderGetExportData(true);
      const response = await axios.get(url, {
        headers: headers,
        responseType: "arraybuffer",
        params: params,
      });

      // Create Blob for the PDF
      const pdfBlob = new Blob([response.data], { type: "application/pdf" });
      const downloadUrl = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.setAttribute("download", "earnings.pdf");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Error exporting data:", error);
      throw error;
    } finally {
      setLoaderGetExportData(false);
    }
  };

  const [
    getServiceStatsDetailsByIdAndFilter,
    { isLoading, isFetching, isError },
  ] = useLazyGetServiceStatsDetailsByIdAndFilterQuery();
  const [
    getVenueStatsDetailsByIdAndFilter,
    {
      isLoading: loadingGetVenueDetail,
      isFetching: fetchingGetVenueDetail,
      isError: isErrorGetVenueDetail,
    },
  ] = useLazyGetVenueStatsDetailsByIdAndFilterQuery();

  const getAllStatsData = useCallback(async (id = "", filter = "") => {
    setLoader(true);
    try {
      const isVenueOrService =
        data?.isServiceOrVenue === "Services statistics" ? "service" : "venue";
      const response =
        isVenueOrService === "service"
          ? await getServiceStatsDetailsByIdAndFilter({
              id,
              filter,
            }).unwrap()
          : await getVenueStatsDetailsByIdAndFilter({
              id,
              filter,
            }).unwrap();
      if (!response?.data) return;
      const {
        currentWeekSale,
        previousWeekSale,
        currentMonthSale,
        previousMonthSale,
        overAllBookings,
        totalRevenue,
        ...rest
      } = response?.data;
      setAllStatsDetails(response.data);
      dispatch(
        setStatsDetails({
          data: {
            currentWeekSale: !currentWeekSale[0]?.currentWeekSale
              ? 0
              : Number(currentWeekSale[0]?.currentWeekSale),
            previousWeekSale: !previousWeekSale[0]?.previousWeekSale
              ? 0
              : Number(previousWeekSale[0]?.previousWeekSale),
            currentMonthSale: !currentMonthSale[0]?.currentMonthSale
              ? 0
              : Number(currentMonthSale[0]?.currentMonthSale),
            previousMonthSale: !previousMonthSale[0]?.previousMonthSale
              ? 0
              : Number(previousMonthSale[0]?.previousMonthSale),
            totalRevenue: !totalRevenue[0]?.totalRevenue
              ? 0
              : Number(totalRevenue[0]?.totalRevenue),
            overAllBookings: !overAllBookings ? 0 : Number(overAllBookings),
          },
        })
      );
      dispatch(
        setChartData({
          data: rest,
        })
      );
    } catch (error) {
      console.log(error?.data?.message || error?.message);
    } finally {
      setLoader(false);
    }
  }, []);

  useEffect(() => {
    getAllStatsData(params?.id, selectedActivity?.value);
  }, [selectedActivity]);

  const handleOnBeforePrint = useCallback(() => {
    setIsGenerating(true);
    return new Promise((resolve) => {
      onBeforePrintResolve.current = resolve;
      setTimeout(() => {
        setIsGenerating(false);
        resolve();
      }, 1000);
    });
  }, [setIsGenerating]);

  // Function to generate PDF
  const printFn = useReactToPrint({
    contentRef: printableComponentRef,
    documentTitle: "SalesReport",
    onBeforePrint: handleOnBeforePrint,
    onAfterPrint: () => setIsGenerating(false),
    onPrintError: (error) => {
      setIsGenerating(false);
      console.error("Error printing sales report:", error);
    },
  });

  const downloadOptions = [
    {
      id: 1,
      title: labels.pdf || "PDF",
      value: "PDF",
      action: () => {
        setSelectedView("none");
        // setExportData(false);
        // printFn();
      },
    },
    {
      id: 2,
      title: labels.csv || "CSV",
      value: "CSV",
      action: () => {
        setSelectedView("none");
      },
    },
  ];

  return (
    <Container>
      <BackArrowButton />
      <div className={"px-6 py-3"}>
        <div className={"flex items-center justify-between"}>
          <Heading className={"md:text-fs_32 !capitalize text-fs_24"}>
            {`${data?.isServiceOrVenue} ${labels.details}`}
          </Heading>
          <div className={"relative w-[120px] flex justify-end"}>
            <Button
              onClick={() => {
                setExportData((prev) => !prev);
              }}
              disabled={!!pdfTableData?.length ? false : true}
              img={Icons.Download}
              label={width <= BreakPoints.TAB ? null : "Export"}
              className={
                "flex justify-center !text-white items-center !w-auto !bg-c_primary !py-2 px-4"
              }
            />
            {exportData ? (
              <div
                className={
                  "border bg-white px-3 mt-1 absolute !z-[99999] right-0 top-9 transition-all p-2 text-c_565656 rounded-[6px] text-[16px] w-fit"
                }
              >
                <div
                  onClick={() => {
                    setSelectedView("default");
                    setExportData(false);
                  }}
                  className={"cursor-pointer"}
                >
                  <Paragraph
                    className={
                      "md:!text-fs_16 !whitespace-nowrap text-fs_14 pt-1 py-3 text-center"
                    }
                  >
                    {labels.defaultView}
                  </Paragraph>
                </div>
                <Divider />
                <div
                  onClick={() => {
                    setSelectedView("custom");
                    setExportData(false);
                  }}
                  className={"cursor-pointer"}
                >
                  <Paragraph className="md:!text-fs_16 !whitespace-nowrap text-fs_14 pt-1 py-3 text-center">
                    {labels.customView}
                  </Paragraph>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className={"mt-6"}>
          <Heading className={"md:text-fs_24 text-fs_16 font-outfit_medium"}>
            {data?.service_name || data?.name || labels.notAvailable}
          </Heading>

          <div className={"flex items-center gap-8 flex-wrap py-4 mb-4"}>
            <DetailsFeild
              title={labels.overallBookings}
              description={data?.bookingCount || labels.notAvailable}
              descriptionStyle={"font-outfit_semiBold"}
            />
            <div
              className={"h-[50px] w-[1px] bg-c_DFDFDF sm:block hidden"}
            ></div>
            <DetailsFeild
              title={labels.totalRevenue}
              description={
                `${formatNumberToUSLocale(data?.totalRevenue)} ${
                  labels.omanCurrency
                }` || labels.notAvailable
              }
              descriptionStyle={"font-outfit_semiBold"}
            />

            <div
              className={"h-[50px] w-[1px] bg-c_DFDFDF sm:block hidden"}
            ></div>

            {!!loader ? null : (
              <div className={"flex flex-col gap-2"}>
                <div className={"flex items-center gap-2"}>
                  <div
                    className={
                      "bg-c_34C75929 flex items-center justify-center py-3 px-[2px] rounded"
                    }
                  >
                    <Image
                      src={
                        !!isProfitWeekly ? Icons.ProfitStats : Icons.LossIcon
                      }
                      alt={!!isProfitWeekly ? "profiticon" : "lossicon"}
                      className={"inline-block mx-2 select-none"}
                      draggable={false}
                    />
                  </div>
                  <Paragraph className={"text-c_747474"}>
                    <span className={"font-outfit_semiBold text-black"}>
                      {calculatePercentageChange(
                        statsData?.previousWeekSale,
                        statsData?.currentWeekSale
                      )}
                    </span>{" "}
                    {!!isProfitWeekly
                      ? labels.upFromLastWeek
                      : labels.downFromLastWeek}
                  </Paragraph>
                </div>{" "}
                <div className={"flex items-center gap-2"}>
                  <div
                    className={
                      "bg-c_34C75929 flex items-center justify-center py-3 px-[2px] rounded"
                    }
                  >
                    <Image
                      src={
                        !!isProfitMonthly ? Icons.ProfitStats : Icons.LossIcon
                      }
                      alt={!!isProfitMonthly ? "profiticon" : "lossicon"}
                      className={"inline-block mx-2 select-none"}
                      draggable={false}
                    />
                  </div>
                  <Paragraph className={"text-c_747474"}>
                    <span className={"font-outfit_semiBold text-black"}>
                      {calculatePercentageChange(
                        statsData?.previousMonthSale,
                        statsData?.currentMonthSale
                      )}
                    </span>{" "}
                    {!!isProfitMonthly
                      ? labels.upFromLastMonth
                      : labels.downFromLastMonth}
                  </Paragraph>
                </div>
              </div>
            )}
          </div>

          <Divider />
          <div>
            <Button
              label={labels.weekly}
              onClick={() =>
                setSelectedAactivity({
                  label: "Weekly",
                  value: "weekly",
                })
              }
              className={`rounded-none rounded-bl-md   !w-fit !px-8 ${
                selectedActivity.value === "weekly"
                  ? "bg-c_primary text-white"
                  : "!text-c_818181 !bg-c_EAEAEA"
              }`}
            />
            <Button
              label={labels.monthly}
              onClick={() =>
                setSelectedAactivity({
                  label: "Monthly",
                  value: "monthly",
                })
              }
              className={`rounded-none !w-fit !px-8 ${
                selectedActivity.value === "monthly"
                  ? "bg-c_primary text-white"
                  : "!text-c_818181 !bg-c_EAEAEA"
              }`}
            />
            <Button
              onClick={() =>
                setSelectedAactivity({
                  label: "Yearly",
                  value: "yearly",
                })
              }
              label={labels.yearly}
              className={`rounded-none rounded-br-md  !w-fit !px-8 ${
                selectedActivity?.value === "yearly"
                  ? "bg-c_primary text-white"
                  : "!text-c_818181 !bg-c_EAEAEA"
              }`}
            />
          </div>

          <div className={"!hidden"}>
            <PrintSalesReportTable
              ref={printableComponentRef}
              data={pdfTableData}
              selectedActivity={selectedActivity}
              headers={
                selectedActivity?.value === "weekly"
                  ? labels?.pdfHeaderForWeekly
                  : selectedActivity?.value === "monthly"
                  ? labels?.pdfHeaderForMonthly
                  : labels?.pdfHeaderForYearly
              }
              renderItem={(item, index, pageNumber) => {
                return (
                  <tr className={"!min-h-[40px] !h-[40px]"} key={item?.id}>
                    <td
                      className={
                        "pl-8 truncate font-outfit_regular text-c_202224"
                      }
                    >
                      {item?.month ?? labels.notAvailable}
                    </td>
                    <td
                      className={
                        "pl-3 truncate font-outfit_regular text-c_202224"
                      }
                    >
                      {formatNumberToUSLocale(item?.amount) ??
                        labels.notAvailable}
                    </td>
                    <td
                      className={
                        "pl-3 truncate font-outfit_regular text-c_202224"
                      }
                    >
                      {item?.type ?? labels.notAvailable}
                    </td>
                  </tr>
                );
              }}
            />
          </div>

          <div className={"w-full mt-8 border border-c_D9D9D9 rounded-xl"}>
            <StatisticGraph
              loading={loader}
              chartData={chartData}
              isGenerating={isGenerating}
              filter={selectedActivity?.value}
              onClickDownload={printFn}
              pdfTableData={pdfTableData}
              disabledDownloadButton={!!pdfTableData?.length ? false : true}
            />
          </div>
        </div>

        {selectedView == "default" ? (
          <Modal
            isOpen={selectedView == "default"}
            closeModal={() => {
              setSelectedView("none");
              setSelected("");
            }}
            containerClassName={"!max-w-[700px] !w-[501px]"}
            title={labels.defaultView}
            content={
              <DefaultViewForm
                options={downloadOptions}
                loader={isGenerating || loaderGetExportData}
                selected={selected}
                setSelected={setSelected}
                onClickPdf={getAllExportDataPDF}
                onClickCSV={getAllExportDataCSV}
                selectedId={params?.id}
                filter={selectedActivity?.value}
                startDate={startDate}
                endDate={endDate}
              />
            }
          />
        ) : selectedView == "custom" ? (
          <Modal
            isOpen={selectedView == "custom"}
            closeModal={() => {
              setSelectedView("none");
              setSelected("");
              setStartDate("");
              setEndDate("");
            }}
            containerClassName={"!max-w-[700px] !w-[501px]"}
            title={labels.customView}
            content={
              <CustomViewForm
                options={downloadOptions}
                loader={isGenerating || loaderGetExportData}
                selected={selected}
                setSelected={setSelected}
                onClickPdf={getAllExportDataPDF}
                onClickCSV={getAllExportDataCSV}
                selectedId={params?.id}
                filter={selectedActivity?.value}
                startDate={startDate}
                setStartDate={setStartDate}
                endDate={endDate}
                setEndDate={setEndDate}
              />
            }
          />
        ) : null}
      </div>
    </Container>
  );
};

export default StatisticsDetails;
