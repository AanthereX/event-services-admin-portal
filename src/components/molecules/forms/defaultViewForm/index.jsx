/** @format */

import { useRef, useState } from "react";
import Heading from "../../../atoms/heading";
import labels from "../../../../locale";
import Button from "../../../atoms/button";
import RadioButtonComponent from "../../../atoms/radioButtonComponent";

const DefaultViewForm = ({
  options = [],
  loader = false,
  onClickPdf = () => {},
  onClickCSV = () => {},
  selected = () => {},
  setSelected = () => {},
  selectedId,
  filter,
  startDate,
  endDate,
}) => {
  return (
    <div className={"md:pt-2 md:px-8 pt-4 px-6"}>
      <Heading className={"md:text-fs_20 text-fs_16 mt-3"}>
        {labels.pleaseChooseFileType}
      </Heading>

      <div className={"mt-4 mb-1"}>
        <RadioButtonComponent
          className={"gap-4"}
          options={options}
          selected={selected}
          setSelected={setSelected}
        />
      </div>

      <Button
        isLoading={loader}
        onClick={
          selected?.value === "PDF"
            ? () => onClickPdf(selectedId, filter, startDate, endDate)
            : () => onClickCSV(selectedId, filter, startDate, endDate)
        }
        variant={"primary"}
        size={"md"}
        label={labels.download}
        className={"capitalize mt-5 mb-2 select-none"}
        btnWidth={"capitalize mt-5 select-none !w-[100%]"}
      />
    </div>
  );
};

export default DefaultViewForm;
