import { err } from "@finapp/result";
import { problemResponse, PT } from "./problems";

export type InvalidOperationErr = "InvalidOperationErr";
export const invalidOperationErr = () => err("InvalidOperationErr");

export const invalidOperationResponse = problemResponse(409, {
  type: PT.invalidoperation,
  title: "Invalid Operation",
  detail: "The requested operation is invalid and could not be completed.",
});
