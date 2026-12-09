import Fs from /* webpackIgnore: true */ "fs";
import Path from /* webpackIgnore: true */ "path";
import { exec, execFile, ChildProcess } from /* webpackIgnore: true */ "child_process";
import { Ce } from "@cimo/environment/dist/src/Main.js";

// Custom
import { Request, Response } from /* webpackIgnore: true */ "express";
// Custom

// Source
import * as modelHelperSrc from "./model/HelperSrc.js";

// Custom
// Custom

export const ENV_NAME = Ce.checkVariable("ENV_NAME") || (process.env["ENV_NAME"] as string);

Ce.loadFile(`./env/${ENV_NAME}.env`);

export const DOMAIN = Ce.checkVariable("DOMAIN") || (process.env["DOMAIN"] as string);
export const TIME_ZONE = Ce.checkVariable("TIME_ZONE") || (process.env["TIME_ZONE"] as string);
export const LANG = Ce.checkVariable("LANG") || (process.env["LANG"] as string);
export const SERVER_PORT = Ce.checkVariable("SERVER_PORT") || (process.env["SERVER_PORT"] as string);
export const PATH_ROOT = Ce.checkVariable("PATH_ROOT");
export const NAME = Ce.checkVariable("MS_FDE_NAME") || (process.env["MS_FDE_NAME"] as string);
export const LABEL = Ce.checkVariable("MS_FDE_LABEL") || (process.env["MS_FDE_LABEL"] as string);
export const IS_DEBUG = Ce.checkVariable("MS_FDE_IS_DEBUG") || (process.env["MS_FDE_IS_DEBUG"] as string);
export const NODE_ENV = Ce.checkVariable("MS_FDE_NODE_ENV") || (process.env["MS_FDE_NODE_ENV"] as string);
export const URL_ROOT = Ce.checkVariable("MS_FDE_URL_ROOT") || (process.env["MS_FDE_URL_ROOT"] as string);
export const URL_CORS_ORIGIN = Ce.checkVariable("MS_FDE_URL_CORS_ORIGIN") || (process.env["MS_FDE_URL_CORS_ORIGIN"] as string);
export const TRUST_PROXY = Ce.checkVariable("MS_FDE_TRUST_PROXY") || (process.env["MS_FDE_TRUST_PROXY"] as string);
export const PATH_CERTIFICATE_KEY = Ce.checkVariable("MS_FDE_PATH_CERTIFICATE_KEY");
export const PATH_CERTIFICATE_CRT = Ce.checkVariable("MS_FDE_PATH_CERTIFICATE_CRT");
export const PATH_CERTIFICATE_PEM = Ce.checkVariable("MS_FDE_PATH_CERTIFICATE_PEM");
export const PATH_FILE = Ce.checkVariable("MS_FDE_PATH_FILE");
export const PATH_LOG = Ce.checkVariable("MS_FDE_PATH_LOG");
export const PATH_PUBLIC = Ce.checkVariable("MS_FDE_PATH_PUBLIC");
export const PATH_SCRIPT = Ce.checkVariable("MS_FDE_PATH_SCRIPT");
export const MIME_TYPE = Ce.checkVariable("MS_FDE_MIME_TYPE") || (process.env["MS_FDE_MIME_TYPE"] as string);
export const FILE_SIZE_MB = Ce.checkVariable("MS_FDE_FILE_SIZE_MB") || (process.env["MS_FDE_FILE_SIZE_MB"] as string);

// Custom
export const PERSISTENCE_SECOND = parseInt(Ce.checkVariable("MS_FDE_PERSISTENCE_SECOND") || (process.env["MS_FDE_PERSISTENCE_SECOND"] as string));
export const QUEUE = parseInt(Ce.checkVariable("MS_FDE_QUEUE") || (process.env["MS_FDE_QUEUE"] as string));
// Custom

