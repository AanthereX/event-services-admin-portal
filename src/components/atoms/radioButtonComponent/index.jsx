/** @format */

import { Field, Label, Radio, RadioGroup } from "@headlessui/react";
import Paragraph from "../paragraph";

const RadioButtonComponent = ({
  selected,
  setSelected,
  options,
  className = "",
  tagLine,
  getData = () => {},
  filter,
  startDate,
  endDate,
}) => {
  const handleChange = (value) => {
    setSelected(value);
  };
  return (
    <div className="self-start">
      {tagLine && (
        <Paragraph className="font-outfit_semiBold cursor-pointer text-fs_16 md:text-fs_16 leading-[40px]">
          {tagLine}
        </Paragraph>
      )}
      <RadioGroup
        value={selected}
        onChange={handleChange}
        aria-label={"server-size"}
        className={`flex items-center gap-3 ${className}`}
      >
        {options.map((option) => (
          <Field
            key={option}
            className={
              "flex items-center cursor-pointer font-outfit_regular text-sm gap-2"
            }
          >
            <Radio
              value={option}
              className={
                "group flex size-[22px] items-center justify-center rounded-full border border-c_primary bg-white data-[checked]:bg-white"
              }
            >
              <span
                className={
                  "invisible size-[16px] rounded-full bg-c_primary group-data-[checked]:visible"
                }
              />
            </Radio>
            <Label className={"cursor-pointer"}>{option?.title}</Label>
          </Field>
        ))}
      </RadioGroup>
    </div>
  );
};

export default RadioButtonComponent;
