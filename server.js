import app from './src/app.js'
import dotenv from 'dotenv';
import connectDB from './src/db/index.js'

dotenv.config({
    path: "./.env"
});

const PORT = process.env.PORT || 3000;

connectDB()
    .then(()=>{
        console.log("Mongodb connected Successfully")
        app.listen(PORT, ()=>{
            console.log(`Server is running on port ${PORT}`);
        })
    })
    .catch(err=>{
        throw new Error("Errow connection to database")
    })