const fileSize = (value: Uint8Array | number, isOnlyByte = true): string => {
    let result = "";

    const byte = typeof value === "number" ? value : value.length;

    if (isOnlyByte) {
        return byte.toString();
    }

    if (byte < 1024) {
        result = byte + " B";
    } else if (byte < 1048576) {
        result = (byte / 1024).toFixed(1) + " KB";
    } else if (byte < 1073741824) {
        result = (byte / 1048576).toFixed(1) + " MB";
    } else if (byte < 1099511627776) {
        result = (byte / 1073741824).toFixed(1) + " GB";
    } else {
        result = (byte / 1099511627776).toFixed(1) + " TB";
    }

    return result;
};

const fileMagicByteMatch = (magicByteList: modelHelperSrc.IfileDetailMagicByte[], buffer: Uint8Array): boolean => {
    for (let a = 0; a < magicByteList.length; a++) {
        const check = magicByteList[a];

        if (buffer.length < check.offset + check.bytes.length) {
            return false;
        }

        for (let b = 0; b < check.bytes.length; b++) {
            if (buffer[check.offset + b] !== check.bytes[b]) {
                return false;
            }
        }
    }

    return true;
};

Ce.loadFile(`./env/${ENV_NAME}.secret.env`);

export const localeConfigurationObject: modelHelperSrc.IlocaleConfiguration = {
    // Asia
    jp: { locale: "ja-JP", currency: "JPY", dateFormat: "a" },
    cn: { locale: "zh-CN", currency: "CNY", dateFormat: "a" },
    tw: { locale: "zh-TW", currency: "TWD", dateFormat: "a" },
    kr: { locale: "ko-KR", currency: "KRW", dateFormat: "a" },
    in: { locale: "hi-IN", currency: "INR", dateFormat: "a" },
    th: { locale: "th-TH", currency: "THB", dateFormat: "a" },
    // Europe
    it: { locale: "it-IT", currency: "EUR", dateFormat: "b" },
    fr: { locale: "fr-FR", currency: "EUR", dateFormat: "b" },
    de: { locale: "de-DE", currency: "EUR", dateFormat: "b" },
    es: { locale: "es-ES", currency: "EUR", dateFormat: "b" },
    pt: { locale: "pt-PT", currency: "EUR", dateFormat: "b" },
    nl: { locale: "nl-NL", currency: "EUR", dateFormat: "b" },
    ru: { locale: "ru-RU", currency: "RUB", dateFormat: "b" },
    pl: { locale: "pl-PL", currency: "PLN", dateFormat: "b" },
    sv: { locale: "sv-SE", currency: "SEK", dateFormat: "b" },
    // America
    us: { locale: "en-US", currency: "USD", dateFormat: "c" },
    mx: { locale: "es-MX", currency: "MXN", dateFormat: "c" },
    br: { locale: "pt-BR", currency: "BRL", dateFormat: "c" },
    ca: { locale: "fr-CA", currency: "CAD", dateFormat: "c" },
    // Africa
    ke: { locale: "sw-KE", currency: "KES", dateFormat: "c" },
    za: { locale: "af-ZA", currency: "ZAR", dateFormat: "c" },
    eg: { locale: "ar-EG", currency: "EGP", dateFormat: "c" },
    // Oceania
    au: { locale: "en-AU", currency: "AUD", dateFormat: "c" },
    nz: { locale: "mi-NZ", currency: "NZD", dateFormat: "c" }
};

export const localeFromEnvName = (): string => {
    let result = ENV_NAME.split("_").pop() as string;

    if (result === "" || result === "local") {
        result = "jp";
    }

    return result;
};

export const LOCALE = localeFromEnvName();

