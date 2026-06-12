import express from 'express';
import { verifyJWT } from '../middleware/auth.middleware.js';
import { createAccount, getAllAccount, getAccountBalance } from '../controllers/account.controller.js';

const router = express.Router();

/**
 * -Post Method
 * -create a new account
 * Protected Route
 */
router.route("/createAccount").post(verifyJWT, createAccount);

router.route("/getAccount").get(verifyJWT, getAllAccount)

router.route("/getAccountBalance/:accountId").get(verifyJWT, getAccountBalance)

export {router as AccountRouter};