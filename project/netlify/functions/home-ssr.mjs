
import { readFile } from "node:fs/promises";
import { render } from "../../dist/server/entry-server.mjs";

const SITE_URL = "https://ratemymanagement.com";

export default async (request) => {
  try {
    const url = new URL(request.url);

    // Render the homepage using your existing React SSR bundle.
    const appHtml = render("/", null);

    // Read the same HTML template used by the client build.
    const template = await readFile(
      new URL("../../dist/client/index.html", import.meta.url),
      "utf8"
    );

    // Insert the server-rendered React HTML into the root.
    const html = template.replace(
      '<div id="app"></div>',
      `<div id="app">${appHtml}</div>`
    );

    return new Response(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    console.error("Homepage SSR error:", error);

    return new Response("Internal Server Error", {
      status: 500,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    });
  }
};

export const config = {
  path: "/",
  method: ["GET"],
};
