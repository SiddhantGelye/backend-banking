import mongoose from 'mongoose';

const transtactionSchema = new mongoose.Schema({
    fromAccount:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"Account",
        required:[true,"Transaction must be associated with a From account"],
        index:true
    },
    toAccount:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"Account",
        required:[true,"Transaction must be associated with a To account"],
        index:true
    },
    amount:{
        type:Number,
        required:[true, "Amount is required for creating a transaction"],
        min:[0, "Transaction amount cant be negative "]
    },
     idempotencyKey:{
        type:String,
        required:[true, "Idempotency key is required for creating a transaction"],
        unique:true,
        index:true
    },
    status:{
        type:String,
            enum:{
                values: ["PENDING", "COMPLETED", "FAILED", 'REVERSED'],
                message:"Status can be either PENDING, COMPLETED OR FAILED",
            },
            default:"PENDING"
    }
    
},{timestamps:true}
)

export const Transaction = mongoose.model("Transaction", transtactionSchema)