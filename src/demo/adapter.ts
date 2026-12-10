import {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
} from "axios";
import { DemoError, handleDemoRequest } from "./server";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Sends axios calls to the in-browser demo server instead of the network. */
export const demoAdapter: AxiosAdapter = async (config) => {
  await wait(150);

  const respond = (status: number, data: unknown): AxiosResponse => ({
    data,
    status,
    statusText: "",
    headers: new AxiosHeaders(),
    config,
  });

  try {
    const data = await handleDemoRequest({
      method: (config.method ?? "get").toUpperCase(),
      path: config.url ?? "/",
      params: config.params ?? {},
      body:
        typeof config.data === "string"
          ? JSON.parse(config.data)
          : (config.data ?? {}),
      token: localStorage.getItem("token"),
    });
    return respond(200, data);
  } catch (error) {
    const status = error instanceof DemoError ? error.status : 500;
    const message =
      error instanceof Error ? error.message : "Something went wrong";
    throw new AxiosError(
      message,
      AxiosError.ERR_BAD_RESPONSE,
      config,
      null,
      respond(status, { message, title: message }),
    );
  }
};
