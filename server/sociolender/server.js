const express = require('express');
const bodyParser = require('body-parser');
const app = express();
const multer = require('multer');
const fileUpload = require("express-fileupload");
const mongoose = require('mongoose');
const fs = require('fs');
const router = express.Router();
const path = require('path');
const session = require('express-session');
const nodemailer = require("nodemailer");
const crypto = require("crypto");
const moment = require('moment');
const cloudinary = require('cloudinary').v2;

// Serve static files from the "build" folder
app.use(express.static(path.join(__dirname, '/public')));


app.use(bodyParser.json());


// Multer configuration
const storage = multer.diskStorage({});
const upload = multer({ storage });




cloudinary.config({ 
  cloud_name: 'dreeaspu9', 
  api_key: process.env.APIKey, 
  api_secret: process.env.APISecret 
});



//twilio details
const accountSid = process.env.AccountSID;
const authToken = process.env.AuthTokens;
const client = require('twilio')(accountSid, authToken);





//connection to the socioCashDatabanse
mongoose.connect('mongodb+srv://sociocash21:SocioRyde1@sociocashcluster.kvjopxv.mongodb.net/socioCashDatabase', { useNewUrlParser: true});
//mongoose.connect('mongodb://127.0.0.1/socioCashDatabase', { useNewUrlParser: true});



// Set up Express session middleware
app.use(session({
  secret: 'mysecret',
  resave: false,
  saveUninitialized: false,
}));

//function for reminder message
function reminder(contacts, userName , dateBorrowing , dueDate){
  const today = new Date();
  const dateReminder = new Date(today);
  dateReminder.setDate(today.getDate() + 1);
  console.log("dateBorrowing" , dateBorrowing);
  console.log("2 WEEKS REMINDER DATE   :" , dateReminder); 
  console.log("Due Date DATE   :" , dueDate); 

  //formatted date
  const formattedReminderDate = dateReminder.toISOString();

  const formattedDueDate = dueDate.toISOString();
  
  
//processing contacts
const strContacts = contacts.toString();
const trimmedcontacts = strContacts.replace(/\s/g, "");
const formattedPhoneNumber = "+27" + trimmedcontacts.substring(1); 
  
  
  // Set the reminder message and recipient
  client.messages.create({
    body: 'from SocioCash..Hello, this is a reminder to settle your advance on  :'+dueDate,
    to: formattedPhoneNumber, // replace with the recipient's phone number
    from: '+27600944835', // replace with your Twilio phone number
    send_at: formattedReminderDate// replace with the desired date and time in ISO format
  })
.then(message => console.log('Scheduled message to be sent tommorow SID:', message.sid))
.catch(error => console.error('Error scheduling message:', error));

//send reminder message after 2 weeks to admin
  // Set the reminder message and recipient
  client.messages.create({
    body: 'from SocioCash..Hello,remind   :'+ userName + 'to settle your advance on  :'+dueDate,
    to: '+27699712992', // replace with the recipient's phone number
    from: '+27600944835', // replace with your Twilio phone number
    send_at: formattedReminderDate// replace with the desired date and time in ISO format
  })
.then(message => console.log('Scheduled message sent to admin SID:', message.sid))
.catch(error => console.error('Error scheduling message:', error));
  
  
  }




//schema for registered users
const userSchema = new mongoose.Schema({
  fullnames: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  resetToken: {
    type: String,
    default: null,
  },
  resetTokenExpiration: Date,
  password: {
    type: String,
    required: true
  },
  surname: {
    type: String,
    required: true
  },
  idNumber: {
    type: String,
    required: true
  },
  idDocument: {
    type: String,
    required: true
  },
  cellNumbers: {
    type: String,
    required: true
  },
  statement: {
    type: String,
    required: true
  },

  isAuthenticated :Boolean ,
  qualificationStatus: {
    type: String,
    required: true
  },
  oldMaxAmountToBorrow:{
    type: Number,
    min: 0.0,
    max: 10000.0
  },
    currentMaxAmountToBorrow:{
    type: Number,
    min: 0.0,
    max: 10000.0
  },
  amountOwing :{
    type: Number,
    min: 0.0,
    max: 10000.0
  },
  socioLevel : {
    type : String ,
    required : true
  }

});
const User = mongoose.model('user', userSchema);