export const localeFormat = (value: number | Date, isMonth = true, isDay = true, isTime = true): string | undefined => {
    if (typeof value === "number") {
        const formatOption: Intl.NumberFormatOptions = {
            style: "decimal",
            currency: localeConfigurationObject[LOCALE].currency
        };

        return new Intl.NumberFormat(localeConfigurationObject[LOCALE].locale, formatOption).format(value);
    } else if (value instanceof Date && !isNaN(value.getTime())) {
        let result = "";

        let formatOption: Intl.DateTimeFormatOptions = {
            year: "numeric"
        };

        if (isMonth) {
            formatOption.month = "numeric";
        }

        if (isDay) {
            formatOption.day = "numeric";
        }

        if (isTime) {
            formatOption.hour = "2-digit";
            formatOption.minute = "2-digit";
            formatOption.second = "2-digit";
            formatOption.hour12 = false;
        }

        result = new Intl.DateTimeFormat(localeConfigurationObject[LOCALE].locale, formatOption).format(value);

        if (!isMonth && !isDay && !isTime) {
            result = parseInt(result).toString();
        }

        return result;
    }

    return undefined;
};

export const writeLog = (tag: string, value: string | Record<string, unknown> | Error): void => {
    if (IS_DEBUG === "true") {
        const text = `Time: ${localeFormat(new Date())} - ${tag}: `;

        if (typeof process !== "undefined") {
            Fs.appendFile(`${PATH_ROOT}${PATH_LOG}debug.log`, `${text}${value.toString()}\n`, () => {
                // eslint-disable-next-line no-console
                console.log(`WriteLog => ${text}`, value);
            });
        } else {
            // eslint-disable-next-line no-console
            console.log(`WriteLog => ${text}`, value);
        }
    }
};

export const generateUniqueId = (): string => {
    const timestamp = Date.now().toString(36);
    const randomPart = crypto.getRandomValues(new Uint32Array(1))[0].toString(36);

    return `${timestamp}-${randomPart}`;
};

export const jsonCheck = (value: string): boolean => {
    try {
        JSON.parse(value);

        return true;
    } catch {
        return false;
    }
};

export const fileCheckMimeType = (value: string): boolean => {
    const mimeTypeList = JSON.parse(MIME_TYPE) as string[];

    if (!mimeTypeList.includes(value)) {
        return false;
    }

    return true;
};

export const fileCheckSize = (byte: number): boolean => {
    const fileSizeMb = parseInt(FILE_SIZE_MB);

    if (isNaN(fileSizeMb)) {
        return false;
    }

    const maxSizeByte = fileSizeMb * 1024 * 1024;

    if (byte > maxSizeByte) {
        return false;
    }

    return true;
};

