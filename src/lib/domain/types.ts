import { Constants, type Enums, type Tables } from "@/types/database";

export const INTEGRATION_STATUSES = Constants.public.Enums.integration_status;
export const FORMAT_SIDES = Constants.public.Enums.format_side;
export const FORMAT_TYPES = Constants.public.Enums.format_type;
export const FIELD_DATA_TYPES = Constants.public.Enums.field_data_type;

export type IntegrationStatus = Enums<"integration_status">;
export type FormatSide = Enums<"format_side">;
export type FormatType = Enums<"format_type">;
export type FieldDataType = Enums<"field_data_type">;

export type Integration = Tables<"integrations">;
export type Format = Tables<"formats">;
export type Field = Tables<"fields">;

export function isFormatSide(value: string): value is FormatSide {
  return (FORMAT_SIDES as readonly string[]).includes(value);
}
