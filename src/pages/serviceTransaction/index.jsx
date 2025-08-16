/** @format */

import { useCallback, useEffect, useState } from "react";
import { Icons } from "../../assets/icons";
import PageHeader from "../../components/organisms/pageHeader";
import Container from "../../layout/container";
import labels from "../../locale";
import { PaymentStatusForService } from "../../constants";
import ServiceTransactionHistoryTable from "../../components/organisms/tables/serviceTransactionHistoryTable";
import { useDispatch, useSelector } from "react-redux";
import { useLazyGetAllTransactionHistoryByDateAndFilterQuery } from "../../services/transactionService";
import {
  getTransactionHistoryDataList,
  setTransactionHistoryDataList,
  transactionHistoryPageData,
} from "../../store/slices/transaction.slice";
import moment from "moment";

const { addNew, search, serviceTransactionHistory } = labels;
const { PlusIcon } = Icons;

const ServiceTransaction = () => {
  const dispatch = useDispatch();
  const [searchInputValue, setSearchInputValue] = useState("");
  const transactions = useSelector(getTransactionHistoryDataList);
  const pageData = useSelector(transactionHistoryPageData);
  const [selectedTab, setSelectedTab] = useState("services");
  const [dateSelected, setDateSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [allTransactions, setAllTransactions] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);

  const [
    getAllTransactionHistoryByDateAndFilter,
    { isLoading, isFetching, isError },
  ] = useLazyGetAllTransactionHistoryByDateAndFilterQuery();

  const getAllTransactions = useCallback(
    async ({ page, type, date, paymentStatus }) => {
      setLoading(true);
      try {
        const response = await getAllTransactionHistoryByDateAndFilter({
          page,
          type,
          date,
          search: searchInputValue,
          payment: paymentStatus,
        }).unwrap();
        if (!response?.data) return;
        setAllTransactions(response.data?.history);
        setCount(response.data?.count);
        dispatch(
          setTransactionHistoryDataList({
            data: response.data?.history,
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
        console.log(error?.data?.message || error);
      } finally {
        setLoading(false);
      }
    },
    [searchInputValue, dateSelected, filter]
  );

  useEffect(() => {
    getAllTransactions({
      page,
      type: "service",
      date: !!dateSelected ? moment(dateSelected).format("YYYY-MM-DD") : "",
      paymentStatus: filter?.value || "",
    });
  }, [searchInputValue, dateSelected, filter]);

  return (
    <Container>
      <PageHeader
        title={serviceTransactionHistory}
        titleClassName={"!text-fs_20 md:!text-fs_24"}
        badgeTitle={addNew}
        setSearchValue={setSearchInputValue}
        searchValue={searchInputValue}
        firstBadgeAction={addNew}
        placeholderText={search}
        badgeIcon={PlusIcon}
        setFirstBadgeAction={() => {
          setAddNewBadge((prev) => !prev);
        }}
        badgeVisible={false}
        selectedTab={selectedTab}
        searchWidthFixed={false}
        setSelectedTab={setSelectedTab}
        showTransactionFilterOptions
        showTransactionDateFilterOptions
        paymentStatusOptions={PaymentStatusForService}
        filter={filter}
        setFilter={setFilter}
        dateSelected={dateSelected}
        setDateSelected={setDateSelected}
        setPage={setPage}
      />

      <ServiceTransactionHistoryTable
        pageData={pageData}
        loading={loading}
        setLoading={setLoading}
        search={searchInputValue}
        setSearch={setSearchInputValue}
        transactions={transactions || allTransactions}
        setAllTransactions={setAllTransactions}
        count={count}
        setCount={setCount}
        getData={getAllTransactions}
        type={"service"}
        date={!!dateSelected ? moment(dateSelected).format("YYYY-MM-DD") : ""}
        paymentStatus={filter?.value}
      />
    </Container>
  );
};

export default ServiceTransaction;