export const fileDetail = async (value: string, buffer?: Uint8Array, isOnlyByte = true): Promise<modelHelperSrc.IfileDetail> => {
    let resultObject = {} as modelHelperSrc.IfileDetail;

    if (!value) {
        return resultObject;
    }

    const fileNameWithExtension = value.includes("/") ? value.split("/").pop()! : value;
    const baseName = fileNameWithExtension.trim().replace(/\.[^/.]+$/, "");

    if (value.includes("/")) {
        resultObject = await new Promise<modelHelperSrc.IfileDetail>((resolve) => {
            Fs.stat(checkPathResolve(value), (error, stats) => {
                if (error) {
                    resolve(resultObject);

                    return;
                }

                resolve({
                    ...resultObject,
                    size: fileSize(stats.size, isOnlyByte),
                    dateModified: localeFormat(stats.mtime) || ""
                });
            });
        });
    }

    const signatureList: modelHelperSrc.IfileDetailSignature[] = [
        { mimeType: "text/javascript", extension: "js", category: "code" },
        { mimeType: "text/javascript", extension: "jsx", category: "code" },
        { mimeType: "text/javascript", extension: "mjs", category: "code" },
        { mimeType: "text/typescript", extension: "ts", category: "code" },
        { mimeType: "text/typescript", extension: "tsx", category: "code" },
        { mimeType: "text/x-python", extension: "py", category: "code" },
        { mimeType: "text/css", extension: "css", category: "code" },
        { mimeType: "text/html", extension: "html", category: "code" },
        { mimeType: "text/html", extension: "htm", category: "code" },
        { mimeType: "text/csv", extension: "csv", category: "text" },
        { mimeType: "text/plain", extension: "txt", category: "text" },
        { mimeType: "text/xml", extension: "xml", category: "code" },
        { mimeType: "text/markdown", extension: "md", category: "code" },
        { mimeType: "text/yaml", extension: "yaml", category: "code" },
        { mimeType: "text/yaml", extension: "yml", category: "code" },
        { mimeType: "text/x-sh", extension: "sh", category: "code" },
        { mimeType: "font/ttf", extension: "ttf", category: "font", magicByteList: [{ offset: 0, bytes: [0x00, 0x01, 0x00, 0x00, 0x00] }] },
        { mimeType: "font/otf", extension: "otf", category: "font", magicByteList: [{ offset: 0, bytes: [0x4f, 0x54, 0x54, 0x4f] }] },
        { mimeType: "font/woff", extension: "woff", category: "font", magicByteList: [{ offset: 0, bytes: [0x77, 0x4f, 0x46, 0x46] }] },
        { mimeType: "font/woff2", extension: "woff2", category: "font", magicByteList: [{ offset: 0, bytes: [0x77, 0x4f, 0x46, 0x32] }] },
        { mimeType: "image/jpeg", extension: "jpg", category: "image", magicByteList: [{ offset: 0, bytes: [0xff, 0xd8, 0xff] }] },
        { mimeType: "image/jpeg", extension: "jpeg", category: "image" },
        {
            mimeType: "image/png",
            extension: "png",
            category: "image",
            magicByteList: [{ offset: 0, bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] }]
        },
        { mimeType: "image/gif", extension: "gif", category: "image", magicByteList: [{ offset: 0, bytes: [0x47, 0x49, 0x46, 0x38] }] },
        {
            mimeType: "image/webp",
            extension: "webp",
            category: "image",
            magicByteList: [
                { offset: 0, bytes: [0x52, 0x49, 0x46, 0x46] },
                { offset: 8, bytes: [0x57, 0x45, 0x42, 0x50] }
            ]
        },
        { mimeType: "image/bmp", extension: "bmp", category: "image", magicByteList: [{ offset: 0, bytes: [0x42, 0x4d] }] },
        { mimeType: "image/tiff", extension: "tiff", category: "image", magicByteList: [{ offset: 0, bytes: [0x49, 0x49, 0x2a, 0x00] }] },
        { mimeType: "image/tiff", extension: "tiff", category: "image", magicByteList: [{ offset: 0, bytes: [0x4d, 0x4d, 0x00, 0x2a] }] },
        { mimeType: "image/x-icon", extension: "ico", category: "image", magicByteList: [{ offset: 0, bytes: [0x00, 0x00, 0x01, 0x00] }] },
        {
            mimeType: "image/avif",
            extension: "avif",
            category: "image",
            magicByteList: [{ offset: 4, bytes: [0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66] }]
        },
        {
            mimeType: "image/avif",
            extension: "avif",
            category: "image",
            magicByteList: [{ offset: 4, bytes: [0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x73] }]
        },
        { mimeType: "image/svg+xml", extension: "svg", category: "image" },
        { mimeType: "audio/mpeg", extension: "mp3", category: "audio", magicByteList: [{ offset: 0, bytes: [0x49, 0x44, 0x33] }] },
        { mimeType: "audio/mpeg", extension: "mp3", category: "audio", magicByteList: [{ offset: 0, bytes: [0xff, 0xfb] }] },
        {
            mimeType: "audio/wav",
            extension: "wav",
            category: "audio",
            magicByteList: [
                { offset: 0, bytes: [0x52, 0x49, 0x46, 0x46] },
                { offset: 8, bytes: [0x57, 0x41, 0x56, 0x45] }
            ]
        },
        { mimeType: "audio/ogg", extension: "ogg", category: "audio", magicByteList: [{ offset: 0, bytes: [0x4f, 0x67, 0x67, 0x53] }] },
        { mimeType: "audio/flac", extension: "flac", category: "audio", magicByteList: [{ offset: 0, bytes: [0x66, 0x4c, 0x61, 0x43] }] },
        { mimeType: "video/mp4", extension: "mp4", category: "video", magicByteList: [{ offset: 4, bytes: [0x66, 0x74, 0x79, 0x70] }] },
        {
            mimeType: "video/avi",
            extension: "avi",
            category: "video",
            magicByteList: [
                { offset: 0, bytes: [0x52, 0x49, 0x46, 0x46] },
                { offset: 8, bytes: [0x41, 0x56, 0x49, 0x20] }
            ]
        },
        { mimeType: "video/webm", extension: "webm", category: "video", magicByteList: [{ offset: 0, bytes: [0x1a, 0x45, 0xdf, 0xa3] }] },
        { mimeType: "application/pdf", extension: "pdf", category: "document", magicByteList: [{ offset: 0, bytes: [0x25, 0x50, 0x44, 0x46] }] },
        { mimeType: "application/msword", extension: "doc", category: "document" },
        {
            mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            extension: "docx",
            category: "document",
            magicByteList: [{ offset: 0, bytes: [0x50, 0x4b, 0x03, 0x04] }]
        },
        { mimeType: "application/vnd.ms-excel", extension: "xls", category: "document" },
        {
            mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            extension: "xlsx",
            category: "document",
            magicByteList: [{ offset: 0, bytes: [0x50, 0x4b, 0x03, 0x04] }]
        },
        { mimeType: "application/vnd.ms-powerpoint", extension: "ppt", category: "document" },
        {
            mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            extension: "pptx",
            category: "document",
            magicByteList: [{ offset: 0, bytes: [0x50, 0x4b, 0x03, 0x04] }]
        },
        { mimeType: "application/vnd.oasis.opendocument.text", extension: "odt", category: "document" },
        { mimeType: "application/vnd.oasis.opendocument.spreadsheet", extension: "ods", category: "document" },
        { mimeType: "application/vnd.oasis.opendocument.presentation", extension: "odp", category: "document" },
        { mimeType: "application/zip", extension: "zip", category: "archive", magicByteList: [{ offset: 0, bytes: [0x50, 0x4b, 0x03, 0x04] }] },
        {
            mimeType: "application/x-rar-compressed",
            extension: "rar",
            category: "archive",
            magicByteList: [{ offset: 0, bytes: [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07] }]
        },
        {
            mimeType: "application/x-7z-compressed",
            extension: "7z",
            category: "archive",
            magicByteList: [{ offset: 0, bytes: [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c] }]
        },
        { mimeType: "application/gzip", extension: "gz", category: "archive", magicByteList: [{ offset: 0, bytes: [0x1f, 0x8b] }] },
        { mimeType: "application/x-bzip2", extension: "bz2", category: "archive", magicByteList: [{ offset: 0, bytes: [0x42, 0x5a, 0x68] }] },
        {
            mimeType: "application/x-xz",
            extension: "xz",
            category: "archive",
            magicByteList: [{ offset: 0, bytes: [0xfd, 0x37, 0x7a, 0x58, 0x5a, 0x00] }]
        },
        { mimeType: "application/json", extension: "json", category: "code" },
        { mimeType: "application/x-msdownload", extension: "exe", category: "executable", magicByteList: [{ offset: 0, bytes: [0x4d, 0x5a] }] },
        {
            mimeType: "application/x-elf",
            extension: "elf",
            category: "executable",
            magicByteList: [{ offset: 0, bytes: [0x7f, 0x45, 0x4c, 0x46] }]
        },
        {
            mimeType: "application/wasm",
            extension: "wasm",
            category: "executable",
            magicByteList: [{ offset: 0, bytes: [0x00, 0x61, 0x73, 0x6d] }]
        },
        {
            mimeType: "application/x-sqlite3",
            extension: "db",
            category: "database",
            magicByteList: [{ offset: 0, bytes: [0x53, 0x51, 0x4c, 0x69, 0x74, 0x65, 0x20] }]
        }
    ];

    if (buffer) {
        for (let a = 0; a < signatureList.length; a++) {
            const magicByteList = signatureList[a].magicByteList;

            if (magicByteList && fileMagicByteMatch(magicByteList, buffer)) {
                resultObject = {
                    ...resultObject,
                    name: fileNameWithExtension,
                    baseName,
                    mimeType: signatureList[a].mimeType,
                    extension: signatureList[a].extension,
                    category: signatureList[a].category,
                    size: fileSize(buffer, isOnlyByte)
                };
            }
        }
    }

    if ((!resultObject.mimeType || resultObject.mimeType === "application/zip") && value !== "") {
        const extensionIndex = value.lastIndexOf(".");
        const extension = extensionIndex !== -1 ? value.slice(extensionIndex + 1).toLowerCase() : "";

        for (let a = 0; a < signatureList.length; a++) {
            if (signatureList[a].extension === extension) {
                const magicByteList = signatureList[a].magicByteList;

                if (buffer && magicByteList && !fileMagicByteMatch(magicByteList, buffer)) {
                    break;
                }

                resultObject = {
                    ...resultObject,
                    name: fileNameWithExtension,
                    baseName,
                    mimeType: signatureList[a].mimeType,
                    extension: signatureList[a].extension,
                    category: signatureList[a].category
                };

                break;
            }
        }
    }

    return resultObject;
};