//advance Request Schema
const advanceRequestSchema = new mongoose.Schema({
  idNumber: {
    type: String,
    required: true
  },
  contacts: {
    type: String,
    required: true
  },
  paymentType: {
    type: String,
    required:true
  },
  userKey: {
    type: String,
    required: true
  },
  amountBorrowing :{
    type: Number,
    min: 0.0,
    max: 10000.0,
    required: true
  },
  amountToPay :{
    type: Number,
    min: 0.0,
    max: 10000.0,
    required: true
  },
    currentAmountToPay :{
    type: Number,
    min: 0.0,
    max: 10000.0,
    required: true
  },
  dateBorrowing :{
    type: Date,
    required: true     
  },
  onceOff :{
    type : String,
    required : true
  },
  dateToPay :{
    type: Date,
    required: true     
  },
  status :{
    type : String,
    required : true
  },
  paymentStatus :{
    type : String,
    required : true
  }
 
});
const AdvanceRequest = mongoose.model('advanceRequest', advanceRequestSchema);

//receipt schema
const ReceiptSchema = new mongoose.Schema({
  datePaid :{
    type: Date,
    required: true 
  },
    idNumber: {
    type: String,
    required: true
  },
   amountPaid :{
    type: Number,
    min: 0.0,
    max: 10000.0,
    required: true
  },

});

const Receipt = mongoose.model('receipt', ReceiptSchema);

//collateral collection
const CollateralSchema = new mongoose.Schema({
  datePaid :{
    type: Date,
    required: true 
  },
    idNumber: {
    type: String,
    required: true
  },
   collateralAmount :{
    type: Number,
    min: 0.0,
    max: 10000.0,
    required: true
  },

});

const Collateral = mongoose.model('collateral', CollateralSchema);



//revenue schema
const RevenueSchema = new mongoose.Schema({
  datePaid :{
    type: Date,
    required: true 
  },
    receipientIdNumber: {
    type: String,
    required: true
  },
   interestAmount :{
    type: Number,
    min: 0.0,
    max: 10000.0,
    required: true
  },

});

const Revenue = mongoose.model('revenue', RevenueSchema);

//Gift schema
const GiftSchema = new mongoose.Schema({
  userKey :{
    type: String,
    required: true 
  },
    idNumber: {
    type: String,
    required: true
  },
  Name: {
    type: String,
    required: true
  },
    SocioLevel: {
    type: String,
    required: true
  },

});

const Gift = mongoose.model('gift', GiftSchema);

//Youtube schema
const YoutubeSchema = new mongoose.Schema({
  title :{
    type: String,
    required: true 
  },
    description: {
    type: String,
    required: true
  },
  link: {
    type: String,
    required: true
  }

});

const Youtube = mongoose.model('youtube', YoutubeSchema);


//bad debtor schema
const badDebtorSchema = new mongoose.Schema({
  userKey :{
    type: String,
    required: true
  }, 

    dateBorrowed : {
      type : Date,
      required : true
    },
    dateToPay : {
      type : Date,
      required : true
    },
    idNumber : {
      type : String,
      required : true
    },
    amountBorrowed : {
      type: Number,
      min: 0.0,
      max: 10000.0,
      required: true
    },
    amountToPay :   {
      type: Number,
      min: 0.0,
      max: 10000.0,
      required: true
    }

});

const BadDebtor = mongoose.model('badDebtor', badDebtorSchema);



app.get('/api/fetch', (req, res) => {
  res.json({message :'Hello, World!'});
    //find current user
    const userId = req.session.userId;
    console.log("user id :"+userId);
});

app.get("/registration" , (req , res)=>{
User.find({} )
.then((doc)=>{
  if(!doc){
    console.log(err)
  }
  else{

    res.json(doc); 
  }
})
});


app.post('/api/youtube',async (req , res)=>{
  const details = req.body;
  console.log("details" , details);
  const video = new Youtube({
    title : details.title,
    description : details.description,
    link : details.link
  });
  await video.save();

     // Sending a success response back to the client
     res.status(200).json({ message: 'Video saved successfully' });

});

