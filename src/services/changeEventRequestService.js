/** @format */

import { endpoints } from "../constants/endpoints.constants";
import { apiMethod } from "../constants/api-methods.constants";
import baseApi from "./api";

const getAllChangeEventRequest = ({ page = 1 }) => {
  return {
    url: endpoints.getAllChangeEventRequest({ page }),
    method: apiMethod.GET,
  };
};

const changeEventRequestDetailById = (id) => {
  return {
    url: endpoints.changeEventRequestDetailById(id),
    method: apiMethod.GET,
  };
};

const changeEventRequestStatusById = ({ id = "", body = null }) => {
  return {
    url: endpoints.changeEventRequestStatusById({ id }),
    method: apiMethod.PATCH,
    body,
  };
};

export const ChangeEventRequest = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAllChangeEventRequest: build.query({ query: getAllChangeEventRequest }),
    changeEventRequestDetailById: build.query({
      query: changeEventRequestDetailById,
    }),
    changeEventRequestStatusById: build.query({
      query: changeEventRequestStatusById,
    }),
  }),
  overrideExisting: true,
});

export const {
  useLazyGetAllChangeEventRequestQuery,
  useLazyChangeEventRequestDetailByIdQuery,
  useLazyChangeEventRequestStatusByIdQuery,
} = ChangeEventRequest;
