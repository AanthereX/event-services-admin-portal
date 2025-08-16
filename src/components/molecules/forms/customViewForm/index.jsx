/** @format */

import { Icons } from "../../../../assets/icons";
import Heading from "../../../atoms/heading";
import labels from "../../../../locale";
import Button from "../../../atoms/button";
import Paragraph from "../../../atoms/paragraph";
import RadioButtonComponent from "../../../atoms/radioButtonComponent";
import DateInputComponent from "../../../dateInputComponent";

const { CalenderIcon } = Icons;

const CustomViewForm = ({
  options = [],
  loader = false,
  onClickPdf = () => {},
  onClickCSV = () => {},
  selected = () => {},
  setSelected = () => {},
  selectedId,
  filter,
  startDate,
  setStartDate = () => {},
  endDate,
  setEndDate = () => {},
}) => {
  return (
    <div className="md:pt-2 md:px-8 pt-0 px-6">
      <Heading className="md:text-fs_20 text- mt-6">
        {labels?.pleaseSelectYourStartAndEndDate}
      </Heading>

      <div className="flex items-center gap-4 mt-3">
        <DateInputComponent
          leftIcon={true}
          leftIconImage={CalenderIcon}
          label={"Start Date"}
          placeholderText={"Start Date"}
          setSelected={setStartDate}
          selected={startDate}
          value={startDate}
        />
        <DateInputComponent
          leftIcon={true}
          leftIconImage={CalenderIcon}
          label={"End Date"}
          placeholderText={"End Date"}
          setSelected={setEndDate}
          selected={endDate}
          value={endDate}
        />
      </div>

      <div className={"space-y-4 mt-6 mb-1"}>
        <Paragraph
          className={"md:text-fs_16 text-fs_16 font-outfit_medium mt-3"}
        >
          {labels.pleaseChooseFileType}
        </Paragraph>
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
        className={"capitalize mt-5 mb-4 select-none"}
        btnWidth={"capitalize mt-5 select-none !w-[100%]"}
      />
    </div>
  );
};

export default CustomViewForm;
