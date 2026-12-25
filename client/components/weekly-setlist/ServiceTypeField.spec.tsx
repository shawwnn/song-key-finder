// @vitest-environment jsdom
import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ServiceTypeField } from "./ServiceTypeField";
import { DEFAULT_SERVICE_TYPE, type ServiceType } from "@/lib/service-type";

function Field() {
  const [type, setType] = useState<ServiceType>(DEFAULT_SERVICE_TYPE);
  const [label, setLabel] = useState("");
  return (
    <ServiceTypeField
      value={type}
      customLabel={label}
      onChange={setType}
      onCustomLabelChange={setLabel}
    />
  );
}

it("defaults to Sunday and requires a custom label for Others", () => {
  render(<Field />);
  const select = screen.getByLabelText("Service type") as HTMLSelectElement;
  expect(select.value).toBe("sunday_celebration");
  expect(screen.queryByLabelText("Custom service label")).toBeNull();
  fireEvent.change(select, { target: { value: "others" } });
  const label = screen.getByLabelText(
    "Custom service label",
  ) as HTMLInputElement;
  expect(label.required).toBe(true);
  fireEvent.change(label, { target: { value: "Youth gathering" } });
  expect(label.value).toBe("Youth gathering");
  fireEvent.change(select, { target: { value: "thanksgiving" } });
  expect(screen.queryByLabelText("Custom service label")).toBeNull();
});