app.put('/api/advanceRequest/:id', async (req, res) => {
  //const { idNumber } = req.params;
  const { status , idNumber , amountPay} = req.body;
  console.log("idNumber   :" , idNumber);
  console.log("status   :" , status);
  console.log("amountToPay   :" , amountPay);

  AdvanceRequest.findOneAndUpdate({idNumber : idNumber , status : "pending"} , {status : status , amountToPay : amountPay},{ new: true })
  .then((docu)=>{
   if(docu){
    console.log("success");
    //send reminder messages to customers and admin
    User.findOneAndUpdate({idNumber : idNumber} , {amountOwing : amountPay} ,{ new: true })
    .then((user1)=>{
      const userContacts = user1.cellNumbers;
      const userName = user1.fullnames +" "+user1.surname;
      const dateBorrowing = docu.dateBorrowing;
      const dueDate = docu.dateToPay;

      console.log("contacts   :", userContacts);
      console.log("dateBorrowing   :", dateBorrowing);
      console.log("dueDate   :", dueDate);
      console.log("userName  :", userName);
  
      //reminder(userContacts ,userName , dateBorrowing , dueDate);
    });



res.json("success");
    
   }
   else if (!docu){
    console.log("failed");
    res.json("failed");
   }
  })
  .catch((err)=>{
    console.log(err);
    res.status(404).json(err);
  })
});


app.get("/advanceRequest" , (req , res)=>{
  AdvanceRequest.find({})
  .then((advances)=>{
    if(!advances){
      console.log("no docs found")
    }
    else{
      res.json(advances);
    }
  })
});

//KPI extractions
app.get("/kpis", (req , res)=>{

  AdvanceRequest.aggregate([
    {
      $match: { status: "approved" , paymentStatus: "paid" } // Filter documents by payment status
    },
    {
      $project: {
        month: { $month: "$dateToPay" },
        year: { $year: "$dateToPay" }, // Extract month
        currentAmountToPay: 1,
        amountBorrowing: 1,
        paymentStatus: 1,
        status: 1,
        
      }
    },
    {
      $group: {
        _id: "$month" ,
        year: { $first: "$year" }, 
        totalAmountToPay: { $sum: "$currentAmountToPay" },
        totalAmountBorrowing: { $sum: "$amountBorrowing" },
        paymentStatus: { $first: "$paymentStatus" },
        status: { $first: "$status" } // Calculate total amount to pay for each month
      }
    },
    {
      $sort: { _id: 1 } // Sort by month
    }
  ])
  .then(result => {
    // Filter result object with status = "approved"
    //const approvedResult = result.filter(item => item.status === "approved");
    // Process the grouped results as needed
     // Calculate revenue for each month
    console.log(result)
    const revenueData = result.map(item => ({
      month: item._id,
      year: item.year,
      revenue: item.totalAmountToPay - item.totalAmountBorrowing
    }));
    console.log("revenue Data  :", revenueData);
    res.json({ aggregatedData: result, revenueData });
  })
  .catch(error => {
    console.error(error);
    // Handle errors
  });
  
  


})


