/** @format */

import React, {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocation, useParams } from "react-router-dom";
import Paragraph from "../../components/atoms/paragraph";
import labels from "../../locale";
import VendorsDetailsHeader from "../../components/organisms/vendorsDetailsHeader";
import Divider from "../../components/atoms/divider";
import VenueTable from "../../components/organisms/tables/venueTable";
import ServiceTable from "../../components/organisms/tables/servicesTable";
import Container from "../../layout/container";
import BackArrowButton from "../../components/molecules/backArrowButton";
import Button from "../../components/atoms/button";
import {
  useLazyGetVendorByIdQuery,
  useLazyGetVendorServiceAndVenuesEarningsQuery,
  useLazyGetVendorServicesByIdQuery,
  useLazyGetVendorVenuesByIdQuery,
  useUpdateVendorStatusMutation,
} from "../../services/vendorService";
import ApiLoader from "../../components/loaders/apiLoader";
import { toast } from "sonner";
import { Icons } from "../../assets/icons";
import DialogModal from "../../components/organisms/modals/confirmationDialog";
import Modal from "../../components/molecules/modal";
import { useVenueVisibilityMutation } from "../../services/venues";
import { useProviderServiceVisibilityMutation } from "../../services/providerService";
import { useDispatch, useSelector } from "react-redux";
import {
  getChartData,
  getTablePageDataForService,
  getTablePageDataForVenue,
  getVendorDetailTableDataForService,
  getVendorDetailTableDataForVenue,
  setChartData,
  setVendorDetailTableListForService,
  setVendorDetailTableListForVenue,
} from "../../store/slices/vendor.slice";
import StatisticGraphTwoDataSets from "../../components/organisms/statsGraphTwoDataSets";
import { useReactToPrint } from "react-to-print";
import PrintSalesReportTable from "../../components/organisms/printSalesReportTable";
import { formatNumberToUSLocale } from "../../utils";

