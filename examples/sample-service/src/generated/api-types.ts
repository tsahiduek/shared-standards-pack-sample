/**
 * GENERATED FILE — do not hand-edit (see rules/protect-legacy-and-generated.mdc).
 * In a real service this would be emitted from OpenAPI / protobuf codegen.
 */

export type AssetStatus = "pending" | "ready" | "failed";

export interface AssetSummary {
  id: string;
  kind: "raster" | "vector" | "video";
  status: AssetStatus;
}
