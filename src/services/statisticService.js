/** @format */

import { endpoints } from "../constants/endpoints.constants";
import { apiMethod } from "../constants/api-methods.constants";
import baseApi from "./api";

const getAllStatisticsData = () => {
  return {
    url: endpoints.getAllStatisticsData(),
    method: apiMethod.GET,
  };
};

const getAllEarningsData = ({ page = 1, filter = "" }) => {
  return {
    url: endpoints.getAllEarningsData({ page, filter }),
    method: apiMethod.GET,
  };
};

const getServiceStatsDetailsByIdAndFilter = ({ id = "", filter = "" }) => {
  return {
    url: endpoints.getServiceStatsDetailsByIdAndFilter({ id, filter }),
    method: apiMethod.GET,
  };
};

const getVenueStatsDetailsByIdAndFilter = ({ id = "", filter = "" }) => {
  return {
    url: endpoints.getVenueStatsDetailsByIdAndFilter({ id, filter }),
    method: apiMethod.GET,
  };
};

export const Statistics = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAllStatisticsData: build.query({ query: getAllStatisticsData }),
    getAllEarningsData: build.query({ query: getAllEarningsData }),
    getServiceStatsDetailsByIdAndFilter: build.query({
      query: getServiceStatsDetailsByIdAndFilter,
    }),
    getVenueStatsDetailsByIdAndFilter: build.query({
      query: getVenueStatsDetailsByIdAndFilter,
    }),
  }),
  overrideExisting: true,
});

export const {
  useLazyGetAllStatisticsDataQuery,
  useLazyGetAllEarningsDataQuery,
  useLazyGetServiceStatsDetailsByIdAndFilterQuery,
  useLazyGetVenueStatsDetailsByIdAndFilterQuery,
} = Statistics;
