import z from "zod";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";

export const dayjsToString = z
  .custom<Dayjs>((value) => dayjs.isDayjs(value) && value.isValid(), {
    error: "Invalid date",
  })
  .transform((value) => value.format("YYYY-MM-DD"));
