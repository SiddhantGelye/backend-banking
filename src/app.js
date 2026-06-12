import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';

const app = express();

app.use(cookieParser());
app.use(express.json({limit: '16kb'})); //why to use json , because express server can't read the data that is coming in the body , to read the data in req.body , we use express.json
app.use(express.urlencoded({ extended: true , limit: '16kb' }));
app.use(express.static('public'));

app.use(cors(
    {
        origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:5173", 
        // to tell the browser to allow requests from this origin

        credentials: true, // to allow cookies to be sent with requests

        methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"], 
        // to allow these HTTP methods

        allowedHeaders: ["Content-Type", "Authorization"] 
        // to allow these headers in requests
    }
)); 


/**
 * Routes Required
 */

import { AuthRouter } from './routes/auth.routes.js';
import { healthCheckRouter } from './routes/healthCheck.routes.js';
import { AccountRouter } from './routes/account.routes.js';
import { TransactionRouter } from './routes/transaction.routes.js';

/**
 * Use Routes
 */

app.use("/api/v1/user", AuthRouter)
app.use("/api/v1/healthcheck", healthCheckRouter);
app.use('/api/v1/account', AccountRouter);
app.use("/api/v1/transactions", TransactionRouter)



export default app;
