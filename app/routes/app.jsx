import { Outlet, useLoaderData, useRouteError } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { AppProvider } from "@shopify/shopify-app-react-router/react";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  await authenticate.admin(request);

  return {
    // eslint-disable-next-line no-undef
    apiKey: process.env.SHOPIFY_API_KEY || "623f613dc7af420668d1baf91299768e",
  };
};

export default function App() {
  const { apiKey } = useLoaderData();

  return (
    <AppProvider apiKey={apiKey}>
      <s-app-nav>
        <s-link href="/app">Home</s-link>
        <s-link href="/app/dashboard">Dashboard</s-link>
        <s-link href="/app/analytics">Analytics</s-link>
        <s-link href="/app/plans">Plans</s-link>
      </s-app-nav>
      <Outlet />
    </AppProvider>
  );
}

// Shopify needs React Router to catch some thrown responses, so that their headers are included in the response.
export function ErrorBoundary() {
  const error = useRouteError();
  if (
    error &&
    typeof error === "object" &&
    (error.constructor?.name === "ErrorResponse" ||
      error.constructor?.name === "ErrorResponseImpl")
  ) {
    return boundary.error(error);
  }

  return (
    <div
      style={{
        maxWidth: 460,
        margin: "64px auto",
        padding: "24px",
        border: "1px solid #e2e4e8",
        borderRadius: 12,
        backgroundColor: "#ffffff",
        fontFamily:
          'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        textAlign: "center",
      }}
    >
      <h2 style={{ margin: "0 0 8px", fontSize: 18, color: "#141414" }}>
        Connection interrupted
      </h2>
      <p style={{ margin: "0 0 18px", fontSize: 13, color: "#6d7175" }}>
        Fitline lost its temporary session connection. Reload to reconnect
        cleanly.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        style={{
          backgroundColor: "#141414",
          color: "#ffffff",
          border: "none",
          borderRadius: 8,
          padding: "9px 18px",
          fontSize: 13,
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        Reload Fitline
      </button>
    </div>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
