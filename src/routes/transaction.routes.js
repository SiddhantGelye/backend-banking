import {Router} from 'express';
import { verifyJWT, verifySystemUser } from '../middleware/auth.middleware.js';
import { createTransaction, createInitialFundTransaction } from '../controllers/transaction.controller.js';

const router = Router();

/**
 * Protected Route
 */

router.route("/system/transfer").post(verifySystemUser, createInitialFundTransaction)
router.route("/createTransaction").post(verifyJWT, createTransaction)


export {router as TransactionRouter}