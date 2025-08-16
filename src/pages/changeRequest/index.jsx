/** @format */

import React, { useCallback, useEffect, useState } from "react";
import Heading from "../../components/atoms/heading";
import Container from "../../layout/container";
import labels from "../../locale";
import ChangeRequestTable from "../../components/organisms/tables/changeRequestTable/index";
import Modal from "../../components/molecules/modal";
import ChangeRequestModal from "../../components/organisms/modals/changeRequestModal";
import {
  useLazyChangeEventRequestDetailByIdQuery,
  useLazyChangeEventRequestStatusByIdQuery,
  useLazyGetAllChangeEventRequestQuery,
} from "../../services/changeEventRequestService";
import { useDispatch, useSelector } from "react-redux";
import {
  getChangeEventRequestList,
  getPageData,
  setChangeEventRequestList,
} from "../../store/slices/changeEventRequest.slice";
import { EntryStatus } from "../../constants";

const ChangeRequest = () => {
  const dispatch = useDispatch();
  const [openRequestModal, setOpenRequestModal] = useState(null);
  const [showModalRequestModal, setShowModalRequestModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loader, setLoader] = useState(false);
  const [loaderChangeStatus, setLoaderChangeStatus] = useState(false);
  const [allChangeEventRequest, setAllChangeEventRequest] = useState([]);
  const pageData = useSelector(getPageData);
  const [count, setCount] = useState(0);
  const [details, setDetails] = useState(null);
  const [isAccepted, setIsAccepted] = useState(false);
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState({
    reason: null,
  });
  const changeEventRequestDataList = useSelector(getChangeEventRequestList);
  const [getAllChangeEventRequest, { isLoading, isFetching, isError }] =
    useLazyGetAllChangeEventRequestQuery();
  const [
    changeEventRequestDetailById,
    {
      isLoading: loadingGetDetails,
      isFetching: isFetchingGetDetails,
      isError: isErrorGetDetails,
    },
  ] = useLazyChangeEventRequestDetailByIdQuery();
  const [
    changeEventRequestStatusById,
    {
      isLoading: loadingChangeStatus,
      isFetching: isFetchingChangeStatus,
      isError: isErrorChangeStatus,
    },
  ] = useLazyChangeEventRequestStatusByIdQuery();

  const getAllChangeEventRequestData = useCallback(async ({ page }) => {
    try {
      setLoading(true);
      const response = await getAllChangeEventRequest({
        page,
      }).unwrap();
      if (!response?.data) return;
      setAllChangeEventRequest(response.data?.request);
      setCount(response.data?.count);
      dispatch(
        setChangeEventRequestList({
          data: response.data?.request,
          meta: {
            currentPage: page,
            totalItems: response.data?.count,
            itemCount: response.data?.count,
            itemsPerPage: 10,
            totalPages:
              (response.data?.count / 10) % 1 !== 0
                ? parseInt(response.data?.count / 10) + 1
                : parseInt(response.data?.count / 10),
          },
        })
      );
    } catch (error) {
      console.log(error?.data?.message || error?.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const handlerGetChangeEventRequestDetailById = useCallback(async (_id) => {
    try {
      setLoader(true);
      const response = await changeEventRequestDetailById(_id).unwrap();
      if (!response?.data) return;
      setDetails(response?.data);
    } catch (error) {
      console.log(error?.data?.message || error?.message);
    } finally {
      setLoader(false);
    }
  }, []);

  const handlerChangeEventRequestStatusById = useCallback(
    async (_id, _status, _reason) => {
      try {
        if (_status === EntryStatus.REJECTED && !_reason) {
          setErrors((prev) => ({
            ...prev,
            reason: labels.requiredField,
          }));
          return;
        } else {
          setLoaderChangeStatus(true);
          const payload = {
            status: _status,
            ...(_status === EntryStatus.REJECTED ? { reason: _reason } : {}),
          };
          const response = await changeEventRequestStatusById({
            id: _id,
            body: payload,
          }).unwrap();
          if (!response?.data) return;
          setShowModalRequestModal(false);
          setIsAccepted(false);
          setOpenRequestModal(null);
          getAllChangeEventRequestData({ page: 1 });
        }
      } catch (error) {
        console.log(error?.data?.message || error?.message);
      } finally {
        setLoaderChangeStatus(false);
      }
    },
    []
  );

  const btnOptions = [
    {
      id: 1,
      label: labels.reject,
      variant: "none",
      size: "none",
      loader:
        loaderChangeStatus &&
        openRequestModal?.localStatus === EntryStatus.REJECTED,
      className:
        "flex justify-center !h-[52px] items-center md:!text-fs_18 !text-fs_14 !font-outfit_regular !text-white !bg-c_EF394A !py-2 px-3",
      action: () => {
        setIsAccepted(true);
      },
    },
    {
      id: 2,
      label: labels.accept,
      variant: "none",
      size: "none",
      loader:
        loaderChangeStatus &&
        openRequestModal?.localStatus === EntryStatus.ACCEPTED,
      className:
        "flex justify-center !h-[52px] md:!text-fs_18 !text-fs_14 !font-outfit_regular items-center !text-white !bg-c_2CBD4D !py-2 px-3",
      action: () => {
        setIsAccepted(true);
      },
    },
  ];

  useEffect(() => {
    getAllChangeEventRequestData({ page: 1 });
  }, []);

  return (
    <Container>
      <Heading className={"md:text-fs_32 text-fs_24 px-[30px] pt-[30px]"}>
        {labels.changeRequest}
      </Heading>

      <ChangeRequestTable
        pageData={pageData}
        loading={loading}
        loaderGetDetails={loader}
        setLoading={setLoading}
        setLoaderGetDetails={setLoader}
        count={count}
        setCount={setCount}
        setReason={setReason}
        setErrors={setErrors}
        setIsAccepted={setIsAccepted}
        requests={changeEventRequestDataList || allChangeEventRequest}
        setRequests={setAllChangeEventRequest}
        getData={getAllChangeEventRequestData}
        openRequestModal={openRequestModal}
        setOpenRequestModal={setOpenRequestModal}
        showModalRequestModal={showModalRequestModal}
        setShowModalRequestModal={setShowModalRequestModal}
        handlerGetChangeEventRequestDetailById={
          handlerGetChangeEventRequestDetailById
        }
      />

      <Modal
        isOpen={
          showModalRequestModal && !!details && !loader && !isFetchingGetDetails
        }
        closeModal={() => {
          setShowModalRequestModal(false);
        }}
        containerClassName={"!w-[461px]"}
        title={labels.request}
        content={
          <ChangeRequestModal
            data={details}
            openRequestModal={openRequestModal}
            setOpenModal={setOpenRequestModal}
            reason={reason}
            setReason={setReason}
            errors={errors}
            setErrors={setErrors}
            isAccepted={isAccepted}
            setIsAccepted={setIsAccepted}
            btnOptions={
              openRequestModal?.localStatus === EntryStatus.REJECTED
                ? btnOptions?.filter((elm) => elm?.label === "Reject")
                : btnOptions?.filter((elm) => elm?.label === "Accept")
            }
            loadingStatus={loaderChangeStatus}
            handlerChangeEventRequestStatusById={
              handlerChangeEventRequestStatusById
            }
          />
        }
      />
    </Container>
  );
};

export default ChangeRequest;
