import { Account } from "../models/account.models.js";
import {Transaction} from "../models/transaction.models.js";
import { Ledger } from "../models/ledger.models.js";
import {sendEmail, transactionEmailGenContent} from "../services/sendEmail.services.js";
import mongoose from 'mongoose';

const createTransaction = async(req, res)=>{
    const {fromAccount, toAccount, amount, idempotencyKey} = req.body;

    if(!fromAccount || !toAccount || !amount || !idempotencyKey){
        return res.status(401).json(
            {
                success:false,
                message:"FromAccuont, ToAccount, amount, and idemootencyKey are required , something is missing"
            }
        )
    }

    const fromUserAccount = await Account.findOne({_id: fromAccount})
    if(!fromUserAccount){
        return res.status(401).json(
            {
                message:"Invalid Sending Account"
            }
        )
    }
    const toUserAccount = await Account.findOne({_id: toAccount})
    if(!toUserAccount){
        return res.status(401).json(
            {
                message:"Invalid Receiving Account"
            }
        )
    }

    /**
     * Check for idempotency key and transaction 
     */

    const isTransactionExists = await Transaction.findOne({idempotencyKey:idempotencyKey});

    if(isTransactionExists){
        if(isTransactionExists.status === "COMPLETED"){
            res.status(200).json({
                message:"Transaction is already completed",
                transaction:isTransactionExists
            })
        }
        else if(isTransactionExists.status ==="PENDING"){
            res.status(200).json({
                message:"Transaction is under process",
            })
        }
        else if(isTransactionExists.status === "FAILED"){
            res.status(200).json({
                message:"Transaction processing Failed ",
            })
        }
        else if(isTransactionExists.status === "REVERSED"){
            res.status(200).json({
                message:"Transaction processing reversed, please retry ",
            })
        }
    }

    /**
     * Check for user accounts status
     */

    if(fromUserAccount.status !=='ACTIVE' || toUserAccount.status !== "ACTIVE" ){
        return res.status(400).json(
            {
                message:"Both fromAccount and Account must be ACTIVE to process transaction"
            }
        )
    }

    /**
     * Derive Sender balance  from ledger 
     */

    const balance = await fromUserAccount.getBalance();
    if(!balance){
        return res.status(400).json({message:"Error while getting the balance of the user"})
    }

    if(balance < amount){
        return res.status(400).json({
            message:`Insufficient balance. Current balance is ${balance}, and requested amount is ${amount}`
        })
    }

    try{
        const session = await mongoose.startSession();

        //what is session ? mongodb allows us to do transaction 
        //but there are major 4 steps to make a transaction complete
        //like create a session //make a credit ledger entru
        //make a debit ledger entry
        //to make transactio complete 

        //but what is the first 3 steps completes but the 4th one get error and didnt get completed to 
        //so here the solution is of startTransaction 
        //if one of the steps get error then the previous steps will get reverted
        //means all will get completed or none of them will completed

        session.startTransaction();
        const transaction = (await Transaction.create([ {
            fromAccount:fromUserAccount,
            toAccount:toUserAccount,
            amount,
            idempotencyKey,
            status: "PENDING"
        } ], { session }))[ 0 ]

    //here we will not use .create method becaus we will not save it on a mongodb , but it will live on the server 

    const debitLedgerEntry = await Ledger.create([{
        account: fromUserAccount._id,
        amount:amount,
        transaction : transaction._id,
        type:"DEBIT",
    }],{session})

    const creditLedgerEntry = await  Ledger.create([{
        account: toUserAccount._id,
        amount:amount,
        transaction : transaction._id,
        type:"CREDIT",
    }],{session})
    

    await Transaction.findOneAndUpdate(
            { _id: transaction._id },
            { status: "COMPLETED" },
            { session }
        )

    await session.commitTransaction();
    await session.endSession();
    console.log("Transaction completed")

        const completedTransaction = await Transaction.findById(transaction._id)
        try{
            await sendEmail({
            email: fromUserAccount?.email,
            subject: "Transaction ",
            mailgenContent: await transactionEmailGenContent(fromUserAccount.name, amount , completedTransaction._id)
        })
        }catch(e){
            return res.stats(400).json({message:"Error sending email"})
        }
        return res.status(200).json({
            message:"fund Transfer Successfull",
            transaction : completedTransaction
        })
    }catch(e){
        return res.status(400).json({message:"Transaction Error", error:e.message})
    }
    
}

const createInitialFundTransaction = async(req, res)=>{

    const {toAccount, amount, idempotencyKey} = req.body;
    console.log(toAccount, amount, idempotencyKey)
    if(!toAccount || !amount || !idempotencyKey){
        return res.stats(401).json({
             message:"FromAccuont, ToAccount, amount, and idemootencyKey are required , something is missing"
        })
    }

    const toUserAccount = await Account.findById(toAccount);

    if(!toUserAccount){
        return res.status(401).json({
            message:"Invalid Account"
        })
    }

    const fromUserAccount = await Account.findOne({

        user : req.user._id
    })

    console.log(fromUserAccount);
    console.log(toUserAccount);

    if(!fromUserAccount){
        return res.status(401).json({
            message:"System User No Account Found"
        })
    }
    const session = await mongoose.startSession();
    session.startTransaction();

    const transaction = (await Transaction.create([ {
            fromAccount:fromUserAccount,
            toAccount:toUserAccount,
            amount,
            idempotencyKey,
            status: "PENDING"
        } ], { session }))[ 0 ]

    //here we will not use .create method becaus we will not save it on a mongodb , but it will live on the server 

    const debitLedgerEntry = await Ledger.create([{
        account: fromUserAccount._id,
        amount:amount,
        transaction : transaction._id,
        type:"DEBIT",
    }],{session})

    const creditLedgerEntry = await  Ledger.create([{
        account: toUserAccount._id,
        amount:amount,
        transaction : transaction._id,
        type:"CREDIT",
    }],{session})
    

    await Transaction.findOneAndUpdate(
            { _id: transaction._id },
            { status: "COMPLETED" },
            { session }
        )

    await session.commitTransaction();
    await session.endSession();
    console.log("Transaction completed")

    const updatedTransaction = await Transaction.findById(transaction._id)

    return res.status(200).json({
        message:"fund Transfer Successfull",
        transaction : updatedTransaction
    })

}   

export {createTransaction, createInitialFundTransaction}