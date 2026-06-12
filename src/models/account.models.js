import mongoose from 'mongoose';
import { Ledger } from './ledger.models.js';

const accountSchema = new mongoose.Schema(
    {
        user:{
            type : mongoose.Schema.Types.ObjectId,
            ref:"User",
            required:[true, "Account "],
            index:true // index is get used for fast searching so that our response will get faster 
        },
        status:{
            type:String,
            enum:{
                values: ["ACTIVE", "FROZEN", "CLOSED"],
                message:"Status can be either ACTIVE, FROZEN OR CLOSED",
            },
            default:"ACTIVE"
        },
        currency:{
            type:String,
            required:true,
            default:"INR"
        }
    },
    {
        timestamps:true
    }
)

accountSchema.index({user:1, status:1}) 
// when we add a index on single field is called a index , but when we add index to both the field is called compound index


accountSchema.methods.getBalance = async function(){
    const balanceData = await Ledger.aggregate([
        {
            $match:{
                account:this._id
            }
        },
        {
            $group:{
                _id:null,
                totalDebit:{
                    $sum:{
                        $cond:[
                            {$eq :['$type', 'DEBIT']},
                            "$amount",
                            0
                        ]
                    }
                },
                totalCredit:{
                    $sum:{
                        $cond:[
                            {$eq :['$type', 'CREDIT']},
                            "$amount",
                            0
                        ]
                    }
                }
            }
        },
        {
            $project:{
                _id:0,
                balance:{ $subtract:["$totalCredit", "$totalDebit"] }
            }
        }
    ])
    //what if user is having a new account and there are no transaction in their data, so the above aggregation will return an epmty array to check that we will use the below condition

    if(balanceData.length === 0){
        return 0
    }

    return balanceData[0].balance;
}

export const Account = mongoose.model("Account", accountSchema)