export const fileWriteStream = (pathFile: string, buffer: Buffer): Promise<boolean | NodeJS.ErrnoException> => {
    return new Promise((resolve) => {
        const pathFileResolve = checkPathResolve(pathFile);

        Fs.mkdir(Path.dirname(pathFileResolve), { recursive: true }, (error) => {
            if (error) {
                resolve(error);
            } else {
                const writeStream = Fs.createWriteStream(pathFileResolve);

                writeStream.on("open", () => {
                    writeStream.write(buffer);
                    writeStream.end();
                });

                writeStream.on("finish", () => {
                    resolve(true);
                });

                writeStream.on("error", (error: Error) => {
                    resolve(error);
                });
            }
        });
    });
};

export const fileReadStream = (pathFile: string): Promise<Buffer | NodeJS.ErrnoException> => {
    return new Promise((resolve) => {
        const chunkList: Buffer[] = [];

        const readStream = Fs.createReadStream(checkPathResolve(pathFile));

        readStream.on("data", (chunk: Buffer) => {
            chunkList.push(chunk);
        });

        readStream.on("end", () => {
            resolve(Buffer.concat(chunkList));
        });

        readStream.on("error", (error: Error) => {
            resolve(error);
        });
    });
};

export const fileOrFolderDelete = (path: string): Promise<boolean | NodeJS.ErrnoException> => {
    return new Promise((resolve) => {
        const pathResolve = checkPathResolve(path);

        Fs.stat(pathResolve, (error, stats) => {
            if (error) {
                resolve(error);

                return;
            }

            if (stats.isDirectory()) {
                Fs.rm(pathResolve, { recursive: true, force: true }, (error) => {
                    if (error) {
                        resolve(error);

                        return;
                    }

                    resolve(true);
                });
            } else {
                Fs.unlink(pathResolve, (error) => {
                    if (error) {
                        resolve(error);

                        return;
                    }

                    resolve(true);
                });
            }
        });
    });
};