app.get("/reminders", (req, res) => {
  const today = new Date();
  var greenRequests = [];
  var yellowRequests = [];
  var redRequests = [];

  AdvanceRequest.find({ status: "approved", paymentStatus: "unpaid" })
    .then((requests) => {
      const promises = requests.map((request) => {
        const dateToPay = request.dateToPay;
        let timeDifference = today.getTime() - dateToPay.getTime();
        let differenceInDays = timeDifference / (1000 * 3600 * 24);

        // Return a promise for each iteration
        return new Promise((resolve, reject) => {
          if (differenceInDays < -14) {
            User.findOne({ idNumber: request.idNumber })
              .then((user) => {
                if (user) {
                  greenRequests.push({
                    amountToPay: request.amountToPay,
                    amountBorrowing : request.amountBorrowing,
                    dateBorrowed : request.dateBorrowing,
                    dateToPay : request.dateToPay,
                    idNumber: request.idNumber,
                    name: user.fullnames,
                    surname : user.surname,
                    contacts : user.cellNumbers
                  });
                  resolve();
                } else {
                  console.log(`User not found for idNumber: ${request.idNumber}`);
                  resolve();
                }
              })
              .catch((error) => {
                console.log(error);
                reject(error);
              });
          } 

          else if (differenceInDays >= -14 && differenceInDays < 0) {
            User.findOne({ idNumber: request.idNumber })
              .then((user) => {
                if (user) {
                  yellowRequests.push({
                    amountToPay: request.amountToPay,
                    amountBorrowing : request.amountBorrowing,
                    dateBorrowed : request.dateBorrowing,
                    dateToPay : request.dateToPay,
                    idNumber: request.idNumber,
                    name: user.fullnames,
                    surname : user.surname,
                    contacts : user.cellNumbers
                  });
                  resolve();
                } else {
                  console.log(`User not found for idNumber: ${request.idNumber}`);
                  resolve();
                }
              })
              .catch((error) => {
                console.log(error);
                reject(error);
              });
          }          
          
          else if (differenceInDays >= 0) {
            User.findOne({ idNumber: request.idNumber })
              .then((user) => {
                if (user) {
                  redRequests.push({
                    amountToPay: request.amountToPay,
                    amountBorrowing : request.amountBorrowing,
                    dateBorrowed : request.dateBorrowing,
                    dateToPay : request.dateToPay,
                    idNumber: request.idNumber,
                    name: user.fullnames,
                    surname : user.surname,
                    contacts : user.cellNumbers
                  });
                  resolve();
                } else {
                  console.log(`User not found for idNumber: ${request.idNumber}`);
                  resolve();
                }
              })
              .catch((error) => {
                console.log(error);
                reject(error);
              });
            resolve();
          }
        });
      });

      // Wait for all promises to resolve before proceeding
      Promise.all(promises)
        .then(() => {
          console.log("Green Requests  :", greenRequests);
          console.log("Red Requests  :", redRequests);
          res.send({ greenRequests, redRequests,yellowRequests });
        })
        .catch((error) => {
          console.log(error);
          res.status(500).send("Internal Server Error");
        });
    })
    .catch((error) => {
      console.log(error);
      res.status(500).send("Internal Server Error");
    });
});



