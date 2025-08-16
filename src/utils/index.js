/** @format */

import moment from "moment";
import clsx from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs) => {
  return twMerge(clsx(inputs));
};

// utility function for setting data in LS
export const setLocalStorageData = (key, value) => {
  typeof value === "object"
    ? localStorage.setItem(key, JSON.stringify(value))
    : localStorage.setItem(key, value);
};

// utility function for getting data from LS
export const getLocalStorageData = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return localStorage.getItem(key);
  }
};

// function to return "YES" or "NO" depending on param passed
export const returnYesOrNo = (value) => {
  return !!value ? "Yes" : "No";
};

// utility function for removing data from LS
export const removeLocalStorageData = (key) => {
  localStorage.removeItem(key);
};

// capitalize first letter
export const capitalizeFirstLetter = (str) => {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export const kFormatter = (num) => {
  const value = Number(num);
  if (value >= 1000) {
    const formatted = (value / 1000).toFixed(1);
    return formatted.endsWith(".0")
      ? `${formatted?.slice(0, -2) + "k"}`
      : formatted + "k";
  } else {
    return value?.toString();
  }
};

export const formatNumberToUSLocale = (num) => {
  const value = Number(num);
  return new Intl.NumberFormat("en-US").format(value);
};

export const getDateBasedOnTab = (selectedTab) => {
  const format = "DD MMMM YYYY";
  const yearlyFormat = "YYYY";
  const monthlyFormat = "MMMM";
  const today = moment();

  if (selectedTab === "yearly") {
    const startYear = moment().subtract(5, "years").format(yearlyFormat);
    const endYear = today.format(yearlyFormat);
    return `${startYear} - ${endYear}`;
  } else if (selectedTab === "weekly") {
    const weekStart = moment().subtract(6, "days"); // Include today in the range
    return `${weekStart.format(format)} - ${today.format(format)}`;
  } else if (selectedTab === "monthly") {
    const monthStart = moment().subtract(11, "months"); // Subtract 11 months for a full 12-month range
    return `${monthStart.format(monthlyFormat)} - ${today.format(
      monthlyFormat
    )}`;
  }

  return null;
};

/**
 * Calculate the percentage of increase or decrease between two numbers.
 *
 * @param {number} previous - The previous value.
 * @param {number} current - The current value.
 * @returns {string} - The percentage with a "+" or "-" sign.
 */
export const calculatePercentageChange = (previous, current) => {
  if ((previous === 0 && current === 0) || previous === current) return "0%"; // If both are 0
  if (previous === 0) return `${kFormatter((current * 100).toFixed(1))}%`; // When previous is 0
  if (current === 0) return `${((previous / previous) * 100).toFixed(1)}%`; // When current is 0

  const percentageChange = ((current - previous) / previous) * 100;
  return `${
    current === previous ? "" : current > previous ? "+" : "-"
  }${Math.abs(percentageChange).toFixed(1)}%`;
};

export const checkRequestServiceStatus = (status, labels) => {
  if (["pending", "underReview"].includes(status)) {
    return `${labels.pending}`;
  } else if (["cancelled", "declined", "rejected"].includes(status)) {
    return `${labels.declined}`;
  } else if (["accepted", "approved"].includes(status)) {
    return `${labels.accepted}`;
  } else {
    return ``;
  }
};

export const checkTransactionsStatus = (status, labels) => {
  if (["pending", "underReview"].includes(status)) {
    return `${labels.pending}`;
  } else if (["cancelled", "declined"].includes(status)) {
    return `${labels.declined}`;
  } else if (["rejected"].includes(status)) {
    return `${labels.rejected}`;
  } else if (["completed"].includes(status)) {
    return `${labels.completed}`;
  } else if (["accepted"].includes(status)) {
    return `${labels.accepted}`;
  } else if (["downPayment", "down"].includes(status)) {
    return `${labels.downPayment}`;
  } else if (["remainingPayment", "remaining"].includes(status)) {
    return `${labels.remainingPayment}`;
  } else if (["partial", "partialPayment"].includes(status)) {
    return `${labels.partialPayment}`;
  } else if (["full", "fullPayment"].includes(status)) {
    return `${labels.fullPayment}`;
  } else if (["interested", "Interested"].includes(status)) {
    return `${labels.interested}`;
  } else if (
    [
      "not_interested",
      "Not_Interested",
      "notInterested",
      "NotInterested",
    ].includes(status)
  ) {
    return `${labels.notInterested}`;
  } else {
    return ``;
  }
};

export const returnStatusColor = (status) => {
  if (
    ["pending", "underReview", "partial", "partialPayment"].includes(status)
  ) {
    return `!text-c_FF9500`;
  } else if (
    [
      "cancelled",
      "declined",
      "notInterested",
      "Not Interested",
      "rejected",
    ].includes(status)
  ) {
    return `!text-c_EF394A`;
  } else if (
    ["accepted", "approved", "completed", "Interested", "interested"].includes(
      status
    )
  ) {
    return `!text-c_34C759`;
  } else if (["down", "downPayment"].includes(status)) {
    return `!text-c_2D68FC`;
  } else if (["remaining", "remainingPayment"].includes(status)) {
    return `!text-c_0C98BF`;
  } else if (["full", "fullPayment"].includes(status)) {
    return `!text-c_34C759`;
  } else if (
    [
      "not_interested",
      "Not_Interested",
      "notInterested",
      "NotInterested",
    ].includes(status)
  ) {
    return `!text-c_F83D65`;
  } else {
    return `text-c_202224`;
  }
};