export const fileOrFolderMove = (pathCurrent: string, pathTarget: string): Promise<boolean | NodeJS.ErrnoException> => {
    return new Promise((resolve) => {
        Fs.rename(checkPathResolve(pathCurrent), checkPathResolve(pathTarget), (error) => {
            if (error) {
                resolve(error);

                return;
            }

            resolve(true);
        });
    });
};

export const fileOrFolderRename = (
    pathOld: string,
    pathNew: string,
    fileNameOld?: string,
    fileNameNew?: string
): Promise<boolean | NodeJS.ErrnoException> => {
    return new Promise((resolve) => {
        Fs.rename(checkPathResolve(pathOld), checkPathResolve(pathNew), (error) => {
            if (error) {
                resolve(error);

                return;
            }

            if (fileNameOld === undefined || fileNameNew === undefined) {
                resolve(true);
            } else {
                Fs.rename(checkPathResolve(`${pathNew}${fileNameOld}`), checkPathResolve(`${pathNew}${fileNameNew}`), (error) => {
                    if (error) {
                        resolve(error);

                        return;
                    }

                    resolve(true);
                });
            }
        });
    });
};

export const fileOrFolderExists = (path: string): Promise<boolean> => {
    return new Promise((resolve) => {
        Fs.access(checkPathResolve(path), Fs.constants.F_OK, (error) => {
            if (error) {
                resolve(false);

                return;
            }

            resolve(true);
        });
    });
};

