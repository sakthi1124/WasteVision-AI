import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { makeAnalysis } from "../../test/fixtures";
import { AnalysisResult } from "../AnalysisResult";

describe("AnalysisResult", () => {
  it("renders the item, category, material and disposal steps", () => {
    const onScanAnother = vi.fn();
    render(<AnalysisResult analysis={makeAnalysis()} onScanAnother={onScanAnother} />);

    expect(screen.getByRole("heading", { name: "Plastic water bottle" })).toBeInTheDocument();
    expect(screen.getByText("Plastic")).toBeInTheDocument();
    expect(screen.getByText("Likely PET plastic")).toBeInTheDocument();
    expect(screen.getByText("Potentially recyclable")).toBeInTheDocument();
    expect(screen.getByText("Empty the bottle")).toBeInTheDocument();
    expect(screen.getByText(/not a calibrated probability/i)).toBeInTheDocument();
    expect(screen.queryByText(/This result is uncertain/i)).not.toBeInTheDocument();
  });

  it("flags hazardous items and lists warnings", () => {
    render(
      <AnalysisResult
        analysis={makeAnalysis({
          item_name: "Lithium-ion battery",
          waste_category: "batteries",
          hazardous: true,
          hazard_status: "hazardous",
          warnings: ["Do not puncture or crush the cell."],
          recyclability: "special_handling",
        })}
        onScanAnother={vi.fn()}
      />,
    );

    expect(screen.getByText("Batteries")).toBeInTheDocument();
    expect(screen.getByText("Do not puncture or crush the cell.")).toBeInTheDocument();
    expect(screen.getByText(/ordinary household bin/i)).toBeInTheDocument();
  });

  it("hides disposal steps for uncertain results until requested", async () => {
    render(
      <AnalysisResult
        analysis={makeAnalysis({
          uncertain: true,
          material_certainty: "low",
          follow_up_question: "Could you capture a closer photo?",
        })}
        onScanAnother={vi.fn()}
      />,
    );

    expect(screen.getByText(/This result is uncertain/i)).toBeInTheDocument();
    expect(screen.getByText(/Could you capture a closer photo\?/)).toBeInTheDocument();
    expect(screen.queryByText("Empty the bottle")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /show cautious guidance/i }));
    expect(screen.getByText("Empty the bottle")).toBeInTheDocument();
  });

  it("calls the scan-again callback", async () => {
    const onScanAnother = vi.fn();
    render(<AnalysisResult analysis={makeAnalysis()} onScanAnother={onScanAnother} />);

    await userEvent.click(screen.getByRole("button", { name: /scan another item/i }));
    expect(onScanAnother).toHaveBeenCalledTimes(1);
  });
});