app.post("/api/receipts", (req, res) => {
  const details = req.body;
  console.log("details  :", details);

  User.findOne({ idNumber: details.idNumber })
    .then((receipt) => {
      const amountOwing = receipt.amountOwing;
      const currentAmountOwing = amountOwing - details.amountPaid;
      console.log("currentAmountOwing :", currentAmountOwing);

      User.findOneAndUpdate({ idNumber: details.idNumber }, { amountOwing: currentAmountOwing }, { new: true })
        .then((docn) => {
          if (currentAmountOwing <= 0) {
            console.log("running the else if block");
            AdvanceRequest.findOneAndUpdate({ idNumber: details.idNumber, paymentStatus: "unpaid" }, { paymentStatus: "paid" }, { new: true })
              .then((docM) => {
                if (!docM) {
                  console.log("the following customer has paid all of his advances!");
                  res.status(200).json({ message: "the following customer has paid all of his advances!" });
                } else if (docM) {
                  const receipt = new Receipt({
                    datePaid: details.datePaid,
                    idNumber: details.idNumber,
                    amountPaid: details.amountPaid
                  });
                  receipt.save();

                  console.log("successfully change payment status to paid");
                  User.findOneAndUpdate({ idNumber: details.idNumber }, { amountOwing: 0 })
                    .then((amount) => {
                      console.log("changed amount owing to 0");
                      console.log("socioLevel  :", amount.socioLevel);

                      var amountBorrowings = [];
                      var currentAmount = [];
                      var totalAmountBorrowing = 0;
                      var totalAmountToPay = 0;
                      AdvanceRequest.find({ idNumber: details.idNumber, paymentStatus: "paid" })
                        .then((requests) => {
                          for (let x = 0; x < requests.length; x++) {
                            amountBorrowings.push(requests[x].amountBorrowing);
                            currentAmount.push(requests[x].currentAmountToPay);
                          }
                          console.log("amountBorrowings  :", amountBorrowings);
                          console.log("currentAmount  :", currentAmount);

                          for (let i = 0; i < amountBorrowings.length; i++) {
                            totalAmountBorrowing += amountBorrowings[i];
                          }
                          for (let i = 0; i < currentAmount.length; i++) {
                            totalAmountToPay += currentAmount[i];
                          }
                          console.log("total Borrowings  :", totalAmountBorrowing);
                          console.log("total Amount To Pay :", totalAmountToPay);
                          const colAmount = totalAmountToPay - totalAmountBorrowing;

                          const collateral = parseFloat(colAmount) * 0.03;
                          console.log("collateral fund   " + collateral);

                        Collateral.findOneAndUpdate({idNumber : details.idNumber}, {datePaid : details.datePaid , collateralAmount : collateral})
                        .then((updatedCollateral) => {
                          // Handle successful update here if needed
                        });

                          if (amount.socioLevel === "SocioLite") {
                            const dateC = new Date();
                            console.log("date  :", dateC);
                            const messageU = {
                              body: 'SocioCash king..please send a gif for  :' + amount.fullnames + "  " + amount.surname +
                                "  wih the following ID number  :" + amount.idNumber,
                              to: "+27699712992",
                              from: '+15673722225',
                              dateSent: dateC
                            };

                            client.messages.create(messageU)
                              .then(message => console.log('Scheduled message SID:', message.sid))
                              .catch(error => console.error('Error scheduling message:', error));
                            console.log('Gift message : ', messageU);
                          } else if (amount.socioLevel === "SocioLite2") {
                            const dateD = new Date();
                            const messageP = {
                              body: 'SocioCash king..please send a personalised letter for  :' + amount.fullnames + "  " + amount.surname +
                                "  wih the following ID number  :" + amount.idNumber,
                              to: "+27699712992",
                              from: '+15673722225',
                              dateSent: dateD
                            };

                            client.messages.create(messageP)
                              .then(message => console.log('Scheduled message SID:', message.sid))
                              .catch(error => console.error('Error scheduling message:', error));
                            console.log('Gift message : ', messageP);
                          }
                          res.status(200).json({ message: "client paid the full payment" });
                        })
                        .catch((err) => {
                          console.log(err);
                          res.status(500).json({ message: "Error processing collateral fund" });
                        });
                    })
                    .catch((err) => {
                      console.log(err);
                      res.status(500).json({ message: "Error updating amount owing to 0" });
                    });
                }
              })
              .catch((error) => {
                console.log(error);
                res.status(500).json({ message: "Error updating payment status" });
              });
          } else {
            console.log("succeed layby");
            res.status(200).json({ message: "client successfully did a laybye payment" });
          }
        })
        .catch((err) => {
          console.log(err);
          res.status(500).json({ message: "Error updating amount owing" });
        });
    })
    .catch((err) => {
      console.log(err);
      res.status(500).json({ message: "Error finding user" });
    });
});



      


//qualify clients
app.put('/api/register/:id', async (req, res) => {

  const { qualificationStatus , idNumber , maxAmountToBorrow} = req.body;
  console.log("idNumber   :" , idNumber);
  console.log("status   :" , qualificationStatus);
  console.log("max Amount   :" , maxAmountToBorrow);

//change qualification status
User.findOneAndUpdate({idNumber : idNumber} , {qualificationStatus : qualificationStatus , oldMaxAmountToBorrow :maxAmountToBorrow , currentMaxAmountToBorrow: maxAmountToBorrow},{ new: true })
.then((docu)=>{
  if(docu){
   console.log("successfully qualified the client");

//send a notification to a customer
const contacts = docu.cellNumbers;
const trimmedcontacts = contacts.replace(/\s/g, "");
const formattedPhoneNumber2 = "+27" + trimmedcontacts.substring(1); 
console.log("formatted number   :",formattedPhoneNumber2);
const date3 = new Date();
  
  // Set the reminder message and recipient
 client.messages.create({
    body: 'from SocioCash..Congratulations! , You application is approved.You can request for your first advance on the app',
    to: formattedPhoneNumber2, // replace with the recipient's phone number
    from: '+27600944835', // replace with your Twilio phone number
    send_at: date3// replace with the desired date and time in ISO format
  })
.then(message => console.log('Scheduled message SID:', message.sid))
.catch(error => console.error('Error scheduling message:', error)); 



   res.json("successfully qualified the client");
  }
  else if (!docu){
   console.log("failed");
   res.json("failed");
  }
 })
 .catch((err)=>{
   console.log(err);
   res.status(404).json(err);
 })


});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});