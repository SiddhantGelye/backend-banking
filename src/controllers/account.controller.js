import { Account } from "../models/account.models.js";

const createAccount = async(req, res)=>{

    const user = req.user;
    try{
        const account = await Account.create(
            {
                user: user._id,
            }
        )
        if(!account){
            return res.ssend(402).json({success:false, message:"Error while creating an account"})
        }

        return res.status(201).json(account)
    }
    catch(e){
        console.log(e)
    }
    

}



const getAllAccount = async(req, res)=>{
    const accounts = await Account.find({user:req.user._id});
    return res.status(200).json(
        {
            message:"Accounts of the user",
            accounts
        }
    )
}


const getAccountBalance = async(req, res)=>{
    const {accountId} = req.params;
    console.log(accountId)
    const account = await Account.findOne(
        {
            _id: accountId,
            user:req.user._id
        }
    )
    if(!account){
        return res.status(400).json({message:"Account not found"})
    }
    const balance = await account.getBalance();
    res.status(200).json(
        {
            accountId : account._id,
            balance : balance
        }
    )
}
export {createAccount, getAllAccount, getAccountBalance}
