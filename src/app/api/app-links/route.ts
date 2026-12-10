import { androidApp } from "@/config/site";

/**
 * GET /.well-known/assetlinks.json (rewritten here by next.config.ts)
 * Android App Links: tells Android that the Kotlin app may open this domain's links directly
 * (no "open with" chooser). Empty list until NEXT_PUBLIC_ANDROID_PACKAGE and ANDROID_CERT_SHA256 are set.
 */
export function GET() {
  const fingerprints = (process.env.ANDROID_CERT_SHA256 ?? "")
    .split(",")
    .map((value) => value.trim().toUpperCase())
    .filter(Boolean);

  const statements =
    androidApp.package && fingerprints.length
      ? [
          {
            relation: ["delegate_permission/common.handle_all_urls"],
            target: { namespace: "android_app", package_name: androidApp.package, sha256_cert_fingerprints: fingerprints },
          },
        ]
      : [];

  return Response.json(statements, { headers: { "Cache-Control": "public, max-age=3600" } });
}
