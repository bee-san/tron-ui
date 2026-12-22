import { version } from "../package.json";

export const VERSION = version;
export const TARBALL = `https://github.com/bee-san/tron-ui/releases/download/v${version}/tron-ui-${version}.tgz`;
export const INSTALL = `npm i ${TARBALL}`;
