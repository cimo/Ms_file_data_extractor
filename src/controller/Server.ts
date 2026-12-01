import Express, { Request, Response, NextFunction } from "express";
import rateLimit, { RateLimitRequestHandler } from "express-rate-limit";
import CookieParser from "cookie-parser";
import Cors from "cors";
import Compression from "http-compression";
import * as Http from "http";
import * as Https from "https";
import Fs from "fs";
import { Ca } from "@cimo/authentication/dist/src/Main.js";
import { Cc } from "@cimo/cronjob/dist/src/Main.js";

// Source
import * as helperSrc from "../HelperSrc.js";
import * as modelServer from "../model/Server.js";
import ControllerService from "./Service.js";

export default class Server {
    // Variable
    private corsOption: modelServer.Icors;
    private limiter: RateLimitRequestHandler;
    private app: Express.Express;

    // Method
    constructor() {
        this.corsOption = {
            originList: JSON.parse(helperSrc.URL_CORS_ORIGIN) as string[],
            methodList: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE"],
            preflightContinue: false,
            optionsSuccessStatus: 200
        };

        this.limiter = rateLimit({
            windowMs: 15 * 60 * 1000,
            limit: 600,
            standardHeaders: true,
            legacyHeaders: false,
            keyGenerator: (request: Request) => {
                return helperSrc.headerClientIp(request).split(":").pop() as string;
            }
        });

        this.app = Express();
    }

    createSetting = (): void => {
        Ca.setCookieName(`${helperSrc.LABEL}_authentication`);

        this.app.set("trust proxy", helperSrc.TRUST_PROXY);
        this.app.use(Compression());
        this.app.use(Express.json());
        this.app.use(Express.urlencoded({ extended: true }));
        this.app.use(CookieParser());
        this.app.use(
            Cors({
                origin: this.corsOption.originList,
                methods: this.corsOption.methodList,
                optionsSuccessStatus: this.corsOption.optionsSuccessStatus
            })
        );
        this.app.use((request: modelServer.Irequest, response: Response, next: NextFunction) => {
            response.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
            response.setHeader("Pragma", "no-cache");
            response.setHeader("Expires", "0");

            const remoteAddress = request.socket.remoteAddress ? request.socket.remoteAddress : "";

            request.clientIp = helperSrc.headerClientIp(request) || remoteAddress;

            next();
        });
        this.app.use("/asset", Express.static(`${helperSrc.PATH_ROOT}${helperSrc.PATH_PUBLIC}asset/`));
        this.app.use("/file", this.limiter, Ca.authenticationMiddleware, Express.static(`${helperSrc.PATH_ROOT}${helperSrc.PATH_PUBLIC}file/`));
    };

    createServer = (): void => {
        let creation: Http.Server | Https.Server;

        if (helperSrc.localeFromEnvName() === "jp") {
            creation = Https.createServer(
                {
                    key: Fs.readFileSync(helperSrc.PATH_CERTIFICATE_KEY),
                    cert: Fs.readFileSync(helperSrc.PATH_CERTIFICATE_CRT),
                    ca: Fs.readFileSync(helperSrc.PATH_CERTIFICATE_PEM)
                },
                this.app
            );
        } else {
            creation = Http.createServer(this.app);
        }

        const server = creation;

        server.listen(helperSrc.SERVER_PORT, () => {
            const controllerService = new ControllerService(this.app, this.limiter);
            controllerService.api();

            helperSrc.writeLog("Server.ts - createServer() - listen() - Port", helperSrc.SERVER_PORT);

            this.app.get("/", this.limiter, Ca.authenticationMiddleware, (request: Request, response: Response) => {
                if (!request.accepts("html")) {
                    response.status(404).send("/: html not found!");
                } else {
                    response.sendFile(`${helperSrc.PATH_ROOT}${helperSrc.PATH_PUBLIC}index.html`);
                }
            });

            this.app.get("/info", (request: modelServer.Irequest, response: Response) => {
                helperSrc.responseBody({ state: "ok", message: `Client ip: ${request.clientIp || ""}` }, response, 200);
            });

            this.app.get("/login", this.limiter, (request: Request, response: Response) => {
                Ca.writeCookie("", response);

                helperSrc.responseBody({ state: "ok", message: "" }, response, 200);
            });

            this.app.get("/logout", this.limiter, Ca.authenticationMiddleware, (request: Request, response: Response) => {
                Ca.deleteCookie(request, response);

                helperSrc.responseBody({ state: "ok", message: "" }, response, 200);
            });

            this.app.use((error: Error, _: Request, response: Response, next: NextFunction) => {
                helperSrc.writeLog("Server.ts - createServer() - listen() - use()", error.message);

                if (response.headersSent) {
                    next(error);

                    return;
                }

                helperSrc.responseBody({ state: "ko", message: "Internal error." }, response, 500);
            });
        });
    };
}

const controllerServer = new Server();
controllerServer.createSetting();
controllerServer.createServer();

Cc.execute(`${helperSrc.PATH_ROOT}${helperSrc.PATH_FILE}cronjob/`);

helperSrc.keepProcess();
