/** @format */

import { createSlice } from "@reduxjs/toolkit";
import labels from "../../locale";
import { calculatePercentageChange } from "../../utils";

const initialState = {
  StatisticsData: [
    {
      id: 1,
      title: labels.totalVenues,
      count: 0,
      value: "",
      isProfit: null,
      countType: null,
      bgColor: "bg-c_FFC17A",
    },
    {
      id: 2,
      title: labels.totalBookedVenues,
      count: 0,
      value: "",
      isProfit: null,
      countType: null,
      bgColor: "bg-c_D5C8FF",
    },
    {
      id: 3,
      title: labels.totalVenuesRevenue,
      count: 0,
      value: "",
      isProfit: null,
      countType: "money",
      bgColor: "bg-c_E3F5FF",
    },
    {
      id: 4,
      title: labels.totalServices,
      count: 0,
      value: "11.02",
      isProfit: null,
      countType: null,
      bgColor: "bg-c_30E9F9",
    },
    {
      id: 5,
      title: labels.totalOfferedServices,
      count: 0,
      value: "",
      isProfit: null,
      countType: null,
      bgColor: "bg-c_8CD2FD",
    },
    {
      id: 6,
      title: labels.totalServicesRevenue,
      count: 0,
      value: "",
      isProfit: null,
      countType: "money",
      bgColor: "bg-c_E5ECF6",
    },
  ],
  ChartData: null,
  TableDataList: null,
  statsDetails: null,
  pageData: null,
};

export const StatisticSlice = createSlice({
  name: "statistics",
  initialState,
  reducers: {
    setStatisticsData: (state, action) => {
      const apiData = action.payload?.data;
      state.StatisticsData = state.StatisticsData.map((item) => {
        switch (item.title) {
          case labels.totalVenues || "Total Venues":
            return {
              ...item,
              count: apiData?.totalVenues,
              isProfit: null,
              value: null,
            };
          case labels.totalBookedVenues || "Total Booked Venues":
            return {
              ...item,
              count: apiData?.totalBookedVenues,
              isProfit: null,
              value: null,
            };
          case labels.totalVenuesRevenue || "Total Venue Revenues":
            return {
              ...item,
              count: apiData?.venueStatsDetails[0]?.totalRevenue,
              isProfit:
                Number(apiData.venueStatsDetails[0]?.currentWeekRevenue) >
                Number(apiData.venueStatsDetails[0]?.previousWeekRevenue),
              value: calculatePercentageChange(
                Number(apiData.venueStatsDetails[0]?.previousWeekRevenue),
                Number(apiData.venueStatsDetails[0]?.currentWeekRevenue),
              ),
            };
          case labels.totalServices || "Total Services":
            return {
              ...item,
              count: apiData?.totalService,
              isProfit: null,
              value: null,
            };
          case labels.totalOfferedServices || "Total Offered Services":
            return {
              ...item,
              count: apiData?.totalBookedServices,
              isProfit: null,
              value: null,
            };
          case labels.totalServicesRevenue || "Total Services Revenues":
            return {
              ...item,
              count: apiData?.serviceStatsDetails[0]?.totalRevenue,
              isProfit:
                Number(apiData.serviceStatsDetails[0]?.currentWeekRevenue) >
                Number(apiData.serviceStatsDetails[0]?.previousWeekRevenue),
              value: calculatePercentageChange(
                Number(apiData.serviceStatsDetails[0]?.previousWeekRevenue),
                Number(apiData.serviceStatsDetails[0]?.currentWeekRevenue),
              ),
            };
          default:
            return item;
        }
      });
    },
    setAllEarnings: (state, action) => {
      state.TableDataList = action.payload?.data;
      state.pageData = action.payload?.meta;
    },
    setStatsDetails: (state, action) => {
      state.statsDetails = action.payload?.data;
    },
    setChartData: (state, action) => {
      state.ChartData = action.payload?.data;
    },
  },
});
export const {
  setStatisticsData,
  setAllEarnings,
  setStatsDetails,
  setChartData,
} = StatisticSlice.actions;
export default StatisticSlice.reducer;
export const getStatisticsData = (state) => state.statistics?.StatisticsData;
export const getChartData = (state) => state.statistics?.ChartData;
export const getTableDataList = (state) => state.statistics?.TableDataList;
export const getPageData = (state) => state.statistics?.pageData;
export const getStatsData = (state) => state.statistics?.statsDetails;
