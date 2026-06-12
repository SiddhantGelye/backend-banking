import Mailgen from "mailgen";
import nodemailer from 'nodemailer';

const userRegistrationEmailGenContent = async(username)=>{
  return {
    body:{
      name:username,
      intro: "Welcom to our app , we are exited to have you on board ",
      outro: "Need Help or questions ?  Just reply to this email we'd love to help"
    }
  }
}

const transactionEmailGenContent = async(name, amount, transactionId )=>{
  return {
    body:{
      name:name,
      intro: "Transaction Successful ",
      outro: `${amount} amount debited from your account. Transaction Id ${transactionId}`
    }
  }
}

const transactionFailureEmail = async(name, amount, transactionId)=>{
  return {
    body:{
      name:name,
      intro: "Transaction Failed ",
      outro: `Transaction Failed for the transaction id ${transactionId}.${amount} amount will be revert credited to your bank`
    }
  }
}

const sendEmail = async(options)=>{
  const mailGenerator = new Mailgen(
    {
      theme:"default",
      product:{
          name:"Banking Management",
          link:"https://taskmanagerlink.com"
      }
    }
  )
  const emailTextual = mailGenerator.generatePlaintext(options?.mailgenContent);
  const emailHTML =mailGenerator.generate(options?.mailgenContent);

  const transporter = nodemailer.createTransport({
        host: process.env.MAILTRAP_SMTP_HOST,
        port: process.env.MAILTRAP_SMTP_PORT,
        auth:{
            user: process.env.MAILTRAP_SMTP_USER,
            pass: process.env.MAILTRAP_SMTP_PASS
        }
  })

  const mail = {
        from : "mail.taskmanager@example.com",
        to : options.email,
        subject : options.subject,
        text: emailTextual,
        html: emailHTML
  }

  try{
      await transporter.sendMail(mail)
  }
  catch(err){
      console.error("Email sending service failed")
      console.error("Error", err)
  }
}

export {sendEmail, 
  userRegistrationEmailGenContent,
  transactionEmailGenContent, 
  transactionFailureEmail
}