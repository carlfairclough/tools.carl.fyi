"use client";

import posthog from "posthog-js";

const posthogToken = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST;

const isPostHogConfigured = Boolean(posthogToken && posthogHost);

export function initializePostHog() {
  if (!posthogToken || !posthogHost) return;

  posthog.init(posthogToken, {
    api_host: posthogHost,
    defaults: "2026-05-30",
    capture_exceptions: true,
    disable_session_recording: false,
    session_recording: {
      maskAllInputs: true,
    },
  });
}

export function capturePackageLinkCopied({
  packageName,
  copyType,
  toolId,
}: {
  packageName: string;
  copyType: "install_command" | "import_statement";
  toolId?: string;
}) {
  if (!isPostHogConfigured) return;

  posthog.capture("package_link_copied", {
    package_name: packageName,
    copy_type: copyType,
    tool_id: toolId,
  });
}
