import mongoose from 'mongoose';

const ledgerSchema = new mongoose.Schema(
    {
        account:{
            type: mongoose.Schema.Types.ObjectId,
            ref:"Account",
            required:[true, "Ledger must be associated with a account"],
            index:true, 
            immutable:true
        },
         account:{
            type: mongoose.Schema.Types.ObjectId,
            ref:"Transaction",
            required:[true, "Ledger must be associated with a transaction"],
            index:true, 
            immutable:true
        },
        transaction:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Transaction"
        },
        amount:{
            type:Number,
            immutable:true,
            required:[true, "Amount is required for creating a ledger entry"]
        },
        type:{
            type:String,
            enum:{
                values:["CREDIT", "DEBIT"],
                message:"type can be either credit or debit"
            },
            required:[true, "Ledger type is required"],
            immutable:true
        }
    }
)

//ledger is a single source of truth that a transaction was done, once a ledger is created or added then it shouldn't get deleted or updated , so to implement the undeleting or updating the ledger we can use hooks 

function preventLedgerModicationAndDeletion(){
    throw new Error("Ledger entries are immutbale  and can't be modified ot deleted ")
}

ledgerSchema.pre("findOneAndUpdate", preventLedgerModicationAndDeletion);
ledgerSchema.pre("updateOne", preventLedgerModicationAndDeletion);
ledgerSchema.pre("deleteOne", preventLedgerModicationAndDeletion);
ledgerSchema.pre("remove", preventLedgerModicationAndDeletion);
ledgerSchema.pre("deleteMany", preventLedgerModicationAndDeletion);
ledgerSchema.pre("updateMany", preventLedgerModicationAndDeletion);
ledgerSchema.pre("findOneAndDelete", preventLedgerModicationAndDeletion);
ledgerSchema.pre("findOneAndReplace", preventLedgerModicationAndDeletion);

export const Ledger = mongoose.model("Ledger", ledgerSchema)