const VendorDetail = () => {
  const printableComponentRef = useRef(null);
  const onBeforePrintResolve = useRef(null);
  const { TickConfirmationIcon, CrossConfirmationIcon } = Icons;
  const location = useLocation();
  const dispatch = useDispatch();
  const params = useParams();
  const vendorId = location.state?.data?.id || params?.id;
  const [loading, setLoading] = useState(true);
  const [loader, setLoader] = useState(true);
  const tableDataForVenue = useSelector(getVendorDetailTableDataForVenue);
  const tableDataForService = useSelector(getVendorDetailTableDataForService);
  const pageDataForVenue = useSelector(getTablePageDataForVenue);
  const pageDataForService = useSelector(getTablePageDataForService);
  const chartData = useSelector(getChartData);
  const [vendorData, setVendorData] = useState([]);
  const [page, setPage] = useState(1);
  const [venues, setVenues] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedActivity, setSelectedAactivity] = useState("venues");
  const [loaderGetVenues, setLoaderGetVenues] = useState(true);
  const [loaderGetServices, setLoaderGetServices] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [selected, setSelected] = useState(null);
  const [pdfTableData, setPdfTableData] = useState(null);
  const [showStatusUpdateModal, setShowStatusUpdateModal] = useState(false);
  const [filter, setFilter] = useState({
    label: "Weekly",
    value: "weekly",
  });

  const processChartData = (chartData) => {
    if (!chartData) return [];

    const serviceKey = Object.keys(chartData).find((key) =>
      key.includes("serviceEarning")
    );
    const venueKey = Object.keys(chartData).find((key) =>
      key.includes("venueEarning")
    );

    const serviceData = chartData[serviceKey] || [];
    const venueData = chartData[venueKey] || [];

    // Create a map of all unique time periods (year, month, week)
    const uniqueTimes = new Set([
      ...serviceData.map((entry) =>
        (entry.year || entry.month_year || entry.day_of_week || "")
          .replace(/\s+/g, " ")
          .trim()
      ),
      ...venueData.map((entry) =>
        (entry.year || entry.month_year || entry.day_of_week || "")
          .replace(/\s+/g, " ")
          .trim()
      ),
    ]);

    return Array.from(uniqueTimes).map((time) => {
      const serviceEntry = serviceData.find(
        (service) =>
          (service.year || service.month_year || service.day_of_week || "")
            .replace(/\s+/g, " ")
            .trim() === time
      );
      const venueEntry = venueData.find(
        (venue) =>
          (venue.year || venue.month_year || venue.day_of_week || "")
            .replace(/\s+/g, " ")
            .trim() === time
      );

      return {
        service_amount: serviceEntry ? serviceEntry.total_amount : 0,
        venue_amount: venueEntry ? venueEntry.total_amount : 0,
        type: "service & venue",
        time: time,
      };
    });
  };

  useEffect(() => {
    setPdfTableData(processChartData(chartData));
  }, [chartData]);

  const [getVendorById, { isLoading, isFetching, isError }] =
    useLazyGetVendorByIdQuery();
  const [
    updateVendorStatus,
    {
      isLoading: isLoadingUpdateStatus,
      isFetching: updateStatusFetching,
      isError: updateStatusIsError,
    },
  ] = useUpdateVendorStatusMutation();
  const [
    getVendorVenuesById,
    { isLoading: loadingGetVendorVenues, isFetching: fetchingVendorVenues },
  ] = useLazyGetVendorVenuesByIdQuery();
  const [
    getVendorServiceAndVenuesEarnings,
    { isLoading: loadingGetStats, isFetching: fetchingStats },
  ] = useLazyGetVendorServiceAndVenuesEarningsQuery();
  const [
    getVendorServicesById,
    { isLoading: loadingGetVendorServices, isFetching: fetchingVendorServices },
  ] = useLazyGetVendorServicesByIdQuery();
  const [
    venueVisibility,
    {
      isLoading: isLoadingToggleVisibility,
      isFetching: toggleVisibilityFetching,
      isError: toggleVisibilityIsError,
    },
  ] = useVenueVisibilityMutation();
  const [
    providerServiceVisibility,
    {
      isLoading: isLoadingToggleVisibilityForService,
      isFetching: toggleVisibilityFetchingForService,
      isError: toggleVisibilityIsErrorForService,
    },
  ] = useProviderServiceVisibilityMutation();

  const dropDownOptions = [
    { label: "Yearly", value: "yearly" },
    { label: "Monthly", value: "monthly" },
    { label: "Weekly", value: "weekly" },
  ];

  const statusUpdateConfirmationOptions = [
    {
      id: 1,
      label: labels.cancel,
      variant: "primary-outline",
      size: "md",
      loader: null,
      action: () => {
        setShowStatusUpdateModal(false);
      },
    },
    {
      id: 2,
      label: labels.confirm,
      variant: "primary",
      size: "md",
      loader: isLoadingUpdateStatus,
      action: () => {
        handlerUpdateVendorStatus(selected?.id, selected?.status);
      },
    },
  ];

  const handlerGetVendorDetailsById = useCallback(async (_vendorId) => {
    try {
      const response = await getVendorById({ id: _vendorId }).unwrap();
      if (!!response) {
        setVendorData(response?.data);
      }
    } catch (error) {
      console.log(error?.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const handlerGetAllStatsEarnings = useCallback(
    async ({ _vendorId = "", _filter = "" }) => {
      try {
        setLoader(true);
        const response = await getVendorServiceAndVenuesEarnings({
          vendorId: _vendorId,
          filter: _filter,
        }).unwrap();
        if (!!response?.data) {
          dispatch(
            setChartData({
              data: response?.data,
            })
          );
        }
      } catch (error) {
        console.log(error?.message);
      } finally {
        setLoader(false);
      }
    },
    []
  );

  const handleToggleVisibilityForVenue = async (_id) => {
    try {
      const response = await venueVisibility({
        id: _id,
      }).unwrap();
      if (!response) return;
      toast.success(response?.message);
    } catch (error) {
      toast.error(error?.data?.message);
    }
  };

  const handleToggleVisibilityForService = async (_id) => {
    try {
      const response = await providerServiceVisibility({
        id: _id,
      }).unwrap();
      if (!response) return;
      toast.success(response?.message);
    } catch (error) {
      toast.error(error?.data?.message || error?.message);
    }
  };

  const handlerUpdateVendorStatus = useCallback(async (_id, _status) => {
    try {
      const payload = { status: _status };
      const response = await updateVendorStatus({
        id: _id,
        body: payload,
      }).unwrap();
      if (!!response) {
        toast.success(response?.message);
        setShowStatusUpdateModal(false);
        handlerGetVendorDetailsById(vendorId);
      }
    } catch (error) {
      toast.error(error?.message);
    }
  }, []);

  const handlerGetVendorVenuesById = useCallback(async ({ page, vendorId }) => {
    try {
      const response = await getVendorVenuesById({
        page,
        id: vendorId,
      }).unwrap();
      if (!!response?.data) {
        dispatch(
          setVendorDetailTableListForVenue({
            data: response.data?.venues,
            meta: {
              currentPage: page,
              totalItems: response.data?.count,
              itemCount: response.data?.count,
              itemsPerPage: 5,
              totalPages:
                (response.data?.count / 5) % 1 !== 0
                  ? parseInt(response.data?.count / 5) + 1
                  : parseInt(response.data?.count / 5),
            },
          })
        );
        setVenues(response?.data?.venues);
      }
    } catch (error) {
      console.log(error?.message);
    } finally {
      setLoaderGetVenues(false);
    }
  }, []);

  const handlerGetVendorServicesById = useCallback(
    async ({ page, vendorId }) => {
      try {
        const response = await getVendorServicesById({
          page,
          id: vendorId,
        }).unwrap();
        if (!!response?.data) {
          dispatch(
            setVendorDetailTableListForService({
              data: response.data?.service,
              meta: {
                currentPage: page,
                totalItems: response.data?.count,
                itemCount: response.data?.count,
                itemsPerPage: 5,
                totalPages:
                  (response.data?.count / 5) % 1 !== 0
                    ? parseInt(response.data?.count / 5) + 1
                    : parseInt(response.data?.count / 5),
              },
            })
          );
          setServices(response?.data?.service);
        }
      } catch (error) {
        console.log(error?.message);
      }
    },
    []
  );

  useEffect(() => {
    if (!isInitialized) {
      setIsInitialized(true);
      return;
    }

    if (selectedActivity === "services") {
      handlerGetVendorServicesById({ page, vendorId });
    }
  }, [
    selectedActivity,
    page,
    vendorId,
    handlerGetVendorServicesById,
    isInitialized,
  ]);

  useEffect(() => {
    handlerGetVendorDetailsById(vendorId);
    handlerGetVendorVenuesById({ page, vendorId });
  }, [vendorId]);

  useEffect(() => {
    handlerGetAllStatsEarnings({ _vendorId: vendorId, _filter: filter?.value });
  }, [filter, vendorId]);

  const handleOnBeforePrint = useCallback(() => {
    setIsGenerating(true);
    return new Promise((resolve) => {
      onBeforePrintResolve.current = resolve;
      setTimeout(() => {
        setIsGenerating(false);
        resolve();
      }, 200);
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

  return (
    <Container>
      <ApiLoader block={loading || loaderGetVenues}>
        <Fragment>
          <BackArrowButton />
          <div className={"md:px-6 px-4 py-3"}>
            <VendorsDetailsHeader
              selected={selected}
              setSelected={setSelected}
              data={vendorData}
              showStatusUpdateModal={showStatusUpdateModal}
              setShowStatusUpdateModal={setShowStatusUpdateModal}
            />
          </div>

          <div className={"px-6 flex flex-col"}>
            <Divider />
            <div className={"mb-10"}>
              <Button
                label={labels.venues}
                onClick={() => setSelectedAactivity("venues")}
                className={`rounded-none rounded-bl-md !w-fit !px-8 ${
                  selectedActivity === "venues"
                    ? "bg-c_primary text-white"
                    : "!text-c_818181 !bg-c_EAEAEA"
                }`}
              />

              <Button
                label={labels.services}
                onClick={() => setSelectedAactivity("services")}
                className={`rounded-none rounded-br-md !w-fit !px-8 ${
                  selectedActivity === "services"
                    ? "bg-c_primary text-white"
                    : "!text-c_818181 !bg-c_EAEAEA"
                }`}
              />
            </div>
            {selectedActivity == "venues" ? (
              <div className={"pt-4 border border-c_D1D1D1 rounded-[16px]"}>
                <div className="px-4">
                  <Paragraph
                    className={
                      "font-outfit_semiBold text-fs_24 md:text-fs_32 leading-[40px]"
                    }
                  >
                    {labels.venues}
                  </Paragraph>
                </div>
                <VenueTable
                  vendorId={vendorId}
                  data={tableDataForVenue || venues}
                  pageData={pageDataForVenue}
                  onStatusChange={handleToggleVisibilityForVenue}
                  loading={loadingGetVendorVenues}
                  getData={handlerGetVendorVenuesById}
                />
              </div>
            ) : (
              <div className={"py-4 border border-c_D1D1D1 rounded-[16px]"}>
                <div className={"px-4"}>
                  <Paragraph
                    className={
                      "font-outfit_semiBold text-fs_24 md:text-fs_32 leading-[40px]"
                    }
                  >
                    {labels.services}
                  </Paragraph>
                </div>
                <ServiceTable
                  vendorId={vendorId}
                  data={tableDataForService || services}
                  pageData={pageDataForService}
                  onStatusChange={handleToggleVisibilityForService}
                  loading={loadingGetVendorServices}
                  getData={handlerGetVendorServicesById}
                />
              </div>
            )}

            <div className={"!hidden"}>
              <PrintSalesReportTable
                ref={printableComponentRef}
                data={pdfTableData}
                selectedActivity={filter}
                headers={
                  filter?.value === "weekly"
                    ? labels?.weeklyServiceVenuePdfHeader
                    : filter?.value === "monthly"
                    ? labels?.monthlyServiceVenuePdfHeader
                    : labels?.yearlyServiceVenuePdfHeader
                }
                renderItem={(item, index, pageNumber) => {
                  return (
                    <tr className={"!min-h-[40px] !h-[40px]"} key={item?.id}>
                      <td
                        className={
                          "pl-8 truncate font-outfit_regular text-c_202224"
                        }
                      >
                        {item?.time ?? labels.notAvailable}
                      </td>
                      <td
                        className={
                          "pl-3 truncate font-outfit_regular text-c_202224"
                        }
                      >
                        {formatNumberToUSLocale(item?.venue_amount) ??
                          labels.notAvailable}
                      </td>
                      <td
                        className={
                          "pl-3 truncate font-outfit_regular text-c_202224"
                        }
                      >
                        {formatNumberToUSLocale(item?.service_amount) ??
                          labels.notAvailable}
                      </td>
                    </tr>
                  );
                }}
              />
            </div>

            <StatisticGraphTwoDataSets
              loading={loader}
              chartData={chartData}
              selectedItem={filter}
              setSelectedItem={setFilter}
              dropDownOptions={dropDownOptions}
              onClickDownload={printFn}
              pdfTableData={pdfTableData}
              isGenerating={isGenerating}
              disabledDownloadButton={!!pdfTableData?.length ? false : true}
            />
          </div>
        </Fragment>
      </ApiLoader>

      {showStatusUpdateModal && (
        <Modal
          isOpen={showStatusUpdateModal}
          closeModal={() => setShowStatusUpdateModal(false)}
          containerClassName={"!w-[461px]"}
          title={null}
          content={
            <DialogModal
              modalImg={
                selected?.status === "accepted"
                  ? TickConfirmationIcon
                  : CrossConfirmationIcon
              }
              modalImgAlt={
                selected?.status === "accepted" ? "tickIcon" : "crossIcon"
              }
              modalImgClassName={""}
              btnOptions={statusUpdateConfirmationOptions}
              title={labels.areYouSure}
              tagline={
                selected?.status === "accepted"
                  ? labels.youWantToAcceptTheVendorStatus
                  : labels.youWantToRejectTheVendorStatus
              }
            />
          }
        />
      )}
    </Container>
  );
};

export default VendorDetail;