export const keepProcess = (): void => {
    const eventList = ["uncaughtException", "unhandledRejection"];

    for (let a = 0; a < eventList.length; a++) {
        const event = eventList[a];

        process.on(event, (error: Error) => {
            writeLog("HelperSrc.ts - keepProcess()", `Event: "${event}" - ${error.message}`);
        });
    }
};

export const ansiEscapeDelete = (text: string): string => {
    const regex = new RegExp(["\x1b", "[", "[0-9;]*", "[a-zA-Z]"].join(""), "g");

    return text.replace(regex, "");
};

export const trailingSlashDelete = (value: string): string => {
    let indexEnd = value.length;

    for (let a = value.length - 1; a >= 0; a--) {
        if (value[a] !== "/") {
            break;
        }

        indexEnd = a;
    }

    return value.substring(0, indexEnd);
};

export const findPathFileRecursive = (path: string, extension: string): Promise<string[]> => {
    return new Promise(async (resolve) => {
        const resultList: string[] = [];

        const isExists = await fileOrFolderExists(path);

        if (!isExists) {
            resolve(resultList);
        } else {
            Fs.readdir(checkPathResolve(path), (errorReadDir, dataList) => {
                if (errorReadDir) {
                    resolve(resultList);

                    return;
                }

                let count = 0;

                const next = () => {
                    if (count >= dataList.length) {
                        resolve(resultList);

                        return;
                    }

                    const data = dataList[count++];
                    const pathData = `${path}${data}`;

                    Fs.stat(checkPathResolve(pathData), (errorStat, statData) => {
                        if (!errorStat && statData.isDirectory()) {
                            findPathFileRecursive(`${pathData}/`, extension).then((dataSubList) => {
                                for (let a = 0; a < dataSubList.length; a++) {
                                    const dataSub = dataSubList[a];

                                    resultList.push(dataSub);
                                }

                                next();
                            });
                        } else if (!errorStat && statData.isFile() && (data.endsWith(`.${extension}`) || extension === "*")) {
                            resultList.push(pathData);

                            next();
                        } else {
                            next();
                        }
                    });
                };

                next();
            });
        }
    });
};

export const findPathDirnameRecursive = async (path: string, fileName: string): Promise<string> => {
    let result = "";

    const detail = await fileDetail(fileName);

    const pathFileList = await findPathFileRecursive(path, detail.extension);

    for (let a = 0; a < pathFileList.length; a++) {
        const pathFile = pathFileList[a];

        if (Path.basename(pathFile) === fileName) {
            result = `${Path.dirname(pathFile)}/`;

            break;
        }
    }

    return result;
};

export const readFirstLevelRecursive = (path: string, extension: string, pathPrevious?: string): Promise<string[]> => {
    return new Promise(async (resolve) => {
        const resultList: string[] = [];

        const isExists = await fileOrFolderExists(path);

        if (!isExists) {
            resolve(resultList);
        } else {
            Fs.readdir(checkPathResolve(path), (errorReadDir, dataList) => {
                if (errorReadDir) {
                    resolve(resultList);

                    return;
                }

                let count = 0;

                const next = () => {
                    if (count >= dataList.length) {
                        resolve(resultList);

                        return;
                    }

                    const data = dataList[count++];
                    const pathData = `${path}${data}`;

                    Fs.stat(checkPathResolve(pathData), (errorStat, statData) => {
                        if (!errorStat && statData.isDirectory()) {
                            if (!pathPrevious) {
                                resultList.push(`${pathData}/`);

                                readFirstLevelRecursive(`${pathData}/`, extension, path).then((dataSubList) => {
                                    for (let a = 0; a < dataSubList.length; a++) {
                                        const dataSub = dataSubList[a];

                                        resultList.push(dataSub);
                                    }

                                    next();
                                });
                            } else {
                                next();
                            }
                        } else if (!errorStat && statData.isFile() && (data.endsWith(`.${extension}`) || extension === "*")) {
                            resultList.push(pathData);

                            next();
                        } else {
                            next();
                        }
                    });
                };

                next();
            });
        }
    });
};

