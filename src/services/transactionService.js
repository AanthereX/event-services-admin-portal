/** @format */

import { endpoints } from "../constants/endpoints.constants";
import { apiMethod } from "../constants/api-methods.constants";
import baseApi from "./api";

const getAllTransactions = ({ page = 1, id = "", payment = "" }) => {
  return {
    url: endpoints.getAllTransactions({ page, id, payment }),
    method: apiMethod.GET,
  };
};

const getAllTransactionHistoryByDateAndFilter = ({
  page = 1,
  type = "",
  date = "",
  search = "",
  payment = "",
}) => {
  return {
    url: endpoints.getAllTransactionHistoryByDateAndFilter({
      page,
      type,
      date,
      search,
      payment,
    }),
    method: apiMethod.GET,
  };
};

export const Transactions = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAllTransactions: build.query({ query: getAllTransactions }),
  }),
  endpoints: (build) => ({
    getAllTransactionHistoryByDateAndFilter: build.query({
      query: getAllTransactionHistoryByDateAndFilter,
    }),
  }),
  overrideExisting: true,
});

export const {
  useLazyGetAllTransactionsQuery,
  useLazyGetAllTransactionHistoryByDateAndFilterQuery,
} = Transactions;
