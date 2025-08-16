/** @format */

import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  VendorDataList: null,
  vendorDetail: null,
  pageData: null,
  ServiceCategories: null,
  vendorDetailTableListForVenue: null,
  vendorDetailTableListForService: null,
  tablePageDataForVenue: null,
  tablePageDataForService: null,
  ChartData: null,
};

export const VendorSlice = createSlice({
  name: "vendor",
  initialState,
  reducers: {
    setVendorList: (state, action) => {
      state.VendorDataList = action.payload?.data;
      state.pageData = action.payload?.meta;
    },
    setVendorDetailTableListForVenue: (state, action) => {
      state.vendorDetailTableListForVenue = action.payload?.data;
      state.tablePageDataForVenue = action.payload?.meta;
    },
    setVendorDetailTableListForService: (state, action) => {
      state.vendorDetailTableListForService = action.payload?.data;
      state.tablePageDataForService = action.payload?.meta;
    },
    setServiceCategoriesList: (state, action) => {
      state.ServiceCategories = action.payload?.data;
    },
    setVendor: (state, action) => {
      state.VendorDataList[action.payload.index] = action.payload?.data;
      if (((action.payload.index + 1) / 10) % 1 !== 0) {
        state.pageData.totalPages =
          ((state.pageData.totalItems + 1) / 10) % 1 !== 0
            ? parseInt((state.pageData.totalItems + 1) / 10) + 1
            : parseInt((state.pageData.totalItems + 1) / 10);
      }
    },
    removeVendor: (state, action) => {
      state.VendorDataList.splice(action.payload.index, 1);
    },
    setChartData: (state, action) => {
      state.ChartData = action.payload?.data;
    },
  },
});
export const {
  setVendorList,
  setVendor,
  removeVendor,
  setVendorDetailTableListForVenue,
  setVendorDetailTableListForService,
  setServiceCategoriesList,
  setChartData,
} = VendorSlice.actions;
export default VendorSlice.reducer;
export const getVendorList = (state) => state.vendor?.VendorDataList;
export const getVendorDetailTableDataForVenue = (state) =>
  state.vendor?.vendorDetailTableListForVenue;
export const getVendorDetailTableDataForService = (state) =>
  state.vendor?.vendorDetailTableListForService;
export const getAllServiceCategoriesList = (state) =>
  state.vendor?.ServiceCategories;
export const getPageData = (state) => state.vendor?.pageData;
export const getTablePageDataForVenue = (state) => state.vendor?.tablePageDataForVenue;
export const getTablePageDataForService = (state) => state.vendor?.tablePageDataForService;
export const getChartData = (state) => state.vendor?.ChartData;
