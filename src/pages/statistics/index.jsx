/** @format */

import React, {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import labels from "../../locale";
import DashboardCard from "../../components/organisms/dashboardCard";
import Heading from "../../components/atoms/heading";
import Button from "../../components/atoms/button";
import StatsTable from "../../components/organisms/tables/statsTable";
import { Icons } from "../../assets/icons";
import Modal from "../../components/molecules/modal";
import ExportDataForm from "../../components/molecules/forms/exportDataForm";
import {
  useLazyGetAllEarningsDataQuery,
  useLazyGetAllStatisticsDataQuery,
} from "../../services/statisticService";
import {
  getPageData,
  getStatisticsData,
  getTableDataList,
  setAllEarnings,
  setStatisticsData,
} from "../../store/slices/statistics.slice";
import { useDispatch, useSelector } from "react-redux";
import PageHeader from "../../components/organisms/pageHeader";
import useWindowWidth from "../../hooks/useWindowWidth";
import { useReactToPrint } from "react-to-print";
import PrintSalesReportTable from "../../components/organisms/printSalesReportTable";
import axios from "axios";
import { getToken } from "../../store/slices/auth.slice";
import moment from "moment";

const Statistics = () => {
  const token = useSelector(getToken);
  const width = useWindowWidth();
  const printableComponentRef = useRef(null);
  const onBeforePrintResolve = useRef(null);
  const dispatch = useDispatch();
  const [selectedTab, setSelectedTab] = useState("service");
  const [exportData, setExportData] = useState(false);
  const [selected, setSelected] = useState("");
  const [selectedView, setSelectedView] = useState("none");
  const statisticsData = useSelector(getStatisticsData);
  const allEarnings = useSelector(getTableDataList);
  const pageData = useSelector(getPageData);
  const [isGenerating, setIsGenerating] = useState(false);
  const [earnings, setEarnings] = useState([]);
  const [allExportData, setAllExportData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loaderGetExportData, setLoaderGetExportData] = useState(false);
  const [loader, setLoader] = useState(true);
  const [count, setCount] = useState(0);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [getAllStatisticsData, { isLoading, isFetching, isError }] =
    useLazyGetAllStatisticsDataQuery();
  const [
    getAllEarningsData,
    {
      isLoading: loadingGetEarnings,
      isFetching: isFetchingGetEarnings,
      isError: isErrorGetEarnings,
    },
  ] = useLazyGetAllEarningsDataQuery();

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
        // setSelectedView("none");
        // setExportData(false);
        // printFn();
      },
    },
    {
      id: 2,
      title: labels.csv || "CSV",
      value: "CSV",
      action: () => {},
    },
  ];

  const headerActionButtons = [
    {
      id: 1,
      title: "services",
      value: "service",
      icon: null,
      variant: "primary",
      size: "md",
      action: () => {
        setSelectedTab("service");
      },
    },
    {
      id: 2,
      title: "venues",
      value: "venues",
      icon: null,
      variant: "primary-outline",
      size: "md",
      action: () => {
        setSelectedTab("venues");
      },
    },
  ];

  const handlerGetAllStatisticsData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getAllStatisticsData().unwrap();
      if (!response?.data) return;
      const {
        totalVenues,
        totalService,
        totalBookedVenues,
        totalBookedServices,
        serviceStatsDetails,
        venueStatsDetails,
      } = response.data;
      dispatch(
        setStatisticsData({
          data: {
            totalVenues,
            totalService,
            totalBookedVenues,
            totalBookedServices,
            serviceStatsDetails,
            venueStatsDetails,
          },
        })
      );
    } catch (error) {
      console.log(error?.data?.message || error?.message || error);
    } finally {
      setLoading(false);
    }
  }, []);

  const getAllExportDataCSV = async (_filter, _startDate, _endDate) => {
    const url =
      "https://api-event-79544238201.me-central1.run.app/api/v1/stats/admin-earning-details/CSV";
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

  const getAllExportDataPDF = async (_filter, _startDate, _endDate) => {
    const url = `https://api-event-79544238201.me-central1.run.app/api/v1/stats/pdf-admin-earning-details`;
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

  const getAllEarnings = useCallback(async ({ page, filter }) => {
    setLoader(true);
    try {
      const response = await getAllEarningsData({
        page,
        filter,
      }).unwrap();
      if (!response) return;
      setEarnings(response.data?.earningsDetails);
      setCount(response.data?.count);
      dispatch(
        setAllEarnings({
          data: response.data?.earningsDetails,
          meta: {
            currentPage: page,
            totalItems: response.data?.count,
            itemCount: response.data?.count,
            itemsPerPage: 6,
            totalPages:
              (response.data?.count / 6) % 1 !== 0
                ? parseInt(response.data?.count / 6) + 1
                : parseInt(response.data?.count / 6),
          },
        })
      );
    } catch (error) {
      console.log(error?.data?.message || error?.message);
    } finally {
      setLoader(false);
    }
  }, []);

  useEffect(() => {
    getAllEarnings({ page: 1, filter: selectedTab });
  }, [selectedTab]);

  useEffect(() => {
    handlerGetAllStatisticsData();
  }, []);

  return (
    <Fragment>
      <div className={"mb-6 flex justify-between items-center"}>
        <Heading className={"md:text-fs_32 capitalize text-fs_24"}>
          {labels?.statistics}
        </Heading>
        <Button
          onClick={() => {
            setStartDate("");
            setEndDate("");
            setSelected("");
            setExportData(true);
          }}
          img={Icons.Download}
          label={"Export"}
          className={`flex justify-center !text-white items-center !w-auto !bg-c_primary !py-2 px-4`}
        />
      </div>
      <div className={"grid grid-cols-4 gap-6"}>
        {statisticsData?.map((item, idx) => {
          return (
            <DashboardCard
              type={"stats"}
              count={item?.count}
              countTypeIsMoney={item?.countType === "money" ? true : false}
              title={item?.title}
              isProfit={item?.isProfit}
              value={item?.value}
              key={idx}
              index={idx}
              bgColor={item?.bgColor}
              className={`${
                idx == 2 || idx == 5
                  ? "lg:col-span-2 col-span-4"
                  : "lg:col-span-1 col-span-2"
              } `}
            />
          );
        })}
      </div>

      <div className={"mt-6 bg-white rounded-2xl"}>
        <div
          className={
            "!w-full flex justify-between pt-0 flex-wrap gap-4 items-center"
          }
        >
          <PageHeader
            searchBarVisible={false}
            title={selectedTab === "service" ? labels.services : labels.venues}
            actions={headerActionButtons}
            selectedTab={selectedTab}
            setSelectedTab={setSelectedTab}
          />
        </div>

        <div className={"!hidden"}>
          <PrintSalesReportTable
            ref={printableComponentRef}
            data={allExportData}
            selectedActivity={selectedTab}
            headers={
              selectedTab === "weekly"
                ? labels?.pdfHeaderForWeekly
                : selectedTab === "monthly"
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

        <StatsTable
          loading={loader}
          pageData={pageData}
          getData={getAllEarnings}
          filter={selectedTab}
          header={
            selectedTab === "service"
              ? labels.statisticsServicesHeader
              : labels.statisticsVenueHeader
          }
          type={
            selectedTab === "service"
              ? `${labels.services} ${labels.statistics}`
              : `${labels.venues} ${labels.statistics}`
          }
          earnings={allEarnings || earnings}
        />
      </div>

      {exportData ? (
        <Modal
          isOpen={exportData}
          closeModal={() => setExportData(false)}
          containerClassName={"!max-w-[700px] !w-[480px]"}
          title={labels.exportData}
          content={
            <ExportDataForm
              options={downloadOptions}
              loader={isGenerating || loaderGetExportData}
              filter={selectedTab}
              selected={selected}
              setSelected={setSelected}
              onClickPdf={getAllExportDataPDF}
              onClickCSV={getAllExportDataCSV}
              startDate={startDate}
              setStartDate={setStartDate}
              endDate={endDate}
              setEndDate={setEndDate}
            />
          }
        />
      ) : null}
    </Fragment>
  );
};

export default Statistics;