export const readAllLevelPathFileRecursive = async (path: string): Promise<string[]> => {
    return new Promise<string[]>((resolve) => {
        findPathFileRecursive(path, "*").then((pathFileList) => {
            const resultList: string[] = [];

            for (let a = 0; a < pathFileList.length; a++) {
                const pathRelative = pathFileList[a].replace(path, "");
                const pathRelativeSplit = pathRelative.split("/");

                if (
                    pathRelativeSplit.length > 1 &&
                    pathRelativeSplit[pathRelativeSplit.length - 1].startsWith(pathRelativeSplit[pathRelativeSplit.length - 2])
                ) {
                    resultList.push(pathRelative);
                }
            }

            resolve(resultList);
        });
    });
};

export const executionTerminal = (command: string): Promise<modelHelperSrc.Iexecution> => {
    return new Promise((resolve) => {
        exec(command, (error, stdout, stderr) => {
            resolve({ error, stdout, stderr });
        });
    });
};

export const executionFile = (argumentList: string[]): Promise<modelHelperSrc.Iexecution> & { process: ChildProcess } => {
    let process: ChildProcess;

    const promise = new Promise<modelHelperSrc.Iexecution>((resolve) => {
        process = execFile("setsid", ["/bin/bash", ...argumentList], { encoding: "utf8" }, (error, stdout, stderr) => {
            resolve({ error, stdout, stderr });
        });
    });

    return Object.assign(promise, { process: process! }) as Promise<modelHelperSrc.Iexecution> & {
        process: ChildProcess;
    };
};

export const checkPath = (pathRoot: string, path: string): boolean => {
    const pathRootResolve = Path.resolve(pathRoot);
    const pathResolve = Path.resolve(pathRootResolve, path);

    return pathResolve === pathRootResolve || pathResolve.startsWith(`${pathRootResolve}/`);
};

export const checkPathChild = (pathRoot: string, path: string): boolean => {
    const pathRootResolve = Path.resolve(pathRoot);
    const pathResolve = Path.resolve(pathRootResolve, path);

    return pathResolve.startsWith(`${pathRootResolve}/`);
};

export const checkPathResolve = (path: string): string => {
    let result = "";

    const pathRootResolve = Path.resolve(`${PATH_ROOT}${PATH_FILE}`);
    const pathResolve = Path.resolve(path);

    if (pathResolve.startsWith(`${pathRootResolve}/`)) {
        result = path.endsWith("/") ? `${pathResolve}/` : pathResolve;
    }

    return result;
};

export const checkUriComponent = (value: string): boolean => {
    if (/%(?![0-9A-Fa-f]{2})/.test(value)) {
        return false;
    }

    const bufferList: Buffer[] = [];
    const partList = value.split(/(%[0-9A-Fa-f]{2})/);

    for (let a = 0; a < partList.length; a++) {
        const part = partList[a];

        if (/^%[0-9A-Fa-f]{2}$/.test(part)) {
            bufferList.push(Buffer.from([parseInt(part.slice(1), 16)]));
        } else {
            bufferList.push(Buffer.from(part, "utf8"));
        }
    }

    const buffer = Buffer.concat(bufferList);

    return Buffer.from(buffer.toString("utf8"), "utf8").equals(buffer);
};

// Custom
export const headerClientIp = (request: Request): string => {
    return request.ip || "";
};

export const responseBody = (actionOperation: modelHelperSrc.IactionOperation, response: Response, mode: number): void => {
    const responseBody: modelHelperSrc.IapiResponse = { response: actionOperation };

    response.status(mode).send(responseBody);
};
// Custom
