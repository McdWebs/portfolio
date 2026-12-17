/* eslint-disable react-refresh/only-export-components -- build-time only */
import { renderToString } from "react-dom/server";
import App from "./App";
import { T } from "./i18n";

export { T };
export const render = (path: string) => renderToString(<App path={path} />);
