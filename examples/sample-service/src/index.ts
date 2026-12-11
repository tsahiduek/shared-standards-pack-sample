import { AppError } from "./errors.ts";
import { createLogger } from "./logger.ts";
import type { AssetSummary } from "./generated/api-types.ts";
import { legacyNormalizeAssetId } from "./legacy/compat.ts";

const logger = createLogger("sample-service");

export function summarizeAsset(rawId: string): AssetSummary {
  const id = legacyNormalizeAssetId(rawId);
  if (!id) {
    logger.error("invalid asset id", { code: "INVALID_ASSET_ID" });
    throw new AppError("INVALID_ASSET_ID", "Asset id is required");
  }

  logger.info("summarized asset", { assetId: id });
  return {
    id,
    kind: "raster",
    status: "ready",
  };
}

function main() {
  try {
    const summary = summarizeAsset("  psd-1001  ");
    logger.info("sample-service ready", { assetId: summary.id, status: summary.status });
  } catch (err) {
    const code = err instanceof AppError ? err.code : "UNKNOWN";
    logger.error("startup failed", { code });
    process.exitCode = 1;
  }
}

main();
