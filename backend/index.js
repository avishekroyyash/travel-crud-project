const express = require('express')
const dontenv = require('dotenv')
const cors = require('cors')
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const { createRemoteJWKSet, jwtVerify } = require('jose-cjs');
dontenv.config()
const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT

const uri = process.env.MONGO_URI

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

const JWKS = createRemoteJWKSet(
  new URL(`${process.env.CLIENT_URL}/api/auth/jwks`)
)
app.get('/', (req,res)=>{
   res.send('Server Running ')
})
//this is verify token 
const verifyToken = async(req,res,next)=>{
    const authheader = req?.headers?.authorization
    if(!authheader){
     return res.status(401).send({messase:'unauthorized'})
    }
     const token = authheader.split(' ')[1]
     if(!token){
      return res.status(401).send({messase:'unauthorized'})
     }
      // console.log(token,'this is token from server')
      try{
      const {payload} = await jwtVerify(token,JWKS)
      // console.log(payload)
        next()
      }
       catch(error){
    return res.status(403).send({message : 'forbidden '})
       }
  
  }


async function run() {
  try {
    //await client.connect();
    const db = client.db('Travel_module_52')
    const destinationCollection = db.collection('destination')
    const BookingCollection = db.collection('BooKing')


    //this is get data from database through the server
   app.get('/destination',async(req,res)=>{
     const result = await destinationCollection.find().toArray();
    //  console.log(result,'this is get data of index.js')
     res.send(result)
   })


   //this is get data by id from database throug server
   app.get('/destination/:id',verifyToken ,async(req,res)=>{
    const id = req.params.id
    const result = await destinationCollection.findOne({
      _id:new ObjectId(id)
    })
    res.send(result)
   })


    //this is sent data to the database throw server
    app.post('/destination',async(req,res)=>{
      const DestinationData = req.body
      // console.log(DestinationData,'this is destination data from index.js')
      const result = await destinationCollection.insertOne(DestinationData)
      // console.log(result,'this is final result post data from index.js')
      res.send(result)
    })
    

    // this is edit data 
    app.patch('/destination/:id',async(req,res)=>{
    const id=req.params.id
    const updateData = req.body ;
    // console.log(updateData,'this is patch of index.js')
    const result = await destinationCollection.updateOne(
      {_id:new ObjectId(id)},
      {$set: updateData}
    )
    res.send(result)
    })


  // Deter data from database througe server
  app.delete('/destination/:id',async(req,res)=>{
    const id = req.params.id
    const result = await destinationCollection.deleteOne(
      {_id: new ObjectId(id)}
    )
    res.send(result)
  })

  //if i want to take all data of booking collenction then
  app.get('/booking',async(req,res)=>{
    const result = await BookingCollection.find().toArray();
    res.send(result)
  })


  // get the data of booking collection from database
  app.get('/booking/:userId',verifyToken,async(req,res)=>{
    const userId = req.params.userId
    // console.log(userId,'this is userid of boking index.js')
  const result = await BookingCollection.find({userId:userId}).toArray()
  // console.log(result,'this is get result of index.js')
  res.send(result)
  })

 
  //this is booking colletion and sent data to database
  app.post('/booking', verifyToken,async(req,res)=>{
    const BookingData = req.body
    const result = await BookingCollection.insertOne(BookingData)
    res.send(result);
  })
  
  //delete the booking info from mybooking page 
  app.delete('/booking/:Id',verifyToken,async(req,res)=>{
    const {Id}=req.params
    // console.log(Id,'this is booking id of index.js')
    const result = await BookingCollection.deleteOne({_id: new ObjectId(Id)})
    // console.log(result,'this is result of booking id index.js')
    res.send(result)
  })

    //await client.db("admin").command({ ping: 1 });
     console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    //await client.close();
  }
}
run().catch(console.dir);


app.listen(PORT,()=>{
    console.log(`Server is running is ${PORT}`)
})