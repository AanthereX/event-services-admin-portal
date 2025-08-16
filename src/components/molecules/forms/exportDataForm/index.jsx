/** @format */

import Heading from "../../../atoms/heading";
import labels from "../../../../locale";
import { Icons } from "../../../../assets/icons";
import Button from "../../../atoms/button";
import RadioButtonComponent from "../../../atoms/radioButtonComponent";
import DateInputComponent from "../../../dateInputComponent";
const { Calenders } = Icons;

const ExportDataForm = ({
  options = [],
  loader = false,
  filter,
  onClickPdf = () => {},
  onClickCSV = () => {},
  selected = () => {},
  setSelected = () => {},
  startDate,
  setStartDate = () => {},
  endDate,
  setEndDate = () => {},
}) => {
  return (
    <div className="md:pt-2 md:px-8 pt-2 px-6">
      <Heading className="md:text-fs_20 mt-6">
        {labels?.pleaseSelectYourPreference}
      </Heading>

      <div className={"mt-4 mb-1"}>
        <RadioButtonComponent
          className={"gap-4"}
          options={options}
          selected={selected}
          setSelected={setSelected}
          filter={filter}
          startDate={startDate}
          endDate={endDate}
        />
      </div>

      <div className="flex items-center gap-4 mt-6">
        <DateInputComponent
          leftIcon={true}
          leftIconImage={Calenders}
          label={"Start Date"}
          placeholderText={"Start Date"}
          selected={startDate}
          value={startDate}
          setSelected={setStartDate}
        />
        <DateInputComponent
          leftIcon={true}
          leftIconImage={Calenders}
          label={"End Date"}
          placeholderText={"End Date"}
          selected={endDate}
          value={endDate}
          setSelected={setEndDate}
        />
      </div>

      <Button
        variant={"primary"}
        size={"md"}
        label={labels.download}
        disabled={!selected}
        isLoading={loader}
        onClick={
          selected?.value === "PDF"
            ? () => onClickPdf(filter, startDate, endDate)
            : () => onClickCSV(filter, startDate, endDate)
        }
        className={"capitalize mt-5 select-none"}
        btnWidth={"select-none mb-3 !w-full"}
      />
    </div>
  );
};

export default ExportDataForm